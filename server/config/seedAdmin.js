import bcrypt from "bcryptjs";
import User from "../models/User.js";

const createDefaultAdmin = async () => {
  try {
    const isProduction = process.env.NODE_ENV === "production";
    const email = process.env.SEED_ADMIN_EMAIL ||
      (isProduction ? "" : "admin@jansetu.in");
    const password = process.env.SEED_ADMIN_PASSWORD ||
      (isProduction ? "" : "Admin@12345");

    if (!email || !password) {
      console.log("Default admin seeding skipped. Configure SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD if required.");
      return;
    }

    if (password.length < (isProduction ? 12 : 8)) {
      throw new Error(
        isProduction
          ? "SEED_ADMIN_PASSWORD must contain at least 12 characters."
          : "The development Super Admin password must contain at least 8 characters."
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingAdmin = await User.findOne({ email: normalizedEmail });

    if (existingAdmin) {
      console.log("Configured Super Admin already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      fullName: "JANSETU Super Admin",
      email: normalizedEmail,
      password: hashedPassword,
      role: "super_admin",
      accountStatus: "active",
    });

    console.log("Configured Super Admin account created.");
  } catch (error) {
    console.error("Admin creation error:", error.message);
    throw error;
  }
};

export default createDefaultAdmin;
