import mongoose from "mongoose";
import Complaint from "../models/Complaint.js";
import District from "../models/District.js";
import Department from "../models/Department.js";
import ComplaintAssignment from "../models/ComplaintAssignment.js";

const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const checkDistrictAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }

    const { role, district: userDistrictId, state: userStateId, department: userDepartmentId } = req.user;
    const { complaintId } = req.params;

    if (!mongoose.isValidObjectId(complaintId)) {
      return res.status(400).json({ success: false, message: "Invalid complaint ID." });
    }

    if (role === "super_admin") return next();

    const complaint = await Complaint.findById(complaintId)
      .select("location.district category")
      .lean();

    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    const complaintDistrictName = complaint.location?.district;
    if (!complaintDistrictName) {
      return res.status(403).json({ success: false, message: "Complaint district information is unavailable." });
    }

    if (["volunteer", "field_worker"].includes(role)) {
      const assignmentType = role === "field_worker" ? "field_worker" : "volunteer";
      const assignment = await ComplaintAssignment.findOne({
        complaint: complaintId,
        assignedTo: req.user._id,
        assignmentType,
        status: "active",
      }).select("_id");

      if (!assignment) {
        return res.status(403).json({ success: false, message: "This complaint is not assigned to you." });
      }
      return next();
    }

    const district = await District.findOne({
      name: { $regex: `^${escapeRegex(complaintDistrictName)}$`, $options: "i" },
      isActive: true,
    }).select("_id name state");

    if (!district) {
      return res.status(403).json({ success: false, message: "The complaint district is not configured." });
    }

    if (["district_admin", "department_officer"].includes(role)) {
      if (!userDistrictId || district._id.toString() !== userDistrictId.toString()) {
        return res.status(403).json({ success: false, message: "You cannot access complaints outside your district." });
      }

      if (role === "department_officer") {
        if (!userDepartmentId) {
          return res.status(403).json({ success: false, message: "No department has been assigned to your account." });
        }

        const department = await Department.findOne({
          _id: userDepartmentId,
          state: district.state,
          isActive: true,
          categories: complaint.category,
        }).select("_id");

        if (!department) {
          return res.status(403).json({ success: false, message: "You cannot access complaints outside your department." });
        }
      }
      return next();
    }

    if (role === "state_admin") {
      if (!userStateId || district.state.toString() !== userStateId.toString()) {
        return res.status(403).json({ success: false, message: "You cannot access complaints outside your state." });
      }
      return next();
    }

    return res.status(403).json({ success: false, message: "You are not authorized to access this complaint." });
  } catch (error) {
    console.error("District authorization error:", error);
    return res.status(500).json({ success: false, message: "Unable to verify complaint access." });
  }
};

export default checkDistrictAccess;
