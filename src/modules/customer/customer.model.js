import mongoose, { Schema } from "mongoose";

const customerSchema = new Schema(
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
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    address: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    /** Amount the customer still owes the warehouse */
    debt: {
      type: Number,
      default: 0,
      min: 0,
    },
    note: { type: String, trim: true, maxlength: 500 },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

customerSchema.index({ deletedAt: 1, createdAt: -1 });

export const Customer = mongoose.model("Customer", customerSchema);
