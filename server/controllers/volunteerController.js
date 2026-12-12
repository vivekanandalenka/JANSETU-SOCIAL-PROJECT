
import mongoose from "mongoose";
import VolunteerApplication from "../models/VolunteerApplication.js";
import User from "../models/User.js";
import District from "../models/District.js";
import State from "../models/State.js";
import createNotification from "../utils/createNotification.js";

export const submitVolunteerApplication = async (req, res) => {
  try {
    const { districtId, motivation, skills, availability, experience } =
      req.body;

    if (req.user.role !== "citizen") {
      return res.status(403).json({
        success: false,
        message: "Only citizen accounts can apply.",
      });
    }

    if (
      typeof motivation !== "string" ||
      motivation.trim().length < 50 ||
      motivation.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Motivation must contain 50 to 1000 characters.",
      });
    }

    if (!mongoose.isValidObjectId(districtId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid district.",
      });
    }

    if (!["weekdays", "weekends", "flexible"].includes(availability)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid availability.",
      });
    }

    const selectedSkills = Array.isArray(skills)
      ? [...new Set(
          skills
            .filter((skill) => typeof skill === "string")
            .map((skill) => skill.trim())
            .filter(Boolean)
        )]
      : [];

    if (selectedSkills.length > 10) {
      return res.status(400).json({
        success: false,
        message: "You can provide a maximum of 10 skills.",
      });
    }

    const district = await District.findOne({
      _id: districtId,
      isActive: true,
    });

    if (!district) {
      return res.status(404).json({
        success: false,
        message: "Selected district is unavailable.",
      });
    }

    const existingApplication = await VolunteerApplication.findOne({
      applicant: req.user._id,
      status: { $in: ["pending", "approved"] },
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message:
          existingApplication.status === "pending"
            ? "Your application is already under review."
            : "You are already an approved volunteer.",
      });
    }

    const application = await VolunteerApplication.create({
      applicant: req.user._id,
      district: district._id,
      motivation: motivation.trim(),
      skills: selectedSkills,
      availability,
      experience:
        typeof experience === "string" ? experience.trim() : "",
    });

    await User.findByIdAndUpdate(req.user._id, {
      volunteerStatus: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Volunteer application submitted successfully.",
      application,
    });
  } catch (error) {
    console.error("Submit volunteer application error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit volunteer application.",
    });
  }
};

export const getMyVolunteerApplication = async (req, res) => {
  try {
    const application = await VolunteerApplication.findOne({
      applicant: req.user._id,
    })
      .populate("district", "name code")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    console.error("Get volunteer application error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load your volunteer application.",
    });
  }
};

export const getVolunteerApplications = async (req, res) => {
  try {
    const { role, district, state } = req.user;
    const status = req.query.status || "pending";

    if (!["pending", "approved", "rejected", "all"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status filter.",
      });
    }

    const query = {};

    if (status !== "all") {
      query.status = status;
    }

    if (role === "district_admin") {
      if (!district) {
        return res.status(403).json({
          success: false,
          message: "Your district assignment is missing.",
        });
      }

      query.district = district;
    } else if (role === "state_admin") {
      if (!state) {
        return res.status(403).json({
          success: false,
          message: "Your state assignment is missing.",
        });
      }

      const districts = await District.find({
        state,
        isActive: true,
      }).select("_id");

      query.district = { $in: districts.map((item) => item._id) };
    } else if (role !== "super_admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot view volunteer applications.",
      });
    }

    const applications = await VolunteerApplication.find(query)
      .populate("applicant", "fullName email phone")
      .populate("district", "name code")
      .populate("reviewedBy", "fullName")
      .sort({ createdAt: -1 })
      .limit(200);

    return res.status(200).json({
      success: true,
      total: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get volunteer applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load volunteer applications.",
    });
  }
};

export const reviewVolunteerApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status, reviewNote } = req.body;

    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Select approved or rejected.",
      });
    }

    if (
      reviewNote !== undefined &&
      (typeof reviewNote !== "string" || reviewNote.trim().length > 500)
    ) {
      return res.status(400).json({
        success: false,
        message: "Review note must not exceed 500 characters.",
      });
    }

    const application = await VolunteerApplication.findById(applicationId);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Volunteer application not found.",
      });
    }

    if (application.status !== "pending") {
      return res.status(409).json({
        success: false,
        message: "This application has already been reviewed.",
      });
    }

    const district = await District.findOne({
      _id: application.district,
      isActive: true,
    });

    if (!district) {
      return res.status(403).json({
        success: false,
        message: "The application's district is unavailable.",
      });
    }

    if (req.user.role === "district_admin") {
      if (
        !req.user.district ||
        req.user.district.toString() !== district._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot review applications outside your district.",
        });
      }
    } else if (req.user.role === "state_admin") {
      if (
        !req.user.state ||
        req.user.state.toString() !== district.state.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot review applications outside your state.",
        });
      }
    } else if (req.user.role !== "super_admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot review volunteer applications.",
      });
    }

    const applicant = await User.findById(application.applicant);

    if (!applicant || applicant.role !== "citizen") {
      return res.status(400).json({
        success: false,
        message: "The applicant account is unavailable.",
      });
    }

    if (applicant.volunteerStatus !== "pending") {
      return res.status(409).json({
        success: false,
        message: "The applicant's volunteer status has changed.",
      });
    }

    application.status = status;
    application.reviewNote =
      typeof reviewNote === "string" ? reviewNote.trim() : "";
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();

    applicant.volunteerStatus = status;

    if (status === "approved") {
  applicant.role = "volunteer";
  applicant.district = application.district;
  applicant.state = district.state;
  applicant.volunteerApprovedAt = new Date();
}

    if (status === "rejected") {
      applicant.volunteerApprovedAt = null;
    }

    await applicant.save();
    await application.save();

    await createNotification({
      recipient: applicant._id,
      title: status === "approved" ? "Volunteer application approved" : "Volunteer application update",
      message: status === "approved"
        ? "Your volunteer application has been approved. You can now access the volunteer workspace."
        : `Your volunteer application was not approved. ${application.reviewNote || ""}`.trim(),
      type: "volunteer",
    });

    return res.status(200).json({
      success: true,
      message:
        status === "approved"
          ? "Volunteer application approved successfully."
          : "Volunteer application rejected.",
      application,
    });
  } catch (error) {
    console.error("Review volunteer application error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to review volunteer application.",
    });
  }
};


export const getVolunteerDistricts = async (req, res) => {
  try {
    const districts = await District.find({ isActive: true })
      .populate("state", "name code")
      .select("name code state")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      districts,
    });
  } catch (error) {
    console.error("Get volunteer districts error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load districts.",
    });
  }
};
