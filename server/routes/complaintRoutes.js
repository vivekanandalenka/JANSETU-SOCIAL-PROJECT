
import express from "express";

import {
  createComplaint,
  getMyComplaints,
  getPublicComplaints,
  getCommunityStats,
  getComplaintById,
  getComplaintHistory,
  getComplaintDistricts,
  provideComplaintInformation,
} from "../controllers/complaintController.js";

import {
  updateComplaintStatus,
} from "../controllers/complaintWorkflowController.js";

import {
  getStaffComplaints,
  getStaffComplaintDetails,
} from "../controllers/staffComplaintController.js";

import {
  submitComplaintResolution,
  getComplaintResolutions,
} from "../controllers/complaintResolutionController.js";

import { protect } from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/authorizeRoles.js";
import checkDistrictAccess from "../middleware/checkDistrictAccess.js";
import {
  uploadResolutionImages,
  uploadComplaintImages,
} from "../middleware/uploadMiddleware.js";

const router = express.Router();

const STAFF_ROLES = [
  "volunteer",
  "field_worker",
  "department_officer",
  "district_admin",
  "state_admin",
  "super_admin",
];

router.get("/districts", getComplaintDistricts);

router.post("/", protect, authorizeRoles("citizen"), uploadComplaintImages, createComplaint);

router.get("/my-complaints", protect, getMyComplaints);
router.post("/:complaintId/information", protect, authorizeRoles("citizen"), provideComplaintInformation);

router.get("/public", getPublicComplaints);

router.get("/community", getCommunityStats);

// Staff complaint routes
router.get(
  "/staff",
  protect,
  authorizeRoles(...STAFF_ROLES),
  getStaffComplaints
);

router.get(
  "/staff/:complaintId",
  protect,
  authorizeRoles(...STAFF_ROLES),
  checkDistrictAccess,
  getStaffComplaintDetails
);

// Submit resolution with before and after images
router.post(
  "/:complaintId/resolution",
  protect,
  authorizeRoles("field_worker"),
  uploadResolutionImages,
  submitComplaintResolution
);

// View complaint resolution history
router.get(
  "/:complaintId/resolutions",
  protect,
  getComplaintResolutions
);

// Update complaint status
router.patch(
  "/:complaintId/status",
  protect,
  authorizeRoles(...STAFF_ROLES),
  checkDistrictAccess,
  updateComplaintStatus
);

// Complaint history
router.get(
  "/:complaintId/history",
  protect,
  getComplaintHistory
);

// Complaint details
router.get(
  "/:complaintId",
  protect,
  getComplaintById
);

export default router;
