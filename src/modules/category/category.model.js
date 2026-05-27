import mongoose, { Schema } from "mongoose";

const categorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true },

    providerId: {
      type: Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
    },

    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

export const Category = mongoose.model("Category", categorySchema);
