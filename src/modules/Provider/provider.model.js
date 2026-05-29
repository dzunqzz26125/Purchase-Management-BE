import mongoose, { Schema } from "mongoose";

const ProviderSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true,
    },
    phone: {
      type: String,
      trim: true,
      match: /^[0-9]{9,12}$/,
    },
    address: { type: String, trim: true, maxlength: 200 },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    note: { type: String, trim: true, maxlength: 200 },
    /** Amount we still owe the supplier */
    debt: { type: Number, default: 0, min: 0 },
    agencyId: {
      type: Schema.Types.ObjectId,
      ref: "Agency",
      required: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

ProviderSchema.index({ deletedAt: 1, createdAt: -1 });

export const Provider = mongoose.model("Provider", ProviderSchema);
