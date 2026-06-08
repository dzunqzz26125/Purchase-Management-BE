import mongoose, { Schema } from "mongoose";

const PurchaseOrderSchema = new Schema(
  {
    batchCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    providerId: {
      type: Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
      index: true,
    },
    items: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: "products",
          required: true,
        },
        qtyOrdered: { type: Number, required: true, min: 1 },
        qtyReceived: { type: Number, required: true, min: 0, default: 0 },
        costPrice: { type: Number, required: true, min: 0 },
        total: { type: Number, required: true, min: 0 },
      },
    ],
    expectedTotal: { type: Number, required: true, min: 0 },
    actualTotal: { type: Number, required: true, min: 0 },
    difference: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    debtAmount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["created", "checking", "completed", "cancelled"],
      default: "created",
      index: true,
    },
    note: { type: String, trim: true, maxlength: 500 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    checkedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    agencyId: {
      type: Schema.Types.ObjectId,
      ref: "Agency",
      required: true,
      index: true,
    },
    completedAt: { type: Date },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

PurchaseOrderSchema.index({ deletedAt: 1, agencyId: 1, status: 1, createdAt: -1 });

export const PurchaseOrder = mongoose.model(
  "PurchaseOrder",
  PurchaseOrderSchema,
);
