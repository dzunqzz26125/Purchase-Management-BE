import mongoose, { Schema } from "mongoose";

const agencySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

agencySchema.index({ deletedAt: 1, createdAt: -1 });

export const Agency = mongoose.model("Agency", agencySchema);
