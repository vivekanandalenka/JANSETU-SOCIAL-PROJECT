import express from "express";
import {
  assignFieldWorker,
  getEligibleFieldWorkers,
} from "../controllers/complaintAssignmentController.js";
import { protect } from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/authorizeRoles.js";
import checkDistrictAccess from "../middleware/checkDistrictAccess.js";

const router = express.Router();
const ASSIGNMENT_ROLES = ["department_officer", "district_admin"];

router.get(
  "/:complaintId/field-workers",
  protect,
  authorizeRoles(...ASSIGNMENT_ROLES),
  checkDistrictAccess,
  getEligibleFieldWorkers
);

router.post(
  "/:complaintId/field-worker",
  protect,
  authorizeRoles(...ASSIGNMENT_ROLES),
  checkDistrictAccess,
  assignFieldWorker
);

export default router;
