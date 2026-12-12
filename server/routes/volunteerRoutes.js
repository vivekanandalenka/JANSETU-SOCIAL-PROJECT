
import express from "express";

import { protect } from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/authorizeRoles.js";

import {
  submitVolunteerApplication,
  getMyVolunteerApplication,
  getVolunteerApplications,
  reviewVolunteerApplication,
  getVolunteerDistricts,
} from "../controllers/volunteerController.js";

const router = express.Router();

router.use(protect);
router.get(
  "/districts",
  authorizeRoles("citizen"),
  getVolunteerDistricts
);

router.post(
  "/apply",
  authorizeRoles("citizen"),
  submitVolunteerApplication
);

router.get(
  "/my",
  authorizeRoles("citizen","volunteer"),
  getMyVolunteerApplication
);

router.get(
  "/applications",
  authorizeRoles("district_admin", "state_admin", "super_admin"),
  getVolunteerApplications
);

router.patch(
  "/applications/:applicationId/review",
  authorizeRoles("district_admin", "state_admin", "super_admin"),
  reviewVolunteerApplication
);

export default router;
