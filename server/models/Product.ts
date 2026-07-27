import mongoose, { Schema, Document } from "mongoose";

export interface IProduct extends Document {
  id: string;
  businessId: string;
  name: string;
  quantity: number;
  lowStockLevel: number;
  price: number;
  supplier: string;
}

const ProductSchema = new Schema<IProduct>({
  id: { type: String, required: true },
  businessId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, default: 0 },
  lowStockLevel: { type: Number, default: 5 },
  price: { type: Number, required: true, default: 0 },
  supplier: { type: String, default: "" },
}, {
  timestamps: true,
});

export const ProductModel = mongoose.model<IProduct>("Product", ProductSchema);
