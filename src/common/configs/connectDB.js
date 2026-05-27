import mongoose from "mongoose";
import { configenv } from "./configEnv.js";

const connectDB = async () => {
  try {
    await mongoose.connect(configenv.MONGODB_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB error:", error.message);
    throw error;
  }
};

export default connectDB;
