
import mongoose from "mongoose";

const complaintAssignmentSchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Complaint",
      required: true,
      index: true,
    },

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
    },

    assignmentType: {
      type: String,
      enum: ["department", "field_worker", "volunteer"],
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "completed", "cancelled"],
      default: "active",
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    assignedAt: {
      type: Date,
      default: Date.now,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

complaintAssignmentSchema.index({
  complaint: 1,
  status: 1,
});

complaintAssignmentSchema.index({
  department: 1,
  status: 1,
});

complaintAssignmentSchema.index({
  assignedTo: 1,
  assignmentType: 1,
  status: 1,
});

const ComplaintAssignment = mongoose.model(
  "ComplaintAssignment",
  complaintAssignmentSchema
);

export default ComplaintAssignment;
