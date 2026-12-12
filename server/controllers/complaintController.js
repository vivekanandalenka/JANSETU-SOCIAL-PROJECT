import mongoose from "mongoose";
import Complaint from "../models/Complaint.js";
import ComplaintHistory from "../models/ComplaintHistory.js";
import District from "../models/District.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import cloudinary from "../config/cloudinary.js";
import createNotification from "../utils/createNotification.js";
import ComplaintAssignment from "../models/ComplaintAssignment.js";
import User from "../models/User.js";
import { COMPLAINT_CATEGORIES } from "../constants/complaintCategories.js";

const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getComplaintDistricts = async (req, res) => {
  try {
    const districts = await District.find({ isActive: true })
      .populate("state", "name code")
      .select("name code state")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({ success: true, districts });
  } catch (error) {
    console.error("Get complaint districts error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load available districts.",
    });
  }
};

export const createComplaint = async (req, res) => {
  const uploadedImages = [];
  let createdComplaint = null;

  try {
    const { title, category, description, address, district, priority = "medium" } = req.body;

    if (
      typeof title !== "string" || !title.trim() || title.trim().length > 150 ||
      typeof description !== "string" || !description.trim() || description.trim().length > 3000 ||
      typeof address !== "string" || !address.trim() || address.trim().length > 300 ||
      typeof district !== "string" || !district.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid title, description, address and district.",
      });
    }

    if (!COMPLAINT_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid complaint category.",
      });
    }

    if (!["low", "medium", "high", "critical"].includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid priority.",
      });
    }

    const districtRecord = await District.findOne({
      name: { $regex: `^${escapeRegex(district.trim())}$`, $options: "i" },
      isActive: true,
    }).select("name");

    if (!districtRecord) {
      return res.status(400).json({
        success: false,
        message: "Select a district from the available district list.",
      });
    }

    for (const file of req.files || []) {
      const uploaded = await uploadToCloudinary(file.buffer, "jansetu/complaints");
      uploadedImages.push(uploaded);
    }

    createdComplaint = await Complaint.create({
      title: title.trim(),
      category,
      description: description.trim(),
      location: {
        address: address.trim(),
        district: districtRecord.name,
      },
      priority,
      attachments: uploadedImages,
      submittedBy: req.user._id,
    });

    await ComplaintHistory.create({
      complaint: createdComplaint._id,
      action: "submitted",
      newStatus: "submitted",
      description: "Complaint submitted successfully.",
      performedBy: req.user._id,
      isPublic: true,
    });

    await createNotification({
      recipient: req.user._id,
      complaint: createdComplaint._id,
      title: "Complaint registered",
      message: `Your report '${createdComplaint.title}' has been registered and is awaiting review.`,
      type: "status",
    });

    return res.status(201).json({
      success: true,
      message: "Your complaint has been submitted successfully.",
      complaint: createdComplaint,
    });
  } catch (error) {
    console.error("Create complaint error:", error);

    if (createdComplaint?._id) {
      await Complaint.findByIdAndDelete(createdComplaint._id).catch(() => {});
    }

    await Promise.all(
      uploadedImages.map((image) =>
        cloudinary.uploader.destroy(image.publicId).catch(() => null)
      )
    );

    return res.status(500).json({
      success: false,
      message: "Unable to submit your complaint. Please try again.",
    });
  }
};

export const provideComplaintInformation = async (req, res) => {
  try {
    const { complaintId } = req.params;
    const { message } = req.body;

    if (!mongoose.isValidObjectId(complaintId)) {
      return res.status(400).json({ success: false, message: "Invalid complaint ID." });
    }

    if (typeof message !== "string" || message.trim().length < 3 || message.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Please provide additional information between 3 and 500 characters.",
      });
    }

    const complaint = await Complaint.findOne({
      _id: complaintId,
      submittedBy: req.user._id,
    });

    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    if (complaint.status !== "needs_information") {
      return res.status(409).json({
        success: false,
        message: "This complaint is not waiting for additional information.",
      });
    }

    const previousStatus = complaint.status;
    complaint.status = "under_review";
    await complaint.save();

    await ComplaintHistory.create({
      complaint: complaint._id,
      action: "information_provided",
      previousStatus,
      newStatus: "under_review",
      description: message.trim(),
      performedBy: req.user._id,
      isPublic: true,
    });

    const departmentAssignment = await ComplaintAssignment.findOne({
      complaint: complaint._id,
      assignmentType: "department",
    }).sort({ createdAt: -1 });

    if (departmentAssignment?.department) {
      const officers = await User.find({
        role: "department_officer",
        department: departmentAssignment.department,
        accountStatus: "active",
      }).select("_id").lean();

      await Promise.all(officers.map((officer) => createNotification({
        recipient: officer._id,
        complaint: complaint._id,
        title: "Citizen provided additional information",
        message: `The citizen added information to '${complaint.title}'.`,
        type: "status",
      })));
    }

    await createNotification({
      recipient: req.user._id,
      complaint: complaint._id,
      title: "Additional information received",
      message: "Your response has been added to the complaint timeline. The complaint is back under review.",
      type: "status",
    });

    return res.status(200).json({
      success: true,
      message: "Additional information submitted. Your complaint is back under review.",
      complaint,
    });
  } catch (error) {
    console.error("Provide complaint information error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to submit additional information.",
    });
  }
};

export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ submittedBy: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      total: complaints.length,
      complaints,
    });
  } catch (error) {
    console.error("Get my complaints error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch your complaints.",
    });
  }
};

export const getPublicComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ isPublic: true })
      .select("title category location.district priority status createdAt")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const publicComplaints = complaints.map((complaint) => ({
      _id: complaint._id,
      title: complaint.title,
      category: complaint.category,
      district: complaint.location?.district || "Not specified",
      priority: complaint.priority,
      status: complaint.status,
      createdAt: complaint.createdAt,
    }));

    return res.status(200).json({
      success: true,
      total: publicComplaints.length,
      complaints: publicComplaints,
    });
  } catch (error) {
    console.error("Get public complaints error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch public complaints.",
    });
  }
};

export const getCommunityStats = async (req, res) => {
  try {
    const publicComplaints = await Complaint.find({ isPublic: true })
      .select("title category location.district status createdAt")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const districtMap = {};
    const categoryMap = {};

    publicComplaints.forEach((complaint) => {
      const districtName = complaint.location?.district || "Unknown";
      districtMap[districtName] = (districtMap[districtName] || 0) + 1;
      categoryMap[complaint.category] = (categoryMap[complaint.category] || 0) + 1;
    });

    const districtActivity = Object.entries(districtMap)
      .map(([district, count]) => ({ district, count }))
      .sort((a, b) => b.count - a.count);
    const trendingCategories = Object.entries(categoryMap)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);
    const resolvedCount = publicComplaints.filter(
      (item) => ["resolved", "closed"].includes(item.status)
    ).length;

    return res.status(200).json({
      success: true,
      stats: {
        totalReports: publicComplaints.length,
        activeReports: publicComplaints.length - resolvedCount,
        resolvedReports: resolvedCount,
        participatingDistricts: districtActivity.length,
      },
      districtActivity,
      trendingCategories,
      recentActivity: publicComplaints.slice(0, 8),
    });
  } catch (error) {
    console.error("Community stats error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load community activity.",
    });
  }
};

export const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.complaintId,
      submittedBy: req.user._id,
    }).lean();

    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    return res.status(200).json({ success: true, complaint });
  } catch (error) {
    console.error("Get complaint details error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch complaint details.",
    });
  }
};

export const getComplaintHistory = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.complaintId,
      submittedBy: req.user._id,
    }).select("_id");

    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    const history = await ComplaintHistory.find({
      complaint: complaint._id,
      isPublic: true,
    })
      .select("action previousStatus newStatus description createdAt")
      .sort({ createdAt: 1 })
      .lean();

    return res.status(200).json({ success: true, history });
  } catch (error) {
    console.error("Get complaint history error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load complaint history.",
    });
  }
};
