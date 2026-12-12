
import mongoose from "mongoose";
import { COMPLAINT_CATEGORIES } from "../constants/complaintCategories.js";

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    state: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "State",
      required: true,
    },

    // Complaint categories handled by this department
    categories: {
      type: [
        {
          type: String,
          enum: COMPLAINT_CATEGORIES,
        },
      ],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

departmentSchema.index({
  state: 1,
  isActive: 1,
  categories: 1,
});

const Department = mongoose.model("Department", departmentSchema);

export default Department;
