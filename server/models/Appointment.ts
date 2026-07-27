import mongoose, { Schema, Document } from "mongoose";

export interface IAppointment extends Document {
  id: string;
  businessId: string;
  customerName: string;
  customerPhone: string;
  date: string;
  time: string;
  service: string;
  assignedTo: string;
  status: "Pending" | "Completed" | "Cancelled";
}

const AppointmentSchema = new Schema<IAppointment>({
  id: { type: String, required: true },
  businessId: { type: String, required: true, index: true },
  customerName: { type: String, required: true },
  customerPhone: { type: String, default: "" },
  date: { type: String, required: true },
  time: { type: String, required: true },
  service: { type: String, default: "" },
  assignedTo: { type: String, default: "" },
  status: { type: String, enum: ["Pending", "Completed", "Cancelled"], default: "Pending" },
}, {
  timestamps: true,
});

export const AppointmentModel = mongoose.model<IAppointment>("Appointment", AppointmentSchema);
