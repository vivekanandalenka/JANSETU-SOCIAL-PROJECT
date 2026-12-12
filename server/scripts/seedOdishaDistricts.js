
import "dotenv/config";
import mongoose from "mongoose";

import State from "../models/State.js";
import District from "../models/District.js";

const districts = [
  "Angul",
  "Balangir",
  "Balasore",
  "Bargarh",
  "Bhadrak",
  "Boudh",
  "Cuttack",
  "Deogarh",
  "Dhenkanal",
  "Gajapati",
  "Ganjam",
  "Jagatsinghpur",
  "Jajpur",
  "Jharsuguda",
  "Kalahandi",
  "Kandhamal",
  "Kendrapara",
  "Kendujhar",
  "Khordha",
  "Koraput",
  "Malkangiri",
  "Mayurbhanj",
  "Nabarangpur",
  "Nayagarh",
  "Nuapada",
  "Puri",
  "Rayagada",
  "Sambalpur",
  "Subarnapur",
  "Sundargarh",
];

const seedOdishaDistricts = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from your .env file.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully.");

    // Find Odisha or create it if it does not exist.
    const state = await State.findOneAndUpdate(
      { code: "OD" },
      {
        $set: {
          name: "Odisha",
          code: "OD",
          isActive: true,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    console.log(`State ready: ${state.name}`);

    // Insert or update all 30 districts.
    const operations = districts.map((districtName) => {
      const districtCode =
        "OD-" +
        districtName
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, "-");

      return {
        updateOne: {
          filter: {
            name: districtName,
            state: state._id,
          },
          update: {
            $set: {
              name: districtName,
              code: districtCode,
              state: state._id,
              isActive: true,
            },
          },
          upsert: true,
        },
      };
    });

    const result = await District.bulkWrite(operations);

    const totalDistricts = await District.countDocuments({
      state: state._id,
      isActive: true,
    });

    console.log("--------------------------------");
    console.log("Odisha district seeding completed.");
    console.log(`Districts inserted: ${result.upsertedCount}`);
    console.log(`Districts updated: ${result.modifiedCount}`);
    console.log(`Active Odisha districts: ${totalDistricts}`);
    console.log("--------------------------------");

    if (totalDistricts !== 30) {
      console.warn(
        "Warning: Expected 30 active Odisha districts."
      );
    }
  } catch (error) {
    console.error("District seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
};

seedOdishaDistricts();
