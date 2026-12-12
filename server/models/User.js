
import mongoose from "mongoose";
import { ALL_ROLES, ROLES } from "../constants/roles.js";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    phone: {
      type: String,
      trim: true,
    },

    profileImage: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: ALL_ROLES,
      default: ROLES.CITIZEN,
    },

    accountStatus: {
      type: String,
      enum: ["active", "pending", "suspended"],
      default: "active",
    },


volunteerStatus: {
  type: String,
  enum: ["not_applied", "pending", "approved", "rejected"],
  default: "not_applied",
},

volunteerApprovedAt: {
  type: Date,
  default: null,
},


    state: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "State",
      default: null,
    },

    district: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "District",
      default: null,
    },

    // Department assigned to department officers
   department: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Department",
  default: null,
},

    localBody: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LocalBody",
      default: null,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;
