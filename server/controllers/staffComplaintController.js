import mongoose from "mongoose";
import Complaint from "../models/Complaint.js";
import ComplaintAssignment from "../models/ComplaintAssignment.js";
import District from "../models/District.js";
import Department from "../models/Department.js";
import ComplaintHistory from "../models/ComplaintHistory.js";

const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getDistrictRecord = (districtId) =>
  District.findOne({ _id: districtId, isActive: true }).select("_id name state");

const districtNameFilter = (name) => ({
  "location.district": { $regex: `^${escapeRegex(name)}$`, $options: "i" },
});

export const getStaffComplaints = async (req, res) => {
  try {
    const { role, _id: userId, district, state, department } = req.user;
    let complaints = [];

    if (["volunteer", "field_worker"].includes(role)) {
      const assignmentType = role === "field_worker" ? "field_worker" : "volunteer";
      const assignments = await ComplaintAssignment.find({
        assignedTo: userId,
        assignmentType,
        status: "active",
      })
        .populate({ path: "complaint" })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();

      complaints = assignments
        .filter((item) => item.complaint)
        .map((item) => ({
          ...item.complaint,
          assignment: {
            _id: item._id,
            assignmentType: item.assignmentType,
            department: item.department,
            assignedAt: item.assignedAt,
            notes: item.notes,
          },
        }));
    } else if (role === "department_officer") {
      if (!district || !department) {
        return res.status(403).json({ success: false, message: "Your district or department assignment is missing." });
      }

      const [districtRecord, departmentRecord] = await Promise.all([
        getDistrictRecord(district),
        Department.findOne({ _id: department, isActive: true }).select("categories state"),
      ]);

      if (!districtRecord || !departmentRecord || departmentRecord.state.toString() !== districtRecord.state.toString()) {
        return res.status(403).json({ success: false, message: "Your assigned district or department is unavailable." });
      }

      complaints = await Complaint.find({
        ...districtNameFilter(districtRecord.name),
        category: { $in: departmentRecord.categories },
      }).sort({ createdAt: -1 }).limit(100).lean();
    } else if (role === "district_admin") {
      const districtRecord = await getDistrictRecord(district);
      if (!districtRecord) {
        return res.status(403).json({ success: false, message: "Your assigned district is unavailable." });
      }
      complaints = await Complaint.find(districtNameFilter(districtRecord.name))
        .sort({ createdAt: -1 }).limit(100).lean();
    } else if (role === "state_admin") {
      if (!state) {
        return res.status(403).json({ success: false, message: "No state has been assigned to your account." });
      }
      const districts = await District.find({ state, isActive: true }).select("name");
      complaints = await Complaint.find({
        "location.district": { $in: districts.map((item) => item.name) },
      }).sort({ createdAt: -1 }).limit(200).lean();
    } else if (role === "super_admin") {
      complaints = await Complaint.find({}).sort({ createdAt: -1 }).limit(200).lean();
    } else {
      return res.status(403).json({ success: false, message: "You are not authorized to view staff complaints." });
    }

    return res.status(200).json({ success: true, total: complaints.length, complaints });
  } catch (error) {
    console.error("Get staff complaints error:", error);
    return res.status(500).json({ success: false, message: "Unable to load staff complaints." });
  }
};

export const getStaffComplaintDetails = async (req, res) => {
  try {
    const { role, _id: userId } = req.user;
    const { complaintId } = req.params;

    if (!mongoose.isValidObjectId(complaintId)) {
      return res.status(400).json({ success: false, message: "Invalid complaint ID." });
    }

    const complaint = await Complaint.findById(complaintId).lean();
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    let assignment = null;

    if (["volunteer", "field_worker"].includes(role)) {
      const assignmentType = role === "field_worker" ? "field_worker" : "volunteer";
      assignment = await ComplaintAssignment.findOne({
        complaint: complaint._id,
        assignedTo: userId,
        assignmentType,
        status: "active",
      }).populate("assignedTo", "fullName email")
        .populate("department", "name code")
        .lean();

      if (!assignment) {
        return res.status(403).json({ success: false, message: "This complaint is not assigned to you." });
      }
    } else {
      const [departmentAssignment, workerAssignment] = await Promise.all([
        ComplaintAssignment.findOne({ complaint: complaint._id, assignmentType: "department", status: "active" })
          .populate("department", "name code").lean(),
        ComplaintAssignment.findOne({ complaint: complaint._id, assignmentType: "field_worker", status: "active" })
          .populate("assignedTo", "fullName email").populate("department", "name code").lean(),
      ]);
      assignment = workerAssignment || departmentAssignment;
    }

    const history = await ComplaintHistory.find({ complaint: complaint._id, isPublic: true })
      .select("action previousStatus newStatus description createdAt")
      .sort({ createdAt: 1 })
      .lean();

    return res.status(200).json({ success: true, complaint, assignment, history });
  } catch (error) {
    console.error("Get staff complaint details error:", error);
    return res.status(500).json({ success: false, message: "Unable to load complaint details." });
  }
};
