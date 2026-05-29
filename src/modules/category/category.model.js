import mongoose, { Schema } from "mongoose";

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },

    providerId: {
      type: Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
    },

    agencyId: {
      type: Schema.Types.ObjectId,
      ref: "Agency",
      required: true,
    },

    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

categorySchema.index({ name: 1, agencyId: 1 }, { unique: true });

export const Category = mongoose.model("Category", categorySchema);
