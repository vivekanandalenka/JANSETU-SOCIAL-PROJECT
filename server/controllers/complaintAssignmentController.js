import mongoose from "mongoose";
import Complaint from "../models/Complaint.js";
import ComplaintAssignment from "../models/ComplaintAssignment.js";
import User from "../models/User.js";
import Department from "../models/Department.js";
import District from "../models/District.js";
import recordComplaintHistory from "../utils/recordComplaintHistory.js";
import createNotification from "../utils/createNotification.js";

const getActiveDepartmentAssignment = (complaintId) =>
  ComplaintAssignment.findOne({
    complaint: complaintId,
    assignmentType: "department",
    status: "active",
  });

export const getEligibleFieldWorkers = async (req, res) => {
  try {
    const { complaintId } = req.params;

    if (!mongoose.isValidObjectId(complaintId)) {
      return res.status(400).json({ success: false, message: "Invalid complaint ID." });
    }

    const complaint = await Complaint.findById(complaintId).select("status location.district");
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    if (complaint.status !== "assigned") {
      return res.status(400).json({ success: false, message: "Assign a department before selecting a field worker." });
    }

    const departmentAssignment = await getActiveDepartmentAssignment(complaint._id);
    if (!departmentAssignment?.department) {
      return res.status(400).json({ success: false, message: "This complaint has no active department assignment." });
    }

    const complaintDistrict = await District.findOne({
      name: { $regex: `^${complaint.location.district.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
      isActive: true,
    }).select("_id state");

    if (!complaintDistrict) {
      return res.status(400).json({ success: false, message: "Complaint district is not configured." });
    }

    const department = await Department.findOne({
      _id: departmentAssignment.department,
      state: complaintDistrict.state,
      isActive: true,
    }).select("_id");

    if (!department) {
      return res.status(400).json({ success: false, message: "The assigned department is not valid for this district." });
    }

    if (req.user.role === "department_officer" &&
        req.user.department?.toString() !== department._id.toString()) {
      return res.status(403).json({ success: false, message: "You cannot select workers for another department." });
    }

    const workers = await User.find({
      role: "field_worker",
      accountStatus: "active",
      district: complaintDistrict._id,
      department: department._id,
    })
      .select("_id fullName email")
      .sort({ fullName: 1 })
      .lean();

    return res.status(200).json({ success: true, workers });
  } catch (error) {
    console.error("Get eligible field workers error:", error);
    return res.status(500).json({ success: false, message: "Unable to load eligible field workers." });
  }
};

export const assignFieldWorker = async (req, res) => {
  try {
    const { complaintId } = req.params;
    const { fieldWorkerId, notes = "" } = req.body;

    if (!mongoose.isValidObjectId(complaintId)) {
      return res.status(400).json({ success: false, message: "Invalid complaint ID." });
    }
    if (!mongoose.isValidObjectId(fieldWorkerId)) {
      return res.status(400).json({ success: false, message: "A valid field worker must be selected." });
    }
    if (typeof notes !== "string" || notes.length > 500) {
      return res.status(400).json({ success: false, message: "Assignment notes must be 500 characters or fewer." });
    }

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found." });
    }
    if (complaint.status !== "assigned") {
      return res.status(400).json({ success: false, message: "Only department-assigned complaints can be assigned to field workers." });
    }

    const departmentAssignment = await getActiveDepartmentAssignment(complaint._id);
    if (!departmentAssignment?.department) {
      return res.status(400).json({ success: false, message: "This complaint has no active department assignment." });
    }

    const complaintDistrict = await District.findOne({
      name: { $regex: `^${complaint.location.district.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
      isActive: true,
    }).select("_id state");

    if (!complaintDistrict) {
      return res.status(400).json({ success: false, message: "Complaint district is not configured." });
    }

    const department = await Department.findOne({
      _id: departmentAssignment.department,
      state: complaintDistrict.state,
      isActive: true,
    }).select("_id");

    if (!department) {
      return res.status(400).json({ success: false, message: "Assigned department is not valid for this complaint district." });
    }

    if (req.user.role === "department_officer" &&
        req.user.department?.toString() !== department._id.toString()) {
      return res.status(403).json({ success: false, message: "You cannot assign workers outside your department." });
    }

    const fieldWorker = await User.findOne({
      _id: fieldWorkerId,
      role: "field_worker",
      accountStatus: "active",
      district: complaintDistrict._id,
      department: department._id,
    }).select("_id fullName");

    if (!fieldWorker) {
      return res.status(404).json({ success: false, message: "Active field worker not found in the assigned district and department." });
    }

    const previousStatus = complaint.status;

    await ComplaintAssignment.updateMany(
      { complaint: complaint._id, assignmentType: "field_worker", status: "active" },
      { $set: { status: "cancelled" } }
    );

    const assignment = await ComplaintAssignment.create({
      complaint: complaint._id,
      assignedBy: req.user._id,
      assignedTo: fieldWorker._id,
      department: department._id,
      assignmentType: "field_worker",
      status: "active",
      notes: notes.trim(),
    });

    await recordComplaintHistory({
      complaintId: complaint._id,
      action: "assigned",
      previousStatus,
      newStatus: previousStatus,
      description: "A field worker has been assigned to this complaint.",
      performedBy: req.user._id,
      isPublic: true,
    });

    await createNotification({
      recipient: fieldWorker._id,
      complaint: complaint._id,
      title: "New complaint assigned",
      message: `You have been assigned '${complaint.title}' in ${complaint.location?.district}.`,
      type: "assignment",
    });

    return res.status(201).json({
      success: true,
      message: `Complaint assigned to ${fieldWorker.fullName}.`,
      assignment,
    });
  } catch (error) {
    console.error("Assign field worker error:", error);
    return res.status(500).json({ success: false, message: "Unable to assign field worker." });
  }
};
