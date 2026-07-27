import mongoose, { Schema, Document } from "mongoose";

export interface IInventory extends Document {
  id: string;
  businessId: string;
  name: string;
  quantity: number;
  lowStockLevel: number;
  price: number;
  supplier: string;
  description?: string;
  images?: string[];
  category?: string;
  brand?: string;
  tags?: string[];
  sku?: string;
  barcode?: string;
  discountPrice?: number;
  gstPercent?: number;
  colors?: string[];
  sizes?: string[];
  weight?: string;
  dimensions?: string;
  deliveryCharges?: number;
  seoTitle?: string;
  seoDescription?: string;
  featured?: boolean;
  trending?: boolean;
  status?: string;
}

const InventorySchema = new Schema<IInventory>({
  id: { type: String, required: true },
  businessId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, default: 0 },
  lowStockLevel: { type: Number, default: 5 },
  price: { type: Number, required: true, default: 0 },
  supplier: { type: String, default: "" },
  description: String,
  images: [String],
  category: String,
  brand: String,
  tags: [String],
  sku: String,
  barcode: String,
  discountPrice: Number,
  gstPercent: Number,
  colors: [String],
  sizes: [String],
  weight: String,
  dimensions: String,
  deliveryCharges: Number,
  seoTitle: String,
  seoDescription: String,
  featured: Boolean,
  trending: Boolean,
  status: { type: String, default: "Active" },
}, {
  timestamps: true,
});

export const InventoryModel = mongoose.model<IInventory>("Inventory", InventorySchema);
