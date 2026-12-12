import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import volunteerRoutes from "./routes/volunteerRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import createDefaultAdmin from "./config/seedAdmin.js";

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS."));
  },
  credentials: true,
}));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/complaints", complaintRoutes);
app.use("/api/v1/assignments", assignmentRoutes);
app.use("/api/v1/volunteers", volunteerRoutes);
app.use("/api/v1/notifications", notificationRoutes);

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "JANSETU Smart Civic Network API",
    database: "connected",
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to JANSETU Smart Civic Network API",
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const statusCode = error.name === "MulterError" ? 400 : 500;
  return res.status(statusCode).json({
    success: false,
    message: error.message || "An unexpected server error occurred.",
  });
});

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  await connectDB();
  await createDefaultAdmin();

  app.listen(PORT, () => {
    console.log(`JANSETU server running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("JANSETU startup failed:", error);
  process.exit(1);
});
