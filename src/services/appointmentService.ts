import { apiRequest } from "../api/client";

export const appointmentService = {
  getAppointments: (businessId: string) =>
    apiRequest("/api/appointments", { method: "GET" }, businessId),

  createAppointment: (businessId: string, appointmentData: any) =>
    apiRequest("/api/appointments", {
      method: "POST",
      body: JSON.stringify(appointmentData),
    }, businessId),
};

export default appointmentService;
