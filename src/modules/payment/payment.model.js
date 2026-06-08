import mongoose, { Schema } from "mongoose";

const paymentSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    direction: {
      type: String,
      enum: ["in", "out"],
      required: true,
    },
    /** purchase | sale | provider | customer */
    partyType: {
      type: String,
      enum: ["purchase", "sale", "provider", "customer"],
      required: true,
    },
    partyId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    referenceType: {
      type: String,
      enum: ["purchase_order", "sales_order", "debt_settlement"],
      required: true,
    },
    referenceId: {
      type: Schema.Types.ObjectId,
      default: null,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    method: {
      type: String,
      enum: ["cash", "transfer"],
      default: "cash",
    },
    note: { type: String, trim: true, maxlength: 500 },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    agencyId: {
      type: Schema.Types.ObjectId,
      ref: "Agency",
      required: true,
      index: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

paymentSchema.index({ agencyId: 1, partyType: 1, partyId: 1, createdAt: -1 });

export const Payment = mongoose.model("Payment", paymentSchema);
