
import mongoose from "mongoose";

const complaintHistorySchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Complaint",
      required: true,
      index: true,
    },

    action: {
      type: String,
      required: true,
      enum: [
        "submitted",
        "status_updated",
        "information_requested",
        "information_provided",
        "verified",
        "rejected",
        "assigned",
        "work_started",
        "resolution_submitted",
        "resolved",
        "reopened",
        "closed",
        "comment_added",
        "rework_requested",
      ],
    },

    previousStatus: {
      type: String,
      default: null,
    },

    newStatus: {
      type: String,
      default: null,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

complaintHistorySchema.index({ complaint: 1, createdAt: 1 });

const ComplaintHistory = mongoose.model(
  "ComplaintHistory",
  complaintHistorySchema
);

export default ComplaintHistory;
