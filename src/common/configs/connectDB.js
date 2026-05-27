import mongoose from "mongoose";
import { configEnv } from "./configenv.js";

const connectDB = async () => {
  try {
    await mongoose.connect(configEnv.MONGODB_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB error:", error.message);
    throw error;
  }
};

export default connectDB;
