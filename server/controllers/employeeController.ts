import { Request, Response } from "express";
import * as employeeService from "../services/employeeService";

export async function listEmployees(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  try {
    const list = await employeeService.getEmployees(businessId);
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function markAttendance(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { employeeId, status } = req.body;

  if (!employeeId || !status) {
    return res.status(400).json({ error: "Employee ID and status are required" });
  }

  try {
    const updated = await employeeService.updateAttendance(businessId, employeeId, status);
    res.json({ success: true, employee: updated });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
}

export async function requestLeave(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { employeeId, duration, reason } = req.body;

  if (!employeeId || !duration || !reason) {
    return res.status(400).json({ error: "Employee ID, duration, and reason are required" });
  }

  try {
    const request = await employeeService.submitLeaveRequest(businessId, employeeId, duration, reason);
    res.json({ success: true, request });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
}

export async function actionLeave(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { employeeId, requestId, action } = req.body;

  if (!employeeId || !requestId || !action) {
    return res.status(400).json({ error: "Employee ID, request ID, and action (Approved/Rejected) are required" });
  }

  try {
    const result = await employeeService.processLeaveRequest(businessId, employeeId, requestId, action);
    res.json(result);
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
}

