import mongoose, { Schema, Document } from "mongoose";

export interface ILeaveRequest {
  id: string;
  duration: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
}

export interface IEmployee extends Document {
  id: string;
  businessId: string;
  name: string;
  role: "Owner" | "Manager" | "Employee" | "Receptionist";
  status: "Present" | "Absent" | "On Leave";
  salary: number;
  attendanceRate: number;
  leaveRequests: ILeaveRequest[];
}

const LeaveRequestSchema = new Schema<ILeaveRequest>({
  id: { type: String, required: true },
  duration: { type: String, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
});

const EmployeeSchema = new Schema<IEmployee>({
  id: { type: String, required: true },
  businessId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  role: { type: String, enum: ["Owner", "Manager", "Employee", "Receptionist"], required: true },
  status: { type: String, enum: ["Present", "Absent", "On Leave"], default: "Present" },
  salary: { type: Number, required: true },
  attendanceRate: { type: Number, default: 100 },
  leaveRequests: { type: [LeaveRequestSchema], default: [] },
}, {
  timestamps: true,
});

export const EmployeeModel = mongoose.model<IEmployee>("Employee", EmployeeSchema);
