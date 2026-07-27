import { Request, Response } from "express";
import { findUserByUsername, registerNewUser } from "../services/userService";
import { createTenantBusiness, getTenantData } from "../services/businessService";

export async function login(req: Request, res: Response) {
  const { username, password } = req.body;
  
  try {
    if (username === "admin" && password === "password") {
      return res.json({
        success: true,
        user: {
          username: "admin",
          role: "Platform Admin",
          name: "SaaS Platform Admin",
          businessId: "admin",
          businessName: "SaaS Multi-Tenant Portal",
          businessType: "Admin",
        },
        token: "mock-jwt-token-for-admin"
      });
    }

    const user = await findUserByUsername(username);

    if (user && user.password === password) {
      const biz = await getTenantData(user.businessId);
      res.json({
        success: true,
        user: {
          username: user.username,
          role: user.role,
          name: user.name,
          businessId: user.businessId,
          businessName: biz ? biz.name : "LocalBiz360 Customer",
          businessType: biz ? biz.type : "Generic",
        },
        token: "mock-jwt-token-for-" + user.username,
      });
    } else {
      res.status(401).json({ success: false, message: "Invalid username or password" });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function registerBusiness(req: Request, res: Response) {
  const { businessName, businessType, ownerName, username, password } = req.body;

  if (!businessName || !businessType || !ownerName || !username || !password) {
    return res.status(400).json({ success: false, message: "Please fill all fields" });
  }

  try {
    const existingUser = await findUserByUsername(username);
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Username already exists" });
    }

    const newBizId = businessName.toLowerCase().replace(/\s+/g, "-");
    const existingBiz = await getTenantData(newBizId);
    if (existingBiz) {
      return res.status(400).json({ success: false, message: "A business with that name already exists" });
    }

    const initialTemplate = {
      id: newBizId,
      name: businessName,
      type: businessType,
      ownerId: "owner-" + Date.now(),
      customers: [
        {
          id: "c_template_1",
          name: "Sample Client",
          phone: "123-456-7890",
          email: "client@example.com",
          address: "Main Street",
          loyaltyPoints: 10,
          visitHistory: ["Initial Consultation"],
        },
      ],
      appointments: [],
      inventory: [
        {
          id: "i_template_1",
          name: "Standard Supply A",
          quantity: 50,
          lowStockLevel: 10,
          price: 10,
          supplier: "GlobalSupplies",
        },
      ],
      invoices: [],
      employees: [
        {
          id: "e_owner",
          name: ownerName,
          role: "Owner",
          status: "Present",
          salary: 5000,
          attendanceRate: 100,
          leaveRequests: [],
        },
      ],
      notifications: [
        {
          id: "n_welcome",
          text: `Welcome to LocalBiz360! Your workspace is ready.`,
          date: new Date().toISOString().split("T")[0],
          type: "success",
        },
      ],
      auditLogs: [
        {
          id: "l_init",
          timestamp: new Date().toLocaleTimeString() + " " + new Date().toLocaleDateString(),
          action: "Business Workspace created",
          user: ownerName,
        },
      ],
      integrations: [
        { id: "google_business", platformName: "Google Business Profile", connected: false, syncStatus: "Idle" },
        { id: "amazon", platformName: "Amazon India Seller", connected: false, syncStatus: "Idle" },
        { id: "flipkart", platformName: "Flipkart Seller Hub", connected: false, syncStatus: "Idle" },
        { id: "meesho", platformName: "Meesho Supplier Panel", connected: false, syncStatus: "Idle" },
      ],
      marketplaceOrders: [],
    };

    await createTenantBusiness(initialTemplate);

    await registerNewUser({
      username,
      password,
      role: "Owner",
      businessId: newBizId,
      name: ownerName,
    });

    res.json({
      success: true,
      businessId: newBizId,
      message: "Business registered successfully",
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
}
