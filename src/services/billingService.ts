import { apiRequest } from "../api/client";

export const billingService = {
  getInvoices: (businessId: string) =>
    apiRequest("/api/invoices", { method: "GET" }, businessId),

  createInvoice: (businessId: string, invoiceData: any) =>
    apiRequest("/api/invoices", {
      method: "POST",
      body: JSON.stringify(invoiceData),
    }, businessId),
};

export default billingService;
