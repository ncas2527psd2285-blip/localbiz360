import { BusinessModel } from "../../models/Business";
import { CustomerModel } from "../../models/Customer";
import { AppointmentModel } from "../../models/Appointment";
import { ProductModel } from "../../models/Product";
import { InventoryModel } from "../../models/Inventory";
import { InvoiceModel } from "../../models/Invoice";
import { EmployeeModel } from "../../models/Employee";
import { OrderModel } from "../../models/Order";
import { getInitialBusinesses } from "./seedData";
import { isDbConnected } from "../connection";

export async function seedDatabase() {
  try {
    if (!isDbConnected()) {
      console.log("ℹ️ MongoDB is not connected. Skipping Mongoose database seeding (running with active in-memory multi-tenant storage instead).");
      return;
    }

    const businessCount = await BusinessModel.countDocuments();
    if (businessCount > 0) {
      console.log("ℹ️ Database is already seeded.");
      return;
    }

    console.log("🌱 Database is empty. Seeding default multi-tenant datasets...");
    const initialBusinesses = getInitialBusinesses();

    for (const [slug, biz] of Object.entries(initialBusinesses)) {
      await BusinessModel.create({
        id: slug,
        name: biz.name,
        type: biz.type,
        ownerId: biz.ownerId,
        gstNumber: biz.gstNumber,
        phone: biz.phone,
        email: biz.email,
        address: biz.address,
        logoUrl: biz.logoUrl,
        subscriptionPlan: biz.subscriptionPlan,
        verificationStatus: biz.verificationStatus,
        notifications: biz.notifications,
        auditLogs: biz.auditLogs,
        integrations: biz.integrations,
        campaigns: biz.campaigns,
        leads: biz.leads,
        coupons: biz.coupons,
      });

      if (biz.customers && biz.customers.length > 0) {
        await CustomerModel.create(
          biz.customers.map((c) => ({
            id: c.id,
            businessId: slug,
            name: c.name,
            phone: c.phone,
            email: c.email,
            address: c.address,
            loyaltyPoints: c.loyaltyPoints,
            visitHistory: c.visitHistory,
          }))
        );
      }

      if (biz.appointments && biz.appointments.length > 0) {
        await AppointmentModel.create(
          biz.appointments.map((a) => ({
            id: a.id,
            businessId: slug,
            customerName: a.customerName,
            customerPhone: a.customerPhone,
            date: a.date,
            time: a.time,
            service: a.service,
            assignedTo: a.assignedTo,
            status: a.status,
          }))
        );
      }

      if (biz.inventory && biz.inventory.length > 0) {
        const invPayload = biz.inventory.map((i) => ({
          id: i.id,
          businessId: slug,
          name: i.name,
          quantity: i.quantity,
          lowStockLevel: i.lowStockLevel,
          price: i.price,
          supplier: i.supplier,
        }));
        await ProductModel.create(invPayload);
        await InventoryModel.create(invPayload);
      }

      if (biz.invoices && biz.invoices.length > 0) {
        await InvoiceModel.create(
          biz.invoices.map((inv) => ({
            id: inv.id,
            businessId: slug,
            invoiceNumber: inv.invoiceNumber,
            customerName: inv.customerName,
            date: inv.date,
            items: inv.items,
            discount: inv.discount,
            taxRate: inv.taxRate,
            total: inv.total,
            paymentMethod: inv.paymentMethod,
            status: inv.status,
          }))
        );
      }

      if (biz.employees && biz.employees.length > 0) {
        await EmployeeModel.create(
          biz.employees.map((e) => ({
            id: e.id,
            businessId: slug,
            name: e.name,
            role: e.role,
            status: e.status,
            salary: e.salary,
            attendanceRate: e.attendanceRate,
            leaveRequests: e.leaveRequests,
          }))
        );
      }

      if (biz.marketplaceOrders && biz.marketplaceOrders.length > 0) {
        await OrderModel.create(
          biz.marketplaceOrders.map((o) => ({
            id: o.id,
            businessId: slug,
            orderNumber: o.orderNumber,
            platform: o.platform,
            customerName: o.customerName,
            customerEmail: o.customerEmail,
            customerPhone: o.customerPhone,
            productName: o.productName,
            quantity: o.quantity,
            amount: o.amount,
            date: o.date,
            status: o.status,
            paymentDetails: o.paymentDetails,
          }))
        );
      }

      console.log(`✅ Seeded Business: ${biz.name} (${slug})`);
    }

    console.log("🌱 Default multi-tenant database seeding completed successfully.");
  } catch (error: any) {
    console.error("❌ Seeding database failed:", error.message);
  }
}

export default seedDatabase;
