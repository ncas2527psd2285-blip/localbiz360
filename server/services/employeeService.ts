import { isDbConnected } from "../config/db";
import { EmployeeModel } from "../models/Employee";
import { BusinessModel } from "../models/Business";
import { getMemoryBusinesses } from "./memoryDb";

export async function getEmployees(businessId: string) {
  if (isDbConnected()) {
    return await EmployeeModel.find({ businessId });
  } else {
    const memory = getMemoryBusinesses();
    return memory[businessId]?.employees || [];
  }
}

export async function updateAttendance(businessId: string, employeeId: string, status: string) {
  let employeeName = "";

  if (isDbConnected()) {
    const updated = await EmployeeModel.findOneAndUpdate(
      { id: employeeId, businessId },
      { $set: { status } },
      { new: true }
    );
    if (!updated) throw new Error("Employee not found");
    employeeName = updated.name;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (!biz) throw new Error("Tenant not found");
    const idx = biz.employees.findIndex((e) => e.id === employeeId);
    if (idx === -1) throw new Error("Employee not found");
    biz.employees[idx].status = status as any;
    employeeName = biz.employees[idx].name;
  }

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Updated ${employeeName}'s attendance to ${status}`,
    user: "Owner",
  };

  if (isDbConnected()) {
    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      { $push: { auditLogs: { $each: [auditLog], $position: 0 } } }
    );
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.auditLogs.unshift(auditLog);
    }
  }

  return { success: true };
}

export async function submitLeaveRequest(
  businessId: string,
  employeeId: string,
  duration: string,
  reason: string
) {
  const newRequest = {
    id: "leave_" + Date.now(),
    duration,
    reason,
    status: "Pending" as const,
  };

  if (isDbConnected()) {
    const updated = await EmployeeModel.findOneAndUpdate(
      { id: employeeId, businessId },
      { $push: { leaveRequests: { $each: [newRequest], $position: 0 } } },
      { new: true }
    );
    if (!updated) throw new Error("Employee not found");
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (!biz) throw new Error("Tenant not found");
    const idx = biz.employees.findIndex((e) => e.id === employeeId);
    if (idx === -1) throw new Error("Employee not found");
    biz.employees[idx].leaveRequests.unshift(newRequest);
  }

  return newRequest;
}

export async function processLeaveRequest(
  businessId: string,
  employeeId: string,
  requestId: string,
  action: "Approved" | "Rejected"
) {
  let employeeName = "";

  if (isDbConnected()) {
    const emp = await EmployeeModel.findOne({ id: employeeId, businessId });
    if (!emp) throw new Error("Employee not found");

    const reqObj = emp.leaveRequests.find((r: any) => r.id === requestId);
    if (!reqObj) throw new Error("Request not found");

    reqObj.status = action;
    if (action === "Approved") {
      emp.status = "On Leave";
    }

    await emp.save();
    employeeName = emp.name;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (!biz) throw new Error("Tenant not found");

    const emp = biz.employees.find((e) => e.id === employeeId);
    if (!emp) throw new Error("Employee not found");

    const reqObj = emp.leaveRequests.find((r) => r.id === requestId);
    if (!reqObj) throw new Error("Request not found");

    reqObj.status = action;
    if (action === "Approved") {
      emp.status = "On Leave";
    }
    employeeName = emp.name;
  }

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `${action} leave request for ${employeeName}`,
    user: "Owner",
  };

  if (isDbConnected()) {
    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      { $push: { auditLogs: { $each: [auditLog], $position: 0 } } }
    );
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.auditLogs.unshift(auditLog);
    }
  }

  return { success: true };
}
