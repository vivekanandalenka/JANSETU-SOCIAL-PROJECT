
import mongoose from "mongoose";

const complaintResolutionSchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Complaint",
      required: true,
      index: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    beforeImage: {
      url: { type: String, required: true },
      publicId: { type: String, required: true },
    },
    afterImage: {
      url: { type: String, required: true },
      publicId: { type: String, required: true },
    },
    status: {
      type: String,
      enum: ["submitted", "rework_requested", "approved"],
      default: "submitted",
    },
    reviewNotes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

complaintResolutionSchema.index({ complaint: 1, createdAt: -1 });

const ComplaintResolution = mongoose.model(
  "ComplaintResolution",
  complaintResolutionSchema
);

export default ComplaintResolution;
