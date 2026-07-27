import { apiRequest } from "../api/client";

export const customerService = {
  getCustomers: (businessId: string) =>
    apiRequest("/api/customers", { method: "GET" }, businessId),

  addCustomer: (businessId: string, customerData: any) =>
    apiRequest("/api/customers", {
      method: "POST",
      body: JSON.stringify(customerData),
    }, businessId),
};

export default customerService;
