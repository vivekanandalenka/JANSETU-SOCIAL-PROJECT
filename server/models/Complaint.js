import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Complaint title is required"],
      trim: true,
      maxlength: 150,
    },

    category: {
      type: String,
      required: [true, "Complaint category is required"],
      enum: [
        "Roads and potholes",
        "Garbage and sanitation",
        "Water supply",
        "Drainage and sewage",
        "Streetlights",
        "Electricity infrastructure",
        "Public parks",
        "Public infrastructure",
        "Environmental problems",
        "Other civic issues",
      ],
    },

    description: {
      type: String,
      required: [true, "Complaint description is required"],
      trim: true,
      maxlength: 3000,
    },

    location: {
      address: {
        type: String,
        required: [true, "Location is required"],
        trim: true,
      },

      district: {
        type: String,
        required: [true, "District is required"],
        trim: true,
      },
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },

    status: {
      type: String,
      enum: [
        "submitted",
        "under_review",
        "needs_information",
        "verified",
        "rejected",
        "assigned",
        "in_progress",
        "resolution_submitted",
        "rework_requested",
        "resolved",
        "reopened",
        "closed",
      ],
      default: "submitted",
    },

    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    attachments: {
      type: [
        {
          url: { type: String, required: true },
          publicId: { type: String, required: true },
          uploadedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },

    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

complaintSchema.index({ submittedBy: 1, createdAt: -1 });
complaintSchema.index({ status: 1, category: 1 });

const Complaint = mongoose.model("Complaint", complaintSchema);

export default Complaint;