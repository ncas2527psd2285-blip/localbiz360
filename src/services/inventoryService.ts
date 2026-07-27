import { apiRequest } from "../api/client";

export const inventoryService = {
  getInventory: (businessId: string) =>
    apiRequest("/api/inventory", { method: "GET" }, businessId),

  addInventoryItem: (businessId: string, itemData: any) =>
    apiRequest("/api/inventory", {
      method: "POST",
      body: JSON.stringify(itemData),
    }, businessId),
};

export default inventoryService;
