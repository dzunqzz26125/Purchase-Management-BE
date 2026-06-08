import mongoose from "mongoose";
import { configenv } from "./configenv.js";
import { ensureAgenciesForAllUsers } from "../utils/ensureDataIsolation.js";

const connectDB = async () => {
  try {
    await mongoose.connect(configenv.MONGODB_URI);
    console.log("MongoDB connected");
    await ensureAgenciesForAllUsers();
  } catch (error) {
    console.error("MongoDB error:", error.message);
    throw error;
  }
};

export default connectDB;
