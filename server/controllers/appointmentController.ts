import { Request, Response } from "express";
import * as appointmentService from "../services/appointmentService";

export async function listAppointments(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  try {
    const list = await appointmentService.getAppointments(businessId);
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createAppointment(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { customerName, customerPhone, date, time, service, assignedTo } = req.body;

  if (!customerName || !date || !time) {
    return res.status(400).json({ error: "Customer Name, Date, and Time are required" });
  }

  try {
    const appointment = await appointmentService.addAppointment(
      businessId,
      customerName,
      customerPhone,
      date,
      time,
      service,
      assignedTo
    );
    res.json({ success: true, appointment });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}

export async function updateAppointmentDetails(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const appointmentId = req.params.id;

  try {
    const updated = await appointmentService.updateAppointment(businessId, appointmentId, req.body);
    res.json({ success: true, appointment: updated });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}

export async function deleteAppointmentDetails(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const appointmentId = req.params.id;

  try {
    const success = await appointmentService.deleteAppointment(businessId, appointmentId);
    if (!success) {
      return res.status(404).json({ error: "Appointment not found" });
    }
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
