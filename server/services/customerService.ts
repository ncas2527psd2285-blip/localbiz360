import { isDbConnected } from "../config/db";
import { CustomerModel } from "../models/Customer";
import { BusinessModel } from "../models/Business";
import { getMemoryBusinesses } from "./memoryDb";

export async function getCustomers(businessId: string) {
  if (isDbConnected()) {
    return await CustomerModel.find({ businessId });
  } else {
    const memory = getMemoryBusinesses();
    return memory[businessId]?.customers || [];
  }
}

export async function addCustomer(businessId: string, name: string, phone: string, email: string, address: string) {
  const customerId = "c_" + Date.now();
  const newCustomer = {
    id: customerId,
    name,
    phone: phone || "",
    email: email || "",
    address: address || "",
    loyaltyPoints: 0,
    visitHistory: [],
  };

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Added customer ${name}`,
    user: "Staff",
  };

  if (isDbConnected()) {
    const dbCustomer = await CustomerModel.create({
      ...newCustomer,
      businessId,
    });
    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      { $push: { auditLogs: { $each: [auditLog], $position: 0 } } }
    );
    return dbCustomer;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.customers.push(newCustomer);
      biz.auditLogs.unshift(auditLog);
    }
    return newCustomer;
  }
}

export async function updateCustomer(businessId: string, customerId: string, updateFields: any) {
  if (isDbConnected()) {
    // Exclude Mongo ID fields
    delete updateFields._id;
    delete updateFields.__v;

    return await CustomerModel.findOneAndUpdate(
      { id: customerId, businessId },
      { $set: updateFields },
      { new: true }
    );
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      const idx = biz.customers.findIndex((c) => c.id === customerId);
      if (idx !== -1) {
        biz.customers[idx] = {
          ...biz.customers[idx],
          ...updateFields,
        };
        return biz.customers[idx];
      }
    }
    return null;
  }
}

export async function deleteCustomer(businessId: string, customerId: string) {
  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Deleted customer ID: ${customerId}`,
    user: "Staff",
  };

  if (isDbConnected()) {
    const deleted = await CustomerModel.findOneAndDelete({ id: customerId, businessId });
    if (deleted) {
      await BusinessModel.findOneAndUpdate(
        { id: businessId },
        { $push: { auditLogs: { $each: [auditLog], $position: 0 } } }
      );
    }
    return !!deleted;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      const idx = biz.customers.findIndex((c) => c.id === customerId);
      if (idx !== -1) {
        biz.customers.splice(idx, 1);
        biz.auditLogs.unshift(auditLog);
        return true;
      }
    }
    return false;
  }
}
