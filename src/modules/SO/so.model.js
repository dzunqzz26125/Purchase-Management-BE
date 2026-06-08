import mongoose, { Schema } from "mongoose";

const SalesOrderSchema = new Schema(
  {
    orderCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },
    customerName: { type: String, trim: true, maxlength: 100 },
    customerPhone: {
      type: String,
      trim: true,
      match: /^[0-9]{9,12}$/,
    },
    items: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: "products",
          required: true,
        },
        qty: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true, min: 0 },
        total: { type: Number, required: true, min: 0 },
      },
    ],
    grandTotal: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    debtAmount: { type: Number, default: 0, min: 0 },
    paymentMethod: {
      type: String,
      enum: ["cash", "transfer"],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "partial", "paid"],
      default: "unpaid",
    },
    status: {
      type: String,
      enum: ["draft", "confirmed", "completed", "cancelled"],
      default: "completed",
      index: true,
    },
    note: { type: String, trim: true, maxlength: 500 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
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

SalesOrderSchema.index({ deletedAt: 1, agencyId: 1, createdAt: -1 });

export const SalesOrder = mongoose.model("SalesOrder", SalesOrderSchema);
