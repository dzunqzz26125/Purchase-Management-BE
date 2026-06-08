import mongoose, { Schema } from "mongoose";

const productSchema = new Schema(
  {
    sku: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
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
    unit: {
      type: String,
      required: true,
    },
    costPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    sellPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
    },
    minStock: {
      type: Number,
      min: 0,
    },
    images: [
      {
        url: String,
        alt: String,
      },
    ],
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

productSchema.index({ deletedAt: 1, categoryId: 1 });
productSchema.index({ sku: 1, agencyId: 1 }, { unique: true });
productSchema.index({ agencyId: 1, providerId: 1, deletedAt: 1 });
productSchema.index({ stock: 1 });

export const Product = mongoose.model("products", productSchema);
