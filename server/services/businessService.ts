import { isDbConnected } from "../config/db";
import { BusinessModel } from "../models/Business";
import { CustomerModel } from "../models/Customer";
import { AppointmentModel } from "../models/Appointment";
import { InventoryModel } from "../models/Inventory";
import { InvoiceModel } from "../models/Invoice";
import { EmployeeModel } from "../models/Employee";
import { OrderModel } from "../models/Order";
import { getMemoryBusinesses } from "./memoryDb";
import { TenantBusiness } from "../utils/seedData";

export async function getBusinessesList() {
  if (isDbConnected()) {
    const list = await BusinessModel.find({}, "id name type");
    return list.map((b) => ({
      id: b.id,
      name: b.name,
      type: b.type,
    }));
  } else {
    const memory = getMemoryBusinesses();
    return Object.values(memory).map((b) => ({
      id: b.id,
      name: b.name,
      type: b.type,
    }));
  }
}

export async function getTenantData(businessId: string): Promise<any> {
  if (isDbConnected()) {
    const business = await BusinessModel.findOne({ id: businessId });
    if (!business) return null;

    const customers = await CustomerModel.find({ businessId });
    const appointments = await AppointmentModel.find({ businessId });
    const inventory = await InventoryModel.find({ businessId });
    const invoices = await InvoiceModel.find({ businessId }).sort({ createdAt: -1 });
    const employees = await EmployeeModel.find({ businessId });
    const marketplaceOrders = await OrderModel.find({ businessId }).sort({ createdAt: -1 });

    return {
      id: business.id,
      name: business.name,
      type: business.type,
      ownerId: business.ownerId,
      gstNumber: business.gstNumber,
      phone: business.phone,
      email: business.email,
      address: business.address,
      logoUrl: business.logoUrl,
      subscriptionPlan: business.subscriptionPlan,
      verificationStatus: business.verificationStatus,
      notifications: business.notifications,
      auditLogs: business.auditLogs,
      integrations: business.integrations,
      campaigns: business.campaigns,
      leads: business.leads,
      coupons: business.coupons,
      customers,
      appointments,
      inventory,
      invoices,
      employees,
      marketplaceOrders,
    };
  } else {
    const memory = getMemoryBusinesses();
    return memory[businessId] || null;
  }
}

export async function createTenantBusiness(newBiz: any) {
  if (isDbConnected()) {
    const createdBiz = await BusinessModel.create({
      id: newBiz.id,
      name: newBiz.name,
      type: newBiz.type,
      ownerId: newBiz.ownerId,
      notifications: newBiz.notifications,
      auditLogs: newBiz.auditLogs,
      integrations: newBiz.integrations,
      campaigns: [],
      leads: [],
      coupons: [],
    });

    if (newBiz.customers) {
      await CustomerModel.create(newBiz.customers.map((c: any) => ({ ...c, businessId: newBiz.id })));
    }
    if (newBiz.employees) {
      await EmployeeModel.create(newBiz.employees.map((e: any) => ({ ...e, businessId: newBiz.id })));
    }
    if (newBiz.inventory) {
      await InventoryModel.create(newBiz.inventory.map((i: any) => ({ ...i, businessId: newBiz.id })));
    }
    return createdBiz;
  } else {
    const memory = getMemoryBusinesses();
    memory[newBiz.id] = newBiz;
    return newBiz;
  }
}

export async function updateBusinessMeta(businessId: string, updateFields: any) {
  if (isDbConnected()) {
    return await BusinessModel.findOneAndUpdate(
      { id: businessId },
      { $set: updateFields },
      { new: true }
    );
  } else {
    const memory = getMemoryBusinesses();
    if (memory[businessId]) {
      memory[businessId] = {
        ...memory[businessId],
        ...updateFields,
      };
    }
    return memory[businessId];
  }
}
