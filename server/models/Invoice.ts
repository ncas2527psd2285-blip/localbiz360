import mongoose, { Schema, Document } from "mongoose";

export interface IInvoiceItem {
  name: string;
  price: number;
  quantity: number;
}

export interface IInvoice extends Document {
  id: string;
  businessId: string;
  invoiceNumber: string;
  customerName: string;
  date: string;
  items: IInvoiceItem[];
  discount: number;
  taxRate: number;
  total: number;
  paymentMethod: "Cash" | "Card" | "Bank Transfer" | "UPI";
  status: "Paid" | "Unpaid";
}

const InvoiceItemSchema = new Schema<IInvoiceItem>({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
});

const InvoiceSchema = new Schema<IInvoice>({
  id: { type: String, required: true },
  businessId: { type: String, required: true, index: true },
  invoiceNumber: { type: String, required: true },
  customerName: { type: String, required: true },
  date: { type: String, required: true },
  items: { type: [InvoiceItemSchema], default: [] },
  discount: { type: Number, default: 0 },
  taxRate: { type: Number, default: 0 },
  total: { type: Number, required: true },
  paymentMethod: { type: String, enum: ["Cash", "Card", "Bank Transfer", "UPI"], required: true },
  status: { type: String, enum: ["Paid", "Unpaid"], default: "Paid" },
}, {
  timestamps: true,
});

export const InvoiceModel = mongoose.model<IInvoice>("Invoice", InvoiceSchema);
