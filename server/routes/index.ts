import { Router } from "express";
import authRoutes from "./authRoutes";
import businessRoutes from "./businessRoutes";
import customerRoutes from "./customerRoutes";
import appointmentRoutes from "./appointmentRoutes";
import inventoryRoutes from "./inventoryRoutes";
import invoiceRoutes from "./invoiceRoutes";
import employeeRoutes from "./employeeRoutes";
import crmRoutes from "./crmRoutes";
import orderRoutes from "./orderRoutes";
import aiRoutes from "./aiRoutes";
import publicRoutes from "./publicRoutes";

const router = Router();

// Mount public storefronts & Admin dashboard routes
router.use("/", publicRoutes);

// Mount Auth endpoints at /auth -> (/api/auth/login, /api/auth/register-business)
router.use("/auth", authRoutes);

// Mount Customers CRUD at /customers -> (/api/customers)
router.use("/customers", customerRoutes);

// Mount Appointments CRUD at /appointments -> (/api/appointments)
router.use("/appointments", appointmentRoutes);

// Mount Inventory CRUD at /inventory -> (/api/inventory)
router.use("/inventory", inventoryRoutes);

// Mount Employees CRUD at /employees -> (/api/employees)
router.use("/employees", employeeRoutes);

// Mount CRM campaigns, leads, coupons at /crm -> (/api/crm)
router.use("/crm", crmRoutes);

// Mount AI (Gemini) routes at /gemini -> (/api/gemini/chatbot, /api/gemini/forecast)
router.use("/gemini", aiRoutes);

// Mount absolute and shared paths directly at /
router.use("/", businessRoutes);
router.use("/", invoiceRoutes);
router.use("/", orderRoutes);

export default router;
