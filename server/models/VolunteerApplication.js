
import mongoose from "mongoose";

const volunteerApplicationSchema = new mongoose.Schema(
  {
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    district: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "District",
      required: true,
      index: true,
    },

    motivation: {
      type: String,
      required: true,
      trim: true,
      minlength: 50,
      maxlength: 1000,
    },

    skills: {
      type: [String],
      default: [],
      validate: {
        validator: (items) =>
          items.length <= 10 &&
          items.every((item) => typeof item === "string" && item.trim()),
        message: "Provide up to 10 valid skills.",
      },
    },

    availability: {
      type: String,
      required: true,
      enum: ["weekdays", "weekends", "flexible"],
    },

    experience: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },

    reviewNote: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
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

volunteerApplicationSchema.index({ applicant: 1, createdAt: -1 });
volunteerApplicationSchema.index({ district: 1, status: 1, createdAt: -1 });

const VolunteerApplication = mongoose.model(
  "VolunteerApplication",
  volunteerApplicationSchema
);

export default VolunteerApplication;
