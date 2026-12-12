import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import District from "../models/District.js";
import Department from "../models/Department.js";
import State from "../models/State.js";
import mongoose from "mongoose";

const getAuthCookieOptions = (clear = false) => {
    const isProduction = process.env.NODE_ENV === "production";
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/",
        ...(clear ? {} : { maxAge: 7 * 24 * 60 * 60 * 1000 }),
    };
};

const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// REGISTER
export const registerUser = async (req, res) => {
    try {
        const { fullName, email, password, phone } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            fullName,
            email,
            password: hashedPassword,
            phone,
            role: "citizen"
        });

        const token = generateToken(user._id);

        res.cookie("token", token, getAuthCookieOptions());

        return res.status(201).json({
            success: true,
            message: "Account created successfully.",
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Registration failed.",
            error: error.message
        });
    }
};

// LOGIN
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (user.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is not active."
            });
        }

        const token = generateToken(user._id);

        user.lastLogin = new Date();
        await user.save();

        res.cookie("token", token, getAuthCookieOptions());

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Login failed.",
            error: error.message
        });
    }
};

// ADMIN LOGIN
export const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid admin email or password."
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid admin email or password."
            });
        }

        // Only authorized admin roles can use Admin Login
        const ADMIN_ROLES = [
            "district_admin",
            "state_admin",
            "super_admin"
        ];

        if (!ADMIN_ROLES.includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied. This account is not an administrator."
            });
        }

        if (user.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your admin account is not active."
            });
        }

        const token = generateToken(user._id);

        user.lastLogin = new Date();
        await user.save();

        res.cookie("token", token, getAuthCookieOptions());

        return res.status(200).json({
            success: true,
            message: "Admin login successful.",
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Admin login error:", error);

        return res.status(500).json({
            success: false,
            message: "Admin login failed."
        });
    }
};


 // CREATE ADMIN / STAFF ACCOUNT
export const createAdmin = async (req, res) => {
    try {
        const { fullName, email, password, phone, role, districtId, departmentId } = req.body;

        if (!fullName || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        // Roles available for account creation
        const allowedRoles = [
            "department_officer",
            "field_worker",
            "district_admin",
            "state_admin"
        ];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid account role."
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        let assignedState = null;
        let assignedDistrict = null;
        let assignedDepartment = null;

        if (role === "state_admin") {
            if (!req.body.stateId || !mongoose.isValidObjectId(req.body.stateId)) {
                return res.status(400).json({
                    success: false,
                    message: "Select a valid state for the State Admin."
                });
            }

            assignedState = await State.findOne({
                _id: req.body.stateId,
                isActive: true
            });

            if (!assignedState) {
                return res.status(400).json({
                    success: false,
                    message: "Selected state is unavailable."
                });
            }
        } else {
            if (!districtId || !mongoose.isValidObjectId(districtId)) {
                return res.status(400).json({
                    success: false,
                    message: "Select a valid operational district."
                });
            }

            assignedDistrict = await District.findOne({
                _id: districtId,
                isActive: true
            });

            if (!assignedDistrict) {
                return res.status(400).json({
                    success: false,
                    message: "Selected district is unavailable."
                });
            }

            assignedState = await State.findOne({
                _id: assignedDistrict.state,
                isActive: true
            });

            if (!assignedState) {
                return res.status(400).json({
                    success: false,
                    message: "The district's state is unavailable."
                });
            }

            if (["department_officer", "field_worker"].includes(role)) {
                if (!departmentId || !mongoose.isValidObjectId(departmentId)) {
                    return res.status(400).json({
                        success: false,
                        message: "Select a department for this staff member."
                    });
                }

                assignedDepartment = await Department.findOne({
                    _id: departmentId,
                    state: assignedState._id,
                    isActive: true
                });

                if (!assignedDepartment) {
                    return res.status(400).json({
                        success: false,
                        message: "Select an active department belonging to the selected district's state."
                    });
                }
            }
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await User.create({
            fullName: fullName.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone,
            role,
            state: assignedState._id,
            district: assignedDistrict?._id || null,
            department: assignedDepartment?._id || null,
            accountStatus: "active"
        });

        return res.status(201).json({
            success: true,
            message: "Staff account created successfully.",
            user: {
                id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error("Create admin error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create staff account."
        });
    }
};


// Super Admin staff-account dropdown data
export const getStaffAccountOptions = async (req, res) => {
    try {
        const [states, districts, departments] = await Promise.all([
            State.find({ isActive: true }).select("_id name code").sort({ name: 1 }).lean(),
            District.find({ isActive: true }).select("_id name code state").sort({ name: 1 }).lean(),
            Department.find({ isActive: true }).select("_id name code state categories").sort({ name: 1 }).lean()
        ]);

        return res.status(200).json({
            success: true,
            states,
            districts,
            departments
        });
    } catch (error) {
        console.error("Get staff account options error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to load staff account options."
        });
    }
};

// LOGOUT
export const logoutUser = async (req, res) => {
    res.clearCookie("token", getAuthCookieOptions(true));

    return res.status(200).json({
        success: true,
        message: "Logged out successfully."
    });
};

// GET CURRENT USER
export const getCurrentUser = async (req, res) => {
    return res.status(200).json({
        success: true,
        user: {
            id: req.user._id,
            fullName: req.user.fullName,
            email: req.user.email,
            phone: req.user.phone,
            role: req.user.role,
            accountStatus: req.user.accountStatus,
            volunteerStatus: req.user.volunteerStatus,
            volunteerApprovedAt: req.user.volunteerApprovedAt,
            district: req.user.district,
            state: req.user.state,
        }
    });
};