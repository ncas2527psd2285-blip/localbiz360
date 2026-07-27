import { isDbConnected } from "../config/db";
import { InventoryModel } from "../models/Inventory";
import { ProductModel } from "../models/Product";
import { BusinessModel } from "../models/Business";
import { getMemoryBusinesses } from "./memoryDb";

export async function getInventory(businessId: string) {
  if (isDbConnected()) {
    return await InventoryModel.find({ businessId });
  } else {
    const memory = getMemoryBusinesses();
    return memory[businessId]?.inventory || [];
  }
}

export async function updateLowStockAlerts(businessId: string) {
  if (isDbConnected()) {
    const business = await BusinessModel.findOne({ id: businessId });
    if (!business) return;

    // Filter out old low stock notifications
    const cleanNotifications = business.notifications.filter(
      (n: any) => !n.text.startsWith("Low stock alert:")
    );

    const items = await InventoryModel.find({ businessId });
    const alerts: any[] = [];

    items.forEach((item) => {
      if (item.quantity <= item.lowStockLevel) {
        alerts.push({
          id: "alert-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
          text: `Low stock alert: ${item.name} (${item.quantity} left)`,
          date: new Date().toISOString().split("T")[0],
          type: "alert",
        });
      }
    });

    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      { $set: { notifications: [...alerts, ...cleanNotifications] } }
    );
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (!biz) return;

    biz.notifications = biz.notifications.filter((n) => !n.text.startsWith("Low stock alert:"));
    biz.inventory.forEach((item) => {
      if (item.quantity <= item.lowStockLevel) {
        biz.notifications.push({
          id: "alert-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
          text: `Low stock alert: ${item.name} (${item.quantity} left)`,
          date: new Date().toISOString().split("T")[0],
          type: "alert",
        });
      }
    });
  }
}

export async function addInventoryItem(
  businessId: string,
  name: string,
  quantity: number,
  lowStockLevel: number,
  price: number,
  supplier: string
) {
  const itemId = "i_" + Date.now();
  const newItem = {
    id: itemId,
    name,
    quantity: Number(quantity),
    lowStockLevel: Number(lowStockLevel || 5),
    price: Number(price),
    supplier: supplier || "Direct Wholesaler",
  };

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Added product ${name} (Stock: ${quantity})`,
    user: "Staff",
  };

  if (isDbConnected()) {
    // Save to both ProductModel and InventoryModel to keep both Mongoose models intact
    const dbItem = await InventoryModel.create({ ...newItem, businessId });
    await ProductModel.create({ ...newItem, businessId }).catch(() => {});

    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      { $push: { auditLogs: { $each: [auditLog], $position: 0 } } }
    );

    await updateLowStockAlerts(businessId);
    return dbItem;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.inventory.push(newItem);
      biz.auditLogs.unshift(auditLog);
      updateLowStockAlerts(businessId);
    }
    return newItem;
  }
}

export async function updateInventoryItem(businessId: string, itemId: string, updateFields: any) {
  if (isDbConnected()) {
    // Delete Mongo field internals
    delete updateFields._id;
    delete updateFields.__v;

    const updated = await InventoryModel.findOneAndUpdate(
      { id: itemId, businessId },
      { $set: updateFields },
      { new: true }
    );
    await ProductModel.findOneAndUpdate({ id: itemId, businessId }, { $set: updateFields }).catch(() => {});
    await updateLowStockAlerts(businessId);
    return updated;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      const idx = biz.inventory.findIndex((i) => i.id === itemId);
      if (idx !== -1) {
        biz.inventory[idx] = {
          ...biz.inventory[idx],
          ...updateFields,
        };
        updateLowStockAlerts(businessId);
        return biz.inventory[idx];
      }
    }
    return null;
  }
}

export async function deleteInventoryItem(businessId: string, itemId: string) {
  if (isDbConnected()) {
    const item = await InventoryModel.findOne({ id: itemId, businessId });
    if (!item) return false;

    const auditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toLocaleString(),
      action: `Deleted product ${item.name} from inventory`,
      user: "Staff",
    };

    const deleted = await InventoryModel.findOneAndDelete({ id: itemId, businessId });
    await ProductModel.findOneAndDelete({ id: itemId, businessId }).catch(() => {});

    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      { $push: { auditLogs: { $each: [auditLog], $position: 0 } } }
    );

    await updateLowStockAlerts(businessId);
    return !!deleted;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      const idx = biz.inventory.findIndex((i) => i.id === itemId);
      if (idx !== -1) {
        const name = biz.inventory[idx].name;
        biz.inventory.splice(idx, 1);
        biz.auditLogs.unshift({
          id: "log_" + Date.now(),
          timestamp: new Date().toLocaleString(),
          action: `Deleted product ${name} from inventory`,
          user: "Staff",
        });
        updateLowStockAlerts(businessId);
        return true;
      }
    }
    return false;
  }
}
