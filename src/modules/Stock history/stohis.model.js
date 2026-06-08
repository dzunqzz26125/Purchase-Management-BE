import mongoose, { Schema } from "mongoose";

const StockHistorySchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "products",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["import", "export", "adjustment"],
      required: true,
    },
    qty: { type: Number, required: true, min: 1 },
    before: { type: Number, required: true, min: 0 },
    after: { type: Number, required: true, min: 0 },
    referenceType: {
      type: String,
      enum: ["purchase", "sale", "manual"],
      required: true,
    },
    referenceId: { type: Schema.Types.ObjectId, required: true },
    batchCode: { type: String, trim: true, uppercase: true, index: true },
    note: { type: String, trim: true, maxlength: 200 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    agencyId: {
      type: Schema.Types.ObjectId,
      ref: "Agency",
      required: true,
      index: true,
    },
  },
  { timestamps: true, versionKey: false },
);

StockHistorySchema.index({ referenceType: 1, referenceId: 1 });
StockHistorySchema.index({ agencyId: 1, createdAt: -1 });

export const StockHistory = mongoose.model("StockHistory", StockHistorySchema);
