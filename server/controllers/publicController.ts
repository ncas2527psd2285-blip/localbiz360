import { Request, Response } from "express";
import { isDbConnected } from "../config/db";
import { BusinessModel } from "../models/Business";
import { CustomerModel } from "../models/Customer";
import { InventoryModel } from "../models/Inventory";
import { OrderModel } from "../models/Order";
import { AppointmentModel } from "../models/Appointment";
import { EmployeeModel } from "../models/Employee";
import { InvoiceModel } from "../models/Invoice";
import { getMemoryBusinesses, getMemoryMockUsers, setMemoryBusinesses, setMemoryMockUsers } from "../services/memoryDb";

// 1. Browse stores
export async function listPublicStores(req: Request, res: Response) {
  try {
    if (isDbConnected()) {
      const list = await BusinessModel.find({}, "id name type phone email address logoUrl verificationStatus websiteSettings subscriptionPlan");
      res.json(list);
    } else {
      const memory = getMemoryBusinesses();
      const list = Object.values(memory).map((b: any) => ({
        id: b.id,
        name: b.name,
        type: b.type,
        phone: b.phone,
        email: b.email,
        address: b.address,
        logoUrl: b.logoUrl,
        verificationStatus: b.verificationStatus || "Verified",
        websiteSettings: b.websiteSettings || {},
        subscriptionPlan: b.subscriptionPlan || "Starter"
      }));
      res.json(list);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

// 2. Get store details with products & categories
export async function getPublicStore(req: Request, res: Response) {
  const storeId = req.params.id;
  try {
    if (isDbConnected()) {
      const business = await BusinessModel.findOne({ id: storeId });
      if (!business) return res.status(404).json({ error: "Store not found" });

      const products = await InventoryModel.find({ businessId: storeId });
      const orders = await OrderModel.find({ businessId: storeId });

      res.json({
        store: business,
        products,
        ordersCount: orders.length
      });
    } else {
      const memory = getMemoryBusinesses();
      const biz = memory[storeId];
      if (!biz) return res.status(404).json({ error: "Store not found" });

      res.json({
        store: biz,
        products: biz.inventory || [],
        ordersCount: (biz.marketplaceOrders || []).length
      });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

// 3. Register Customer for a Store
export async function registerStoreCustomer(req: Request, res: Response) {
  const storeId = req.params.id;
  const { name, email, phone, address, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required" });
  }

  try {
    const custId = "cust_" + Date.now();
    const newCustomer = {
      id: custId,
      businessId: storeId,
      name,
      email,
      phone: phone || "",
      address: address || "",
      loyaltyPoints: 10, // Sign up loyalty points
      visitHistory: ["Registered on Online Store"],
      password,
      wishlist: []
    };

    if (isDbConnected()) {
      const existing = await CustomerModel.findOne({ businessId: storeId, email });
      if (existing) return res.status(400).json({ error: "Customer already registered with this email" });

      const dbCust = await CustomerModel.create(newCustomer);
      res.json({ success: true, customer: dbCust });
    } else {
      const memory = getMemoryBusinesses();
      const biz = memory[storeId];
      if (!biz) return res.status(404).json({ error: "Store not found" });

      biz.customers = biz.customers || [];
      const existing = biz.customers.find((c: any) => c.email === email);
      if (existing) return res.status(400).json({ error: "Customer already registered with this email" });

      biz.customers.push(newCustomer);
      res.json({ success: true, customer: newCustomer });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

// 4. Login Customer
export async function loginStoreCustomer(req: Request, res: Response) {
  const storeId = req.params.id;
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    if (isDbConnected()) {
      const customer = await CustomerModel.findOne({ businessId: storeId, email });
      if (!customer || customer.password !== password) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      res.json({ success: true, customer });
    } else {
      const memory = getMemoryBusinesses();
      const biz = memory[storeId];
      if (!biz) return res.status(404).json({ error: "Store not found" });

      const customer = (biz.customers || []).find((c: any) => c.email === email && c.password === password);
      if (!customer) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      res.json({ success: true, customer });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

// 5. Checkout / Place Store Order (Website Platform)
export async function createStoreOrder(req: Request, res: Response) {
  const storeId = req.params.id;
  const { customerName, customerEmail, customerPhone, items, totalAmount, paymentMethod, shippingAddress, couponCode } = req.body;

  if (!customerName || !items || items.length === 0 || !totalAmount) {
    return res.status(400).json({ error: "Missing required checkout parameters" });
  }

  try {
    const orderNum = "ORD-WEB-" + Math.floor(100000 + Math.random() * 900000);
    const orderId = "wo_" + Date.now();

    // Compile product Names
    const productName = items.map((it: any) => `${it.name} (x${it.quantity})`).join(", ");
    const totalQty = items.reduce((acc: number, it: any) => acc + Number(it.quantity), 0);

    // Create Website Order object
    const newOrder = {
      id: orderId,
      orderNumber: orderNum,
      platform: "Website" as const,
      customerName,
      customerEmail: customerEmail || "",
      customerPhone: customerPhone || "",
      productName,
      quantity: totalQty,
      amount: totalAmount,
      date: new Date().toISOString().split("T")[0],
      status: "Pending" as const,
      paymentDetails: {
        method: paymentMethod || "Cash on Delivery",
        status: (paymentMethod === "Cash on Delivery" ? "Pending" : "Settled") as any,
        transactionId: paymentMethod === "Cash on Delivery" ? undefined : "TXN_WEB_" + Math.random().toString(36).substring(2, 11).toUpperCase(),
        payoutScheduledDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      },
    };

    const notificationText = `🛒 Web Storefront Order: "${productName}" placed by ${customerName} ($${totalAmount.toFixed(2)}) via ${paymentMethod || "COD"}`;
    const notification = {
      id: "not_web_" + Date.now(),
      text: notificationText,
      date: new Date().toISOString().split("T")[0],
      type: "success" as const,
    };

    const auditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toLocaleString(),
      action: `Customer online order ${orderNum} placed successfully ($${totalAmount.toFixed(2)})`,
      user: "Online Customer Hub",
    };

    // Auto Stock Deductions & Low stock trigger check
    if (isDbConnected()) {
      // Create Order
      const dbOrder = await OrderModel.create({ ...newOrder, businessId: storeId });

      // Deduct stock
      for (const item of items) {
        const invItem = await InventoryModel.findOne({ businessId: storeId, name: item.name });
        if (invItem) {
          invItem.quantity = Math.max(0, invItem.quantity - Number(item.quantity));
          await invItem.save();
        }
      }

      // Add notification and audit log
      await BusinessModel.findOneAndUpdate(
        { id: storeId },
        {
          $push: {
            notifications: { $each: [notification], $position: 0 },
            auditLogs: { $each: [auditLog], $position: 0 },
          },
        }
      );

      // Register / update customer's purchase history and loyalty points
      if (customerEmail) {
        const cust = await CustomerModel.findOne({ businessId: storeId, email: customerEmail });
        if (cust) {
          cust.loyaltyPoints = (cust.loyaltyPoints || 0) + Math.floor(totalAmount * 0.1);
          cust.visitHistory = cust.visitHistory || [];
          cust.visitHistory.push(`Purchased "${productName}" via Web Store for $${totalAmount}`);
          await cust.save();
        }
      }

      res.json({ success: true, order: dbOrder });
    } else {
      const memory = getMemoryBusinesses();
      const biz = memory[storeId];
      if (!biz) return res.status(404).json({ error: "Store not found" });

      // Create Order in memory
      biz.marketplaceOrders = biz.marketplaceOrders || [];
      biz.marketplaceOrders.unshift(newOrder);

      // Deduct Stock in memory
      for (const item of items) {
        const invItem = (biz.inventory || []).find((inv: any) => inv.name === item.name);
        if (invItem) {
          invItem.quantity = Math.max(0, invItem.quantity - Number(item.quantity));
          // If low stock trigger low stock alert
          if (invItem.quantity <= invItem.lowStockLevel) {
            biz.notifications.unshift({
              id: "not_low_" + Date.now() + Math.random(),
              text: `🚨 Low stock alert: ${invItem.name} (${invItem.quantity} left)`,
              date: new Date().toISOString().split("T")[0],
              type: "alert"
            });
          }
        }
      }

      // Push logs & notifications
      biz.notifications.unshift(notification);
      biz.auditLogs.unshift(auditLog);

      // Update customer loyalty points
      if (customerEmail) {
        const cust = (biz.customers || []).find((c: any) => c.email === customerEmail);
        if (cust) {
          cust.loyaltyPoints = (cust.loyaltyPoints || 0) + Math.floor(totalAmount * 0.1);
          cust.visitHistory = cust.visitHistory || [];
          cust.visitHistory.push(`Purchased "${productName}" via Web Store for $${totalAmount}`);
        }
      }

      res.json({ success: true, order: newOrder });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

// 6. Post Customer Store Review (Auto-links to Google Business integration reviews for simulation!)
export async function addStoreReview(req: Request, res: Response) {
  const storeId = req.params.id;
  const { author, rating, comment } = req.body;

  if (!author || !rating || !comment) {
    return res.status(400).json({ error: "Author name, rating and comment are required" });
  }

  try {
    const reviewId = "rev_web_" + Date.now();
    const newReview = {
      id: reviewId,
      author,
      rating: Number(rating),
      comment,
      date: new Date().toISOString().split("T")[0],
    };

    const notification = {
      id: "not_rev_" + Date.now(),
      text: `⭐ New Customer Review! ${author} rated you ${rating} stars: "${comment.substring(0, 40)}..."`,
      date: new Date().toISOString().split("T")[0],
      type: "info" as const,
    };

    if (isDbConnected()) {
      const biz = await BusinessModel.findOne({ id: storeId });
      if (!biz) return res.status(404).json({ error: "Store not found" });

      // Link review directly to Google Business Profile connected integration so user can reply to it!
      const gbp = biz.integrations.find((item: any) => item.id === "google_business");
      if (gbp) {
        gbp.connected = true; // Auto-connect to show e-commerce reviews
        gbp.reviews = gbp.reviews || [];
        gbp.reviews.unshift(newReview);
        gbp.reviewsCount = (gbp.reviewsCount || 0) + 1;
        const totalRating = gbp.reviews.reduce((sum, r) => sum + r.rating, 0);
        gbp.rating = Number((totalRating / gbp.reviews.length).toFixed(1));
      }

      biz.notifications.unshift(notification);
      await biz.save();
      res.json({ success: true, review: newReview });
    } else {
      const memory = getMemoryBusinesses();
      const biz = memory[storeId];
      if (!biz) return res.status(404).json({ error: "Store not found" });

      const gbp = biz.integrations.find((item: any) => item.id === "google_business");
      if (gbp) {
        gbp.connected = true;
        gbp.reviews = gbp.reviews || [];
        gbp.reviews.unshift(newReview);
        gbp.reviewsCount = (gbp.reviewsCount || 0) + 1;
        const totalRating = gbp.reviews.reduce((sum, r) => sum + r.rating, 0);
        gbp.rating = Number((totalRating / gbp.reviews.length).toFixed(1));
      }

      biz.notifications.unshift(notification);
      res.json({ success: true, review: newReview });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

// 7. Platform Admin Data Retrieval with Storage & Inactivity Analytics
export async function getPlatformAdminData(req: Request, res: Response) {
  try {
    let businesses: any[] = [];
    let users: any[] = [];

    if (isDbConnected()) {
      businesses = await BusinessModel.find({});
      users = getMemoryMockUsers();
    } else {
      const memory = getMemoryBusinesses();
      businesses = Object.values(memory);
      users = getMemoryMockUsers();
    }

    const nowMs = Date.now();

    // Enrich each business with website storage calculation and inactivity monitoring
    const enrichedBusinesses = businesses.map((b: any) => {
      // Calculate footprint in bytes based on JSON structure
      const rawJsonStr = JSON.stringify(b);
      const sizeBytes = Buffer.byteLength(rawJsonStr, "utf8");

      const inventoryItems = b.inventory || [];
      const ordersList = b.marketplaceOrders || [];
      const customersList = b.customers || [];
      const websiteSet = b.websiteSettings || {};

      const productsKB = Number((Buffer.byteLength(JSON.stringify(inventoryItems), "utf8") / 1024).toFixed(2));
      const ordersKB = Number((Buffer.byteLength(JSON.stringify(ordersList), "utf8") / 1024).toFixed(2));
      const websiteKB = Number((Buffer.byteLength(JSON.stringify(websiteSet), "utf8") / 1024).toFixed(2));
      const totalKB = Number((sizeBytes / 1024).toFixed(2));
      const totalMB = Number((sizeBytes / (1024 * 1024)).toFixed(3));

      // Determine Quota by subscription tier
      const tier = b.subscriptionPlan || "Starter";
      const quotaMB = tier === "Enterprise" ? 500 : tier === "Professional" ? 50 : 15;
      const usagePercent = Number(((totalMB / quotaMB) * 100).toFixed(1));

      // Calculate Last Active Date and Inactivity
      let lastActiveStr = b.updatedAt || b.createdAt;
      if (!lastActiveStr) {
        // Fallbacks for seed data
        if (b.id === "abc-salon") lastActiveStr = new Date(nowMs - 2 * 24 * 3600 * 1000).toISOString();
        else if (b.id === "glow-beauty") lastActiveStr = new Date(nowMs - 45 * 24 * 3600 * 1000).toISOString();
        else if (b.id === "metro-mart") lastActiveStr = new Date(nowMs - 95 * 24 * 3600 * 1000).toISOString();
        else lastActiveStr = new Date(nowMs - 5 * 24 * 3600 * 1000).toISOString();
      }

      if (b.auditLogs && b.auditLogs.length > 0) {
        const latestLog = b.auditLogs[0].timestamp;
        if (latestLog && new Date(latestLog).getTime() > new Date(lastActiveStr).getTime()) {
          lastActiveStr = latestLog;
        }
      }
      if (ordersList.length > 0) {
        const latestOrder = ordersList[0].date;
        if (latestOrder && new Date(latestOrder).getTime() > new Date(lastActiveStr).getTime()) {
          lastActiveStr = latestOrder;
        }
      }

      const lastActiveMs = new Date(lastActiveStr).getTime() || (nowMs - 5 * 24 * 3600 * 1000);
      const diffDays = Math.max(0, Math.floor((nowMs - lastActiveMs) / (1000 * 60 * 60 * 24)));

      let activityStatus: "Active" | "Idle" | "Inactive" | "Dormant" = "Active";
      if (diffDays > 60) activityStatus = "Dormant";
      else if (diffDays > 30) activityStatus = "Inactive";
      else if (diffDays > 14) activityStatus = "Idle";

      return {
        id: b.id,
        name: b.name,
        type: b.type,
        ownerId: b.ownerId,
        gstNumber: b.gstNumber || "Not Provided",
        phone: b.phone || "Not Provided",
        email: b.email || "Not Provided",
        address: b.address || "Not Provided",
        logoUrl: b.logoUrl || "",
        verificationStatus: b.verificationStatus || "Verified",
        subscriptionPlan: b.subscriptionPlan || "Starter",
        // Website Storage Metrics
        storage: {
          totalBytes: sizeBytes,
          totalKB,
          totalMB,
          quotaMB,
          usagePercent,
          breakdown: {
            productsKB,
            ordersKB,
            websiteKB,
            customersLogsKB: Math.max(0, Number((totalKB - productsKB - ordersKB - websiteKB).toFixed(2)))
          }
        },
        // Inactivity Metrics
        activity: {
          lastActiveDate: lastActiveStr,
          daysInactive: diffDays,
          status: activityStatus
        }
      };
    });

    // Process high-level platform metrics
    const totalStoresCount = enrichedBusinesses.length;
    const verifiedStoresCount = enrichedBusinesses.filter(b => b.verificationStatus === "Verified").length;
    const pendingStoresCount = enrichedBusinesses.filter(b => b.verificationStatus === "Pending" || !b.verificationStatus).length;
    const starterPlansCount = enrichedBusinesses.filter(b => b.subscriptionPlan === "Starter" || !b.subscriptionPlan).length;
    const professionalPlansCount = enrichedBusinesses.filter(b => b.subscriptionPlan === "Professional").length;
    const enterprisePlansCount = enrichedBusinesses.filter(b => b.subscriptionPlan === "Enterprise").length;

    // Platform Storage & Inactivity Metrics
    const totalPlatformStorageMB = Number(enrichedBusinesses.reduce((acc, b) => acc + b.storage.totalMB, 0).toFixed(2));
    const avgStoragePerMerchantMB = Number((totalPlatformStorageMB / (totalStoresCount || 1)).toFixed(2));
    const inactiveStoresCount = enrichedBusinesses.filter(b => b.activity.daysInactive >= 30).length;
    const dormantStoresCount = enrichedBusinesses.filter(b => b.activity.status === "Dormant").length;
    const highStorageStoresCount = enrichedBusinesses.filter(b => b.storage.usagePercent > 70 || b.storage.totalMB > 5).length;

    // Sector breakdown
    const sectorBreakdown: Record<string, number> = {};
    enrichedBusinesses.forEach(b => {
      sectorBreakdown[b.type] = (sectorBreakdown[b.type] || 0) + 1;
    });

    res.json({
      metrics: {
        totalStoresCount,
        verifiedStoresCount,
        pendingStoresCount,
        starterPlansCount,
        professionalPlansCount,
        enterprisePlansCount,
        // Storage & Inactivity High-Level Summaries
        totalPlatformStorageMB,
        avgStoragePerMerchantMB,
        inactiveStoresCount,
        dormantStoresCount,
        highStorageStoresCount
      },
      sectorBreakdown,
      businesses: enrichedBusinesses,
      users: users.map(u => ({
        username: u.username,
        name: u.name,
        role: u.role,
        businessId: u.businessId
      }))
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

// 8. Platform Admin Update Business Status
export async function updateBusinessStatus(req: Request, res: Response) {
  const storeId = req.params.id;
  const { verificationStatus, subscriptionPlan } = req.body;

  try {
    if (isDbConnected()) {
      const biz = await BusinessModel.findOne({ id: storeId });
      if (!biz) return res.status(404).json({ error: "Store not found" });

      if (verificationStatus) biz.verificationStatus = verificationStatus;
      if (subscriptionPlan) biz.subscriptionPlan = subscriptionPlan;

      await biz.save();
      res.json({ success: true, business: biz });
    } else {
      const memory = getMemoryBusinesses();
      const biz = memory[storeId];
      if (!biz) return res.status(404).json({ error: "Store not found" });

      if (verificationStatus) biz.verificationStatus = verificationStatus;
      if (subscriptionPlan) biz.subscriptionPlan = subscriptionPlan;

      res.json({ success: true, business: biz });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

// 9. Platform Admin Delete Business & Website
export async function deleteBusiness(req: Request, res: Response) {
  const storeId = req.params.id;

  try {
    if (isDbConnected()) {
      const biz = await BusinessModel.findOne({ id: storeId });
      if (!biz) return res.status(404).json({ error: "Store not found" });

      await BusinessModel.deleteOne({ id: storeId });
      await AppointmentModel.deleteMany({ businessId: storeId });
      await CustomerModel.deleteMany({ businessId: storeId });
      await EmployeeModel.deleteMany({ businessId: storeId });
      await InventoryModel.deleteMany({ businessId: storeId });
      await InvoiceModel.deleteMany({ businessId: storeId });
      await OrderModel.deleteMany({ businessId: storeId });

      res.json({ success: true, message: `Merchant website '${biz.name}' deleted successfully` });
    } else {
      const memory = getMemoryBusinesses();
      const biz = memory[storeId];
      if (!biz) return res.status(404).json({ error: "Store not found" });

      delete memory[storeId];
      setMemoryBusinesses(memory);

      const users = getMemoryMockUsers().filter(u => u.businessId !== storeId);
      setMemoryMockUsers(users);

      res.json({ success: true, message: `Merchant website '${biz.name}' deleted successfully` });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

// 10. Platform Admin Purge Business Website Storage
export async function purgeBusinessStorage(req: Request, res: Response) {
  const storeId = req.params.id;

  try {
    if (isDbConnected()) {
      const biz = await BusinessModel.findOne({ id: storeId });
      if (!biz) return res.status(404).json({ error: "Store not found" });

      biz.auditLogs = (biz.auditLogs || []).slice(0, 3);
      biz.notifications = (biz.notifications || []).slice(0, 3);
      if (biz.websiteSettings) {
        delete biz.websiteSettings.customCss;
        delete biz.websiteSettings.galleryImages;
      }
      await biz.save();
      res.json({ success: true, message: `Storage purged for '${biz.name}'` });
    } else {
      const memory = getMemoryBusinesses();
      const biz = memory[storeId] as any;
      if (!biz) return res.status(404).json({ error: "Store not found" });

      biz.auditLogs = (biz.auditLogs || []).slice(0, 3);
      biz.notifications = (biz.notifications || []).slice(0, 3);
      if (biz.websiteSettings) {
        delete biz.websiteSettings.customCss;
        delete biz.websiteSettings.galleryImages;
      }
      res.json({ success: true, message: `Storage purged for '${biz.name}'` });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
