
import mongoose from "mongoose";
import Complaint from "../models/Complaint.js";
import ComplaintAssignment from "../models/ComplaintAssignment.js";
import ComplaintResolution from "../models/ComplaintResolution.js";
import Department from "../models/Department.js";
import User from "../models/User.js";
import District from "../models/District.js";
import recordComplaintHistory from "../utils/recordComplaintHistory.js";
import { COMPLAINT_STATUS_PERMISSIONS } from "../constants/complaintPermissions.js";
import COMPLAINT_STATUS_TRANSITIONS from "../constants/complaintStatusTransitions.js";
import validateComplaintStatus from "../utils/validateComplaintStatus.js";
import createNotification from "../utils/createNotification.js";

const historyActions = {
  under_review: "status_updated",
  needs_information: "information_requested",
  verified: "verified",
  rejected: "rejected",
  assigned: "assigned",
  in_progress: "work_started",
  resolution_submitted: "resolution_submitted",
  rework_requested: "rework_requested",
  resolved: "resolved",
  reopened: "reopened",
  closed: "closed",
};

const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const updateComplaintStatus = async (req, res) => {
  try {
    const { status, description } = req.body;
    const { complaintId } = req.params;

    // Validate complaint ID
    if (!mongoose.isValidObjectId(complaintId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    // Validate requested status
    if (!validateComplaintStatus(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint status.",
      });
    }

    // Validate description
    if (
      typeof description !== "string" ||
      !description.trim() ||
      description.trim().length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a status description of 1–500 characters.",
      });
    }

    // Check role permissions
    const allowedStatuses =
      COMPLAINT_STATUS_PERMISSIONS[req.user.role] || [];

    if (!allowedStatuses.includes(status)) {
      return res.status(403).json({
        success: false,
        message: "Your role cannot perform this status update.",
      });
    }

    // Find complaint
    const complaint = await Complaint.findById(complaintId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    // Validate status transition
    const allowedTransitions =
      COMPLAINT_STATUS_TRANSITIONS[complaint.status] || [];

    if (!allowedTransitions.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change complaint status from ${complaint.status} to ${status}.`,
      });
    }

    let activeWorkerAssignment = null;
    let departmentToAssign = null;
    let assignmentDistrict = null;
    let resolutionToReview = null;

    // FIELD WORKER VALIDATION
    if (req.user.role === "field_worker") {
      activeWorkerAssignment = await ComplaintAssignment.findOne({
        complaint: complaint._id,
        assignedTo: req.user._id,
        assignmentType: "field_worker",
        status: "active",
      });

      if (!activeWorkerAssignment) {
        return res.status(403).json({
          success: false,
          message: "This complaint is not assigned to you.",
        });
      }

      if (status !== "in_progress") {
        return res.status(403).json({
          success: false,
          message: "Field workers can only start or resume work here. Submit resolution evidence through the before/after photo form.",
        });
      }
    }

    // AUTOMATIC DEPARTMENT ROUTING
    // The complaint category is matched to an active department in the
    // complaint's state. Officers may only route into their own department.
    if (status === "assigned") {
      const district = await District.findOne({
        name: {
          $regex: `^${escapeRegex(complaint.location?.district || "")}$`,
          $options: "i",
        },
        isActive: true,
      }).select("_id state");

      if (!district) {
        return res.status(400).json({
          success: false,
          message: "This complaint district is not configured. Run the Odisha district setup script first.",
        });
      }
      assignmentDistrict = district;

      const departmentQuery = {
        state: district.state,
        isActive: true,
        categories: complaint.category,
      };

      if (req.user.role === "department_officer") {
        if (!req.user.department) {
          return res.status(403).json({
            success: false,
            message: "No department is assigned to your officer account.",
          });
        }
        departmentQuery._id = req.user.department;
      }

      departmentToAssign = await Department.findOne(departmentQuery).sort({ name: 1 });

      if (!departmentToAssign) {
        return res.status(400).json({
          success: false,
          message: `No active department is configured for '${complaint.category}' in this state. Ask the Super Admin to configure department categories.`,
        });
      }

    }

    // FIND SUBMITTED RESOLUTION FOR APPROVAL OR REWORK
    if (["resolved", "rework_requested"].includes(status)) {
      const authorizedReviewers = [
        "department_officer",
        "district_admin",
        "state_admin",
        "super_admin",
      ];

      if (!authorizedReviewers.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "Only an authorized officer can review a submitted resolution.",
        });
      }

      if (complaint.status !== "resolution_submitted") {
        return res.status(400).json({
          success: false,
          message: "A field worker must submit a resolution before review.",
        });
      }

      resolutionToReview = await ComplaintResolution.findOne({
        complaint: complaint._id,
        status: "submitted",
      }).sort({ createdAt: -1 });

      if (!resolutionToReview) {
        return res.status(400).json({
          success: false,
          message: "No submitted resolution is available for review.",
        });
      }

      activeWorkerAssignment = await ComplaintAssignment.findOne({
        complaint: complaint._id,
        assignmentType: "field_worker",
        status: "active",
      });

      if (!activeWorkerAssignment?.assignedTo) {
        return res.status(400).json({
          success: false,
          message: "No active field worker assignment exists for this complaint.",
        });
      }

      if (
        activeWorkerAssignment.assignedTo.toString() ===
        req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot review your own submitted resolution.",
        });
      }
    }

    const previousStatus = complaint.status;

    // UPDATE COMPLAINT STATUS
    complaint.status = status;
    await complaint.save();

    // CREATE DEPARTMENT ASSIGNMENT
    if (status === "assigned" && departmentToAssign) {
      await ComplaintAssignment.updateMany(
        {
          complaint: complaint._id,
          assignmentType: "department",
          status: "active",
        },
        {
          $set: { status: "cancelled" },
        }
      );

      await ComplaintAssignment.updateMany(
        {
          complaint: complaint._id,
          assignmentType: "field_worker",
          status: "active",
        },
        {
          $set: { status: "cancelled" },
        }
      );

      await ComplaintAssignment.create({
        complaint: complaint._id,
        assignedBy: req.user._id,
        assignedTo: null,
        department: departmentToAssign._id,
        assignmentType: "department",
        status: "active",
        notes: description.trim(),
      });
    }

    // APPROVE RESOLUTION
    if (status === "resolved" && resolutionToReview) {
      resolutionToReview.status = "approved";
      resolutionToReview.reviewNotes = description.trim();
      resolutionToReview.reviewedBy = req.user._id;
      resolutionToReview.reviewedAt = new Date();

      await resolutionToReview.save();

      activeWorkerAssignment.status = "completed";
      activeWorkerAssignment.completedAt = new Date();

      await activeWorkerAssignment.save();
    }

    // REQUEST REWORK
    if (status === "rework_requested" && resolutionToReview) {
      resolutionToReview.status = "rework_requested";
      resolutionToReview.reviewNotes = description.trim();
      resolutionToReview.reviewedBy = req.user._id;
      resolutionToReview.reviewedAt = new Date();

      await resolutionToReview.save();
    }

    // CANCEL ASSIGNMENTS WHEN COMPLAINT IS REOPENED
    if (status === "reopened") {
      await ComplaintAssignment.updateMany(
        {
          complaint: complaint._id,
          status: "active",
        },
        {
          $set: { status: "cancelled" },
        }
      );
    }

    // RECORD COMPLAINT HISTORY
    await recordComplaintHistory({
      complaintId: complaint._id,
      action: historyActions[status],
      previousStatus,
      newStatus: status,
      description: description.trim(),
      performedBy: req.user._id,
      isPublic: true,
    });

    await createNotification({
      recipient: complaint.submittedBy,
      complaint: complaint._id,
      title: "Complaint status updated",
      message: `Your complaint '${complaint.title}' is now ${status.replaceAll("_", " ")}. ${description.trim()}`,
      type: status === "resolved" ? "resolution" : "status",
    });

    if (status === "assigned" && departmentToAssign && assignmentDistrict) {
      const departmentOfficers = await User.find({
        role: "department_officer",
        department: departmentToAssign._id,
        district: assignmentDistrict._id,
        accountStatus: "active",
      }).select("_id").lean();

      await Promise.all(departmentOfficers.map((officer) => createNotification({
        recipient: officer._id,
        complaint: complaint._id,
        title: "New complaint routed to your department",
        message: `'${complaint.title}' has been automatically routed to ${departmentToAssign.name}.`,
        type: "assignment",
      })));
    }

    if (status === "rework_requested" && activeWorkerAssignment?.assignedTo) {
      await createNotification({
        recipient: activeWorkerAssignment.assignedTo,
        complaint: complaint._id,
        title: "Additional work requested",
        message: description.trim(),
        type: "resolution",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        status === "resolved"
          ? "Complaint resolution approved successfully."
          : status === "rework_requested"
            ? "Resolution sent back for rework successfully."
            : "Complaint status updated successfully.",
      complaint,
      department: departmentToAssign
        ? { id: departmentToAssign._id, name: departmentToAssign.name, code: departmentToAssign.code }
        : undefined,
    });
  } catch (error) {
    console.error("Update complaint status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update complaint status.",
    });
  }
};
