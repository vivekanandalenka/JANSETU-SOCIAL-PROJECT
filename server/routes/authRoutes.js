
import express from "express";

import {
    registerUser,
    loginUser,
    loginAdmin,
    createAdmin,
    getStaffAccountOptions,
    logoutUser,
    getCurrentUser
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Citizen authentication
router.post("/register", registerUser);
router.post("/login", loginUser);

// Admin authentication
router.post("/admin/login", loginAdmin);

router.get("/admin/options", protect, (req, res, next) => {
    if (req.user.role !== "super_admin") {
        return res.status(403).json({
            success: false,
            message: "Only Super Admin can load staff account options."
        });
    }
    next();
}, getStaffAccountOptions);

// Super Admin only - Create staff accounts
router.post("/admin/create", protect, (req, res, next) => {
    if (req.user.role !== "super_admin") {
        return res.status(403).json({
            success: false,
            message: "Only Super Admin can create staff accounts."
        });
    }

    next();
}, createAdmin);

// Logout and current user
router.post("/logout", logoutUser);
router.get("/me", protect, getCurrentUser);

export default router;
