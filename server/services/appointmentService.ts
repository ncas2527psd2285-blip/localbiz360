import { isDbConnected } from "../config/db";
import { AppointmentModel } from "../models/Appointment";
import { BusinessModel } from "../models/Business";
import { getMemoryBusinesses } from "./memoryDb";

export async function getAppointments(businessId: string) {
  if (isDbConnected()) {
    return await AppointmentModel.find({ businessId });
  } else {
    const memory = getMemoryBusinesses();
    return memory[businessId]?.appointments || [];
  }
}

export async function addAppointment(
  businessId: string,
  customerName: string,
  customerPhone: string,
  date: string,
  time: string,
  service: string,
  assignedTo: string
) {
  // 1. Conflict check
  if (isDbConnected()) {
    const isDoubleBooked = await AppointmentModel.findOne({
      businessId,
      date,
      time,
      assignedTo,
      status: { $ne: "Cancelled" },
    });
    if (isDoubleBooked) {
      throw new Error(`Conflict: ${assignedTo} is already booked on ${date} at ${time}.`);
    }
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      const isDoubleBooked = biz.appointments.some(
        (app) => app.date === date && app.time === time && app.assignedTo === assignedTo && app.status !== "Cancelled"
      );
      if (isDoubleBooked) {
        throw new Error(`Conflict: ${assignedTo} is already booked on ${date} at ${time}.`);
      }
    }
  }

  // 2. Insert
  const appointmentId = "a_" + Date.now();
  const newAppointment = {
    id: appointmentId,
    customerName,
    customerPhone: customerPhone || "",
    date,
    time,
    service: service || "General operational request",
    assignedTo: assignedTo || "Unassigned",
    status: "Pending" as const,
  };

  const notification = {
    id: "not_" + Date.now(),
    text: `New appointment: ${customerName} for ${service} on ${date} at ${time}`,
    date: new Date().toISOString().split("T")[0],
    type: "success" as const,
  };

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Booked appointment for ${customerName} on ${date}`,
    user: "Staff",
  };

  if (isDbConnected()) {
    const dbApp = await AppointmentModel.create({
      ...newAppointment,
      businessId,
    });
    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      {
        $push: {
          notifications: { $each: [notification], $position: 0 },
          auditLogs: { $each: [auditLog], $position: 0 },
        },
      }
    );
    return dbApp;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.appointments.push(newAppointment);
      biz.notifications.unshift(notification);
      biz.auditLogs.unshift(auditLog);
    }
    return newAppointment;
  }
}

export async function updateAppointment(businessId: string, appointmentId: string, updateFields: any) {
  const { status, time, date, assignedTo } = updateFields;

  if (isDbConnected()) {
    const current = await AppointmentModel.findOne({ id: appointmentId, businessId });
    if (!current) throw new Error("Appointment not found");

    if (
      (date && date !== current.date) ||
      (time && time !== current.time) ||
      (assignedTo && assignedTo !== current.assignedTo)
    ) {
      const checkDate = date || current.date;
      const checkTime = time || current.time;
      const checkAssignee = assignedTo || current.assignedTo;

      const isDoubleBooked = await AppointmentModel.findOne({
        id: { $ne: appointmentId },
        businessId,
        date: checkDate,
        time: checkTime,
        assignedTo: checkAssignee,
        status: { $ne: "Cancelled" },
      });

      if (isDoubleBooked) {
        throw new Error(`Conflict: ${checkAssignee} is already booked on ${checkDate} at ${checkTime}.`);
      }
    }

    return await AppointmentModel.findOneAndUpdate(
      { id: appointmentId, businessId },
      { $set: updateFields },
      { new: true }
    );
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      const idx = biz.appointments.findIndex((a) => a.id === appointmentId);
      if (idx === -1) throw new Error("Appointment not found");

      const current = biz.appointments[idx];
      if (
        (date && date !== current.date) ||
        (time && time !== current.time) ||
        (assignedTo && assignedTo !== current.assignedTo)
      ) {
        const checkDate = date || current.date;
        const checkTime = time || current.time;
        const checkAssignee = assignedTo || current.assignedTo;

        const isDoubleBooked = biz.appointments.some(
          (app) =>
            app.id !== appointmentId &&
            app.date === checkDate &&
            app.time === checkTime &&
            app.assignedTo === checkAssignee &&
            app.status !== "Cancelled"
        );

        if (isDoubleBooked) {
          throw new Error(`Conflict: ${checkAssignee} is already booked on ${checkDate} at ${checkTime}.`);
        }
      }

      biz.appointments[idx] = {
        ...current,
        ...updateFields,
      };
      return biz.appointments[idx];
    }
    throw new Error("Tenant not found");
  }
}

export async function deleteAppointment(businessId: string, appointmentId: string) {
  if (isDbConnected()) {
    const deleted = await AppointmentModel.findOneAndDelete({ id: appointmentId, businessId });
    return !!deleted;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      const idx = biz.appointments.findIndex((a) => a.id === appointmentId);
      if (idx !== -1) {
        biz.appointments.splice(idx, 1);
        return true;
      }
    }
    return false;
  }
}
