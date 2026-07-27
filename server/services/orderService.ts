import { isDbConnected } from "../config/db";
import { OrderModel } from "../models/Order";
import { InventoryModel } from "../models/Inventory";
import { ProductModel } from "../models/Product";
import { BusinessModel } from "../models/Business";
import { getMemoryBusinesses } from "./memoryDb";
import { updateLowStockAlerts } from "./inventoryService";

export async function updateOrderStatus(businessId: string, orderId: string, status: string) {
  let order: any;

  if (isDbConnected()) {
    order = await OrderModel.findOne({ id: orderId, businessId });
    if (!order) throw new Error("Order not found");

    const oldStatus = order.status;
    order.status = status;
    await order.save();

    // Inventory adjustments based on cancellation
    if (status === "Cancelled") {
      const stockItem = await InventoryModel.findOne({ name: order.productName, businessId });
      if (stockItem) {
        stockItem.quantity += order.quantity;
        await stockItem.save();
        await ProductModel.findOneAndUpdate({ id: stockItem.id }, { $set: { quantity: stockItem.quantity } }).catch(() => {});
      }
    } else if (oldStatus === "Cancelled" && status !== "Cancelled") {
      const stockItem = await InventoryModel.findOne({ name: order.productName, businessId });
      if (stockItem) {
        stockItem.quantity = Math.max(0, stockItem.quantity - order.quantity);
        await stockItem.save();
        await ProductModel.findOneAndUpdate({ id: stockItem.id }, { $set: { quantity: stockItem.quantity } }).catch(() => {});
      }
    }
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (!biz) throw new Error("Tenant not found");

    order = biz.marketplaceOrders.find((o) => o.id === orderId);
    if (!order) throw new Error("Order not found");

    const oldStatus = order.status;
    order.status = status as any;

    if (status === "Cancelled") {
      const stockItem = biz.inventory.find((i) => i.name === order.productName);
      if (stockItem) {
        stockItem.quantity += order.quantity;
      }
    } else if (oldStatus === "Cancelled" && status !== "Cancelled") {
      const stockItem = biz.inventory.find((i) => i.name === order.productName);
      if (stockItem) {
        stockItem.quantity = Math.max(0, stockItem.quantity - order.quantity);
      }
    }
  }

  const notification = {
    id: "not_ords_" + Date.now(),
    text: `📦 Order ${order.orderNumber} (${order.platform}) moved to "${status}"`,
    date: new Date().toISOString().split("T")[0],
    type: "info" as const,
  };

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Order status changed: ${order.orderNumber} is now "${status}"`,
    user: "Orders Fulfiller Desk",
  };

  if (isDbConnected()) {
    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      {
        $push: {
          notifications: { $each: [notification], $position: 0 },
          auditLogs: { $each: [auditLog], $position: 0 },
        },
      }
    );
    await updateLowStockAlerts(businessId);
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.notifications.unshift(notification);
      biz.auditLogs.unshift(auditLog);
      updateLowStockAlerts(businessId);
    }
  }

  return order;
}

export async function simulateManualOrder(
  businessId: string,
  platform: string,
  productName: string,
  quantity: number,
  amount: number,
  customerName: string
) {
  // Deduct stock
  if (isDbConnected()) {
    const stockItem = await InventoryModel.findOne({ name: productName, businessId });
    if (stockItem) {
      stockItem.quantity = Math.max(0, stockItem.quantity - Number(quantity));
      await stockItem.save();
      await ProductModel.findOneAndUpdate({ id: stockItem.id }, { $set: { quantity: stockItem.quantity } }).catch(() => {});
    }
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      const stockItem = biz.inventory.find((i) => i.name === productName);
      if (stockItem) {
        stockItem.quantity = Math.max(0, stockItem.quantity - Number(quantity));
      }
    }
  }

  const orderNo = (platform === "Website" ? "WEB-" : "POS-") + Math.floor(100000 + Math.random() * 900000);
  const newOrder = {
    id: "ord_m_" + Date.now(),
    orderNumber: orderNo,
    platform: (platform || "Website") as any,
    customerName,
    productName,
    quantity: Number(quantity),
    amount: Number(amount),
    date: new Date().toISOString().split("T")[0],
    status: "Pending" as const,
    paymentDetails: {
      method: "Prepaid (UPI)" as const,
      status: "Settled" as const,
      transactionId: "TXN_M_SIM_" + Date.now(),
    },
  };

  const notification = {
    id: "not_ordsm_" + Date.now(),
    text: `📦 New Simulated ${platform} Order: ${orderNo} for ${customerName} of "${productName}".`,
    date: new Date().toISOString().split("T")[0],
    type: "success" as const,
  };

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Simulated order ${orderNo} created via ${platform}`,
    user: "Simulator Desk",
  };

  if (isDbConnected()) {
    const dbOrder = await OrderModel.create({ ...newOrder, businessId });
    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      {
        $push: {
          notifications: { $each: [notification], $position: 0 },
          auditLogs: { $each: [auditLog], $position: 0 },
        },
      }
    );
    await updateLowStockAlerts(businessId);
    return dbOrder;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.marketplaceOrders.unshift(newOrder);
      biz.notifications.unshift(notification);
      biz.auditLogs.unshift(auditLog);
      updateLowStockAlerts(businessId);
    }
    return newOrder;
  }
}

export async function simulateMarketplaceOrder(businessId: string, platform: string) {
  // Check if channel is connected
  let isConnected = false;
  if (isDbConnected()) {
    const business = await BusinessModel.findOne({ id: businessId });
    if (business) {
      const channelId = platform.toLowerCase() === "amazon" ? "amazon" : (platform.toLowerCase() === "flipkart" ? "flipkart" : "meesho");
      const channel = business.integrations.find((c) => c.id === channelId);
      isConnected = !!(channel && channel.connected);
    }
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      const channelId = platform.toLowerCase() === "amazon" ? "amazon" : (platform.toLowerCase() === "flipkart" ? "flipkart" : "meesho");
      const channel = biz.integrations.find((c) => c.id === channelId);
      isConnected = !!(channel && channel.connected);
    }
  }

  if (!isConnected) {
    throw new Error(`Please connect your ${platform} storefront before simulating orders.`);
  }

  const buyers = [
    "Rahul Dravid", "Priyal Patel", "Aditya Sen", "Meera Nair", "Suresh Kumar",
    "Vikram Malhotra", "Riya Sen", "Amit Trivedi", "Neha Kakkar", "Devika Roy"
  ];
  const buyerName = buyers[Math.floor(Math.random() * buyers.length)];
  const email = buyerName.toLowerCase().replace(/\s+/g, "") + "@gmail.com";

  let itemBought = "Standard Retail Item";
  let itemPrice = 24.99;
  let itemId = "i_fallback";

  if (isDbConnected()) {
    const randomInv = await InventoryModel.findOne({ businessId });
    if (randomInv) {
      itemBought = randomInv.name;
      itemPrice = randomInv.price;
      itemId = randomInv.id;
      randomInv.quantity = Math.max(0, randomInv.quantity - 1);
      await randomInv.save();
      await ProductModel.findOneAndUpdate({ id: randomInv.id }, { $set: { quantity: randomInv.quantity } }).catch(() => {});
    }
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz && biz.inventory.length > 0) {
      const randomInv = biz.inventory[Math.floor(Math.random() * biz.inventory.length)];
      itemBought = randomInv.name;
      itemPrice = randomInv.price;
      itemId = randomInv.id;
      randomInv.quantity = Math.max(0, randomInv.quantity - 1);
    }
  }

  const orderId = "m_ord_" + Date.now();
  const orderNo = platform.substring(0, 2).toUpperCase() + "-" + Math.floor(10000 + Math.random() * 90000) + "-" + Math.floor(1000 + Math.random() * 9000);

  const paymentMethods = ["Prepaid (UPI)", "Prepaid (Card)", "Prepaid (Net Banking)", "Cash on Delivery"];
  const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
  const isCod = paymentMethod === "Cash on Delivery";

  const newOrder = {
    id: orderId,
    orderNumber: orderNo,
    platform: platform as any,
    customerName: buyerName,
    customerEmail: email,
    customerPhone: "555-0" + Math.floor(100 + Math.random() * 900),
    productName: itemBought,
    quantity: 1,
    amount: itemPrice,
    date: new Date().toISOString().split("T")[0],
    status: "Pending" as const,
    paymentDetails: {
      method: paymentMethod as any,
      status: (isCod ? "Pending" : "Settled") as any,
      transactionId: isCod ? undefined : "TXN_" + platform.toUpperCase() + "_" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      payoutScheduledDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    },
  };

  const notification = {
    id: "not_ord_" + Date.now(),
    text: `📦 New Order on ${platform}: "${itemBought}" ordered by ${buyerName} ($${itemPrice.toFixed(2)}) - Payment: ${isCod ? "COD (Pending)" : "Prepaid (Settled)"}`,
    date: new Date().toISOString().split("T")[0],
    type: "success" as const,
  };

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Incoming order ${orderNo} from ${platform} by ${buyerName} ($${itemPrice.toFixed(2)})`,
    user: "Marketplace Integration Engine",
  };

  if (isDbConnected()) {
    const dbOrder = await OrderModel.create({ ...newOrder, businessId });
    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      {
        $push: {
          notifications: { $each: [notification], $position: 0 },
          auditLogs: { $each: [auditLog], $position: 0 },
        },
      }
    );
    await updateLowStockAlerts(businessId);
    return dbOrder;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.marketplaceOrders.unshift(newOrder);
      biz.notifications.unshift(notification);
      biz.auditLogs.unshift(auditLog);
      updateLowStockAlerts(businessId);
    }
    return newOrder;
  }
}

export async function getMarketplaceOrders(businessId: string) {
  if (isDbConnected()) {
    return OrderModel.find({ businessId }).sort({ date: -1 });
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    return biz ? biz.marketplaceOrders || [] : [];
  }
}

