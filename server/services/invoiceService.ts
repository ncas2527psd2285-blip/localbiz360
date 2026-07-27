import { isDbConnected } from "../config/db";
import { InvoiceModel } from "../models/Invoice";
import { CustomerModel } from "../models/Customer";
import { InventoryModel } from "../models/Inventory";
import { ProductModel } from "../models/Product";
import { BusinessModel } from "../models/Business";
import { getMemoryBusinesses } from "./memoryDb";
import { updateLowStockAlerts } from "./inventoryService";

export async function getInvoices(businessId: string) {
  if (isDbConnected()) {
    return await InvoiceModel.find({ businessId }).sort({ createdAt: -1 });
  } else {
    const memory = getMemoryBusinesses();
    return memory[businessId]?.invoices || [];
  }
}

export async function addInvoice(
  businessId: string,
  customerName: string,
  items: any[],
  discount: number,
  taxRate: number,
  paymentMethod: string
) {
  let subtotal = 0;

  // Deduct quantity from inventory
  for (const item of items) {
    subtotal += Number(item.price) * Number(item.quantity);

    if (isDbConnected()) {
      const invProduct = await InventoryModel.findOne({
        businessId,
        name: { $regex: new RegExp("^" + item.name + "$", "i") },
      });
      if (invProduct) {
        invProduct.quantity = Math.max(0, invProduct.quantity - item.quantity);
        await invProduct.save();
        await ProductModel.findOneAndUpdate({ id: invProduct.id }, { $set: { quantity: invProduct.quantity } }).catch(() => {});
      }
    } else {
      const memory = getMemoryBusinesses();
      const biz = memory[businessId];
      if (biz) {
        const invProduct = biz.inventory.find((i) => i.name.toLowerCase() === item.name.toLowerCase());
        if (invProduct) {
          invProduct.quantity = Math.max(0, invProduct.quantity - item.quantity);
        }
      }
    }
  }

  const discVal = Number(discount || 0);
  const taxedSubtotal = subtotal - discVal;
  const taxVal = taxedSubtotal * Number(taxRate || 0.08);
  const total = Math.round((taxedSubtotal + taxVal) * 100) / 100;

  const invoiceNo = "INV-2026-" + String(Date.now()).substring(7);
  const newInvoice = {
    id: "inv_" + Date.now(),
    invoiceNumber: invoiceNo,
    customerName,
    date: new Date().toISOString().split("T")[0],
    items: items.map((i) => ({ name: i.name, price: Number(i.price), quantity: Number(i.quantity) })),
    discount: discVal,
    taxRate: Number(taxRate || 0.08),
    total,
    paymentMethod: (paymentMethod || "Card") as any,
    status: "Paid" as const,
  };

  // Award loyalty points & history
  if (isDbConnected()) {
    const clientObj = await CustomerModel.findOne({
      businessId,
      name: { $regex: new RegExp("^" + customerName + "$", "i") },
    });
    if (clientObj) {
      clientObj.loyaltyPoints += Math.floor(total * 0.1);
      clientObj.visitHistory.push(...items.map((it) => it.name));
      await clientObj.save();
    }
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      const clientObj = biz.customers.find((c) => c.name.toLowerCase() === customerName.toLowerCase());
      if (clientObj) {
        clientObj.loyaltyPoints += Math.floor(total * 0.1);
        clientObj.visitHistory.push(...items.map((it) => it.name));
      }
    }
  }

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Created invoice ${invoiceNo} (Total: $${total})`,
    user: "Staff",
  };

  if (isDbConnected()) {
    const dbInvoice = await InvoiceModel.create({ ...newInvoice, businessId });
    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      { $push: { auditLogs: { $each: [auditLog], $position: 0 } } }
    );
    await updateLowStockAlerts(businessId);
    return dbInvoice;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.invoices.unshift(newInvoice);
      biz.auditLogs.unshift(auditLog);
      updateLowStockAlerts(businessId);
    }
    return newInvoice;
  }
}

export async function checkoutPOS(
  businessId: string,
  customerId: string,
  items: any[],
  discount: number,
  taxRate: number,
  paymentMethod: string
) {
  // 1. Validate physical stock
  for (const requestedItem of items) {
    if (isDbConnected()) {
      const stockItem = await InventoryModel.findOne({ id: requestedItem.id, businessId });
      if (!stockItem) {
        throw new Error(`Product SKU "${requestedItem.name}" not found`);
      }
      if (stockItem.quantity < requestedItem.quantity) {
        throw new Error(`Insufficient stock for "${requestedItem.name}". Only ${stockItem.quantity} left.`);
      }
    } else {
      const memory = getMemoryBusinesses();
      const biz = memory[businessId];
      if (biz) {
        const stockItem = biz.inventory.find((i) => i.id === requestedItem.id);
        if (!stockItem) {
          throw new Error(`Product SKU "${requestedItem.name}" not found`);
        }
        if (stockItem.quantity < requestedItem.quantity) {
          throw new Error(`Insufficient stock for "${requestedItem.name}". Only ${stockItem.quantity} left.`);
        }
      }
    }
  }

  // 2. Deduct inventory & gather item total
  let subtotal = 0;
  for (const requestedItem of items) {
    subtotal += requestedItem.price * requestedItem.quantity;

    if (isDbConnected()) {
      const stockItem = await InventoryModel.findOne({ id: requestedItem.id, businessId });
      if (stockItem) {
        stockItem.quantity -= requestedItem.quantity;
        await stockItem.save();
        await ProductModel.findOneAndUpdate({ id: stockItem.id }, { $set: { quantity: stockItem.quantity } }).catch(() => {});
      }
    } else {
      const memory = getMemoryBusinesses();
      const biz = memory[businessId];
      if (biz) {
        const stockItem = biz.inventory.find((i) => i.id === requestedItem.id);
        if (stockItem) {
          stockItem.quantity -= requestedItem.quantity;
        }
      }
    }
  }

  // 3. Math calculation
  const discountVal = discount ? Number(discount) : 0;
  const taxableTotal = Math.max(0, subtotal - discountVal);
  const gstRateDecimal = taxRate ? Number(taxRate) / 100 : 0.18;
  const finalTotal = taxableTotal * (1 + gstRateDecimal);

  // 4. Update customer loyalty
  let customerName = "Guest Customer";
  if (customerId) {
    if (isDbConnected()) {
      const customer = await CustomerModel.findOne({ id: customerId, businessId });
      if (customer) {
        customerName = customer.name;
        const pointsEarned = Math.floor(finalTotal / 10);
        customer.loyaltyPoints = (customer.loyaltyPoints || 0) + pointsEarned;
        customer.visitHistory.push(`POS Invoice Checkout $${finalTotal.toFixed(2)}`);
        await customer.save();
      }
    } else {
      const memory = getMemoryBusinesses();
      const biz = memory[businessId];
      if (biz) {
        const customer = biz.customers.find((c) => c.id === customerId);
        if (customer) {
          customerName = customer.name;
          const pointsEarned = Math.floor(finalTotal / 10);
          customer.loyaltyPoints = (customer.loyaltyPoints || 0) + pointsEarned;
          customer.visitHistory.push(`POS Invoice Checkout $${finalTotal.toFixed(2)}`);
        }
      }
    }
  }

  // 5. Create POS Invoice
  const invoiceNo = "INV-" + Math.floor(100000 + Math.random() * 900000);
  const newInvoice = {
    id: "inv_" + Date.now(),
    invoiceNumber: invoiceNo,
    customerName,
    date: new Date().toISOString().split("T")[0],
    items: items.map((i: any) => ({
      name: i.name,
      price: Number(i.price),
      quantity: Number(i.quantity),
    })),
    discount: discountVal,
    taxRate: taxRate || 18,
    total: Number(finalTotal.toFixed(2)),
    paymentMethod: (paymentMethod || "Cash") as any,
    status: "Paid" as const,
  };

  const notification = {
    id: "not_pos_" + Date.now(),
    text: `🧾 POS Invoice ${invoiceNo} issued for ${customerName} ($${finalTotal.toFixed(2)} via ${paymentMethod}).`,
    date: new Date().toISOString().split("T")[0],
    type: "success" as const,
  };

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `POS Invoice issued: ${invoiceNo} totaling $${finalTotal.toFixed(2)}`,
    user: "POS Counter Clerk",
  };

  if (isDbConnected()) {
    const dbInv = await InvoiceModel.create({ ...newInvoice, businessId });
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
    return dbInv;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.invoices.unshift(newInvoice);
      biz.notifications.unshift(notification);
      biz.auditLogs.unshift(auditLog);
      updateLowStockAlerts(businessId);
    }
    return newInvoice;
  }
}

export async function returnInvoice(businessId: string, invoiceNumber: string) {
  let invoice: any;

  if (isDbConnected()) {
    invoice = await InvoiceModel.findOne({ invoiceNumber, businessId });
    if (!invoice) throw new Error(`Invoice code "${invoiceNumber}" not found`);
    if (invoice.status === "Unpaid") {
      throw new Error("Invoice has already been returned or cancelled.");
    }

    // Replenish physical stock
    for (const returnedItem of invoice.items) {
      const stockItem = await InventoryModel.findOne({ name: returnedItem.name, businessId });
      if (stockItem) {
        stockItem.quantity += returnedItem.quantity;
        await stockItem.save();
        await ProductModel.findOneAndUpdate({ id: stockItem.id }, { $set: { quantity: stockItem.quantity } }).catch(() => {});
      }
    }

    invoice.status = "Unpaid";
    await invoice.save();
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (!biz) throw new Error("Tenant not found");

    invoice = biz.invoices.find((inv) => inv.invoiceNumber === invoiceNumber);
    if (!invoice) throw new Error(`Invoice code "${invoiceNumber}" not found`);
    if (invoice.status === "Unpaid") {
      throw new Error("Invoice has already been returned or cancelled.");
    }

    // Replenish stock
    invoice.items.forEach((returnedItem: any) => {
      const stockItem = biz.inventory.find((invProduct) => invProduct.name === returnedItem.name);
      if (stockItem) {
        stockItem.quantity += returnedItem.quantity;
      }
    });

    invoice.status = "Unpaid";
  }

  const notification = {
    id: "not_ret_" + Date.now(),
    text: `🔄 Sales return logged for invoice ${invoiceNumber}. Stock replenished.`,
    date: new Date().toISOString().split("T")[0],
    type: "alert" as const,
  };

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Sales Return processed: ${invoiceNumber}. Stocks restored.`,
    user: "Returns Counter Desk",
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

  return { success: true, message: `Invoice "${invoiceNumber}" returned. Inventory stock replenished.` };
}
