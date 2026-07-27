import mongoose, { Schema, Document } from "mongoose";

export interface ICustomer extends Document {
  id: string;
  businessId: string; // Tenant association
  name: string;
  phone: string;
  email: string;
  address: string;
  loyaltyPoints: number;
  visitHistory: string[];
  password?: string;
  wishlist?: string[];
}

const CustomerSchema = new Schema<ICustomer>({
  id: { type: String, required: true },
  businessId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  phone: { type: String, default: "" },
  email: { type: String, default: "" },
  address: { type: String, default: "" },
  loyaltyPoints: { type: Number, default: 0 },
  visitHistory: { type: [String], default: [] },
  password: { type: String, default: "" },
  wishlist: { type: [String], default: [] },
}, {
  timestamps: true,
});

export const CustomerModel = mongoose.model<ICustomer>("Customer", CustomerSchema);
