import "dotenv/config";
import mongoose from "mongoose";
import State from "../models/State.js";
import Department from "../models/Department.js";
import { DEPARTMENT_CATEGORY_GROUPS } from "../constants/complaintCategories.js";

const DEPARTMENTS = [
  {
    code: "ROAD_INFRASTRUCTURE_OD",
    name: "Roads and Public Infrastructure Department",
    description: "Handles roads, potholes and public infrastructure.",
    categories: DEPARTMENT_CATEGORY_GROUPS.ROAD_INFRASTRUCTURE,
  },
  {
    code: "SANITATION_OD",
    name: "Sanitation and Waste Management Department",
    description: "Handles garbage collection and sanitation issues.",
    categories: DEPARTMENT_CATEGORY_GROUPS.SANITATION,
  },
  {
    code: "WATER_SUPPLY_OD",
    name: "Water Supply Department",
    description: "Handles water supply complaints.",
    categories: DEPARTMENT_CATEGORY_GROUPS.WATER_SUPPLY,
  },
  {
    code: "DRAINAGE_OD",
    name: "Drainage and Sewerage Department",
    description: "Handles drainage and sewage complaints.",
    categories: DEPARTMENT_CATEGORY_GROUPS.DRAINAGE,
  },
  {
    code: "ELECTRICITY_STREETLIGHT_OD",
    name: "Electricity and Streetlight Department",
    description: "Handles streetlights and public electricity infrastructure.",
    categories: DEPARTMENT_CATEGORY_GROUPS.ELECTRICITY_STREETLIGHT,
  },
  {
    code: "PARKS_ENVIRONMENT_OD",
    name: "Parks and Environment Department",
    description: "Handles public parks and environmental problems.",
    categories: DEPARTMENT_CATEGORY_GROUPS.PARKS_ENVIRONMENT,
  },
  {
    code: "GENERAL_CIVIC_SERVICES_OD",
    name: "General Civic Services Department",
    description: "Handles civic issues that do not fit another category.",
    categories: DEPARTMENT_CATEGORY_GROUPS.GENERAL_CIVIC_SERVICES,
  },
];

const seed = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing from server/.env.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  const odisha = await State.findOne({ code: "OD", isActive: true });

  if (!odisha) {
    throw new Error("Odisha state was not found. Run npm run seed:odisha first.");
  }

  for (const item of DEPARTMENTS) {
    await Department.findOneAndUpdate(
      { code: item.code },
      { $set: { ...item, state: odisha._id, isActive: true } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
    console.log(`Department ready: ${item.name}`);
  }

  console.log("Odisha department setup completed.");
};

seed()
  .catch((error) => {
    console.error("Department seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
