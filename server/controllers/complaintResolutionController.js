
import mongoose from "mongoose";
import Complaint from "../models/Complaint.js";
import ComplaintAssignment from "../models/ComplaintAssignment.js";
import ComplaintResolution from "../models/ComplaintResolution.js";
import District from "../models/District.js";
import User from "../models/User.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import cloudinary from "../config/cloudinary.js";
import recordComplaintHistory from "../utils/recordComplaintHistory.js";
import COMPLAINT_STATUS_TRANSITIONS from "../constants/complaintStatusTransitions.js";
import createNotification from "../utils/createNotification.js";

const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const submitComplaintResolution = async (req, res) => {
  let beforeUpload = null;
  let afterUpload = null;
  let createdResolution = null;
  let complaintForRollback = null;
  let previousStatusForRollback = null;
  let statusWasUpdated = false;

  try {
    const { complaintId } = req.params;
    const { description } = req.body;

    if (!mongoose.isValidObjectId(complaintId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    if (
      typeof description !== "string" ||
      !description.trim() ||
      description.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Resolution description is required (maximum 2000 characters).",
      });
    }

    const complaint = await Complaint.findById(complaintId);
    complaintForRollback = complaint;

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    if (req.user.role !== "field_worker") {
      return res.status(403).json({
        success: false,
        message: "Only assigned field workers can submit resolutions.",
      });
    }

    const assignment = await ComplaintAssignment.findOne({
      complaint: complaint._id,
      assignedTo: req.user._id,
      assignmentType: "field_worker",
      status: "active",
    });

    if (!assignment) {
      return res.status(403).json({
        success: false,
        message: "This complaint is not assigned to you.",
      });
    }

    const allowedTransitions =
      COMPLAINT_STATUS_TRANSITIONS[complaint.status] || [];

    if (!allowedTransitions.includes("resolution_submitted")) {
      return res.status(400).json({
        success: false,
        message: "Start work or receive a rework request before submitting a resolution.",
      });
    }

    const beforeFile = req.files?.beforeImage?.[0];
    const afterFile = req.files?.afterImage?.[0];

    if (!beforeFile || !afterFile) {
      return res.status(400).json({
        success: false,
        message: "Both before and after images are required.",
      });
    }

    beforeUpload = await uploadToCloudinary(
      beforeFile.buffer,
      "jansetu/resolutions/before"
    );

    afterUpload = await uploadToCloudinary(
      afterFile.buffer,
      "jansetu/resolutions/after"
    );

    const previousStatus = complaint.status;
    previousStatusForRollback = previousStatus;

    const resolution = await ComplaintResolution.create({
      complaint: complaint._id,
      submittedBy: req.user._id,
      description: description.trim(),
      beforeImage: beforeUpload,
      afterImage: afterUpload,
      status: "submitted",
    });
    createdResolution = resolution;

    complaint.status = "resolution_submitted";
    await complaint.save();
    statusWasUpdated = true;

    await recordComplaintHistory({
      complaintId: complaint._id,
      action: "resolution_submitted",
      previousStatus,
      newStatus: "resolution_submitted",
      description: "Field worker submitted resolution details with before and after photos.",
      performedBy: req.user._id,
      isPublic: true,
    });

    await createNotification({
      recipient: complaint.submittedBy,
      complaint: complaint._id,
      title: "Work evidence submitted",
      message: `A field worker has submitted before-and-after photos for '${complaint.title}'. The department will review the result.`,
      type: "resolution",
    });

    const officers = await User.find({
      role: "department_officer",
      department: assignment.department,
      accountStatus: "active",
    }).select("_id").lean();

    await Promise.all(officers.map((officer) => createNotification({
      recipient: officer._id,
      complaint: complaint._id,
      title: "Resolution ready for review",
      message: `A field worker submitted completion evidence for '${complaint.title}'.`,
      type: "resolution",
    })));

    return res.status(201).json({
      success: true,
      message: "Resolution submitted successfully.",
      resolution,
    });
  } catch (error) {
    console.error("Submit complaint resolution error:", error);

    // Roll back partial database writes before deleting uploaded evidence.
    if (createdResolution?._id) {
      await ComplaintResolution.findByIdAndDelete(createdResolution._id).catch(() => {});
    }
    if (statusWasUpdated && complaintForRollback && previousStatusForRollback) {
      await Complaint.updateOne(
        { _id: complaintForRollback._id, status: "resolution_submitted" },
        { $set: { status: previousStatusForRollback } }
      ).catch(() => {});
    }

    if (beforeUpload?.publicId) {
      await cloudinary.uploader.destroy(beforeUpload.publicId).catch(() => {});
    }

    if (afterUpload?.publicId) {
      await cloudinary.uploader.destroy(afterUpload.publicId).catch(() => {});
    }

    return res.status(500).json({
      success: false,
      message: "Unable to submit complaint resolution.",
    });
  }
};

export const getComplaintResolutions = async (req, res) => {
  try {
    const { complaintId } = req.params;

    if (!mongoose.isValidObjectId(complaintId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const complaint = await Complaint.findById(complaintId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    let hasAccess = false;

    if (req.user.role === "citizen") {
      hasAccess =
        complaint.submittedBy.toString() === req.user._id.toString();
    } else if (req.user.role === "field_worker") {
      hasAccess = Boolean(
        await ComplaintAssignment.findOne({
          complaint: complaint._id,
          assignedTo: req.user._id,
          assignmentType: "field_worker",
          status: { $in: ["active", "completed"] },
        })
      );
    } else if (req.user.role === "department_officer") {
      hasAccess = Boolean(
        req.user.department &&
        await ComplaintAssignment.findOne({
          complaint: complaint._id,
          department: req.user.department,
          assignmentType: "department",
        })
      );
    } else if (req.user.role === "district_admin") {
      const district = await District.findOne({
        name: { $regex: `^${escapeRegex(complaint.location?.district || "")}$`, $options: "i" },
        isActive: true,
      }).select("_id");
      hasAccess = Boolean(
        district &&
        req.user.district &&
        district._id.toString() === req.user.district.toString()
      );
    } else if (req.user.role === "state_admin") {
      const district = await District.findOne({
        name: { $regex: `^${escapeRegex(complaint.location?.district || "")}$`, $options: "i" },
        isActive: true,
      }).select("state");
      hasAccess = Boolean(
        district &&
        req.user.state &&
        district.state.toString() === req.user.state.toString()
      );
    } else if (req.user.role === "super_admin") {
      hasAccess = true;
    }

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these resolutions.",
      });
    }

    const resolutions = await ComplaintResolution.find({
      complaint: complaint._id,
    })
      .populate("submittedBy", "fullName")
      .populate("reviewedBy", "fullName")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      resolutions,
    });
  } catch (error) {
    console.error("Get complaint resolutions error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load complaint resolutions.",
    });
  }
};
