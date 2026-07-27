import mongoose, { Schema, Document } from "mongoose";

export interface IOrder extends Document {
  id: string;
  businessId: string;
  orderNumber: string;
  platform: "Flipkart" | "Amazon" | "Meesho" | "Google Business" | "Other" | "Website";
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  productName: string;
  quantity: number;
  amount: number;
  date: string;
  status: "Pending" | "Shipped" | "Delivered" | "Cancelled";
  paymentDetails: {
    method: "Prepaid (UPI)" | "Prepaid (Card)" | "Prepaid (Net Banking)" | "Cash on Delivery";
    status: "Settled" | "Escrow" | "Pending" | "Refunded";
    transactionId?: string;
    payoutScheduledDate?: string;
  };
}

const OrderSchema = new Schema<IOrder>({
  id: { type: String, required: true },
  businessId: { type: String, required: true, index: true },
  orderNumber: { type: String, required: true },
  platform: { type: String, required: true },
  customerName: { type: String, required: true },
  customerEmail: String,
  customerPhone: String,
  productName: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1 },
  amount: { type: Number, required: true },
  date: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Shipped", "Delivered", "Cancelled"], default: "Pending" },
  paymentDetails: {
    method: { type: String, required: true },
    status: { type: String, required: true },
    transactionId: String,
    payoutScheduledDate: String,
  },
}, {
  timestamps: true,
});

export const OrderModel = mongoose.model<IOrder>("Order", OrderSchema);
