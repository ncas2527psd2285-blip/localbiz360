import { Request, Response } from "express";
import { getBusinessesList, getTenantData, updateBusinessMeta } from "../services/businessService";

export async function listBusinesses(req: Request, res: Response) {
  try {
    const list = await getBusinessesList();
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getDashboard(req: Request, res: Response) {
  try {
    const businessId = (req as any).businessId;
    const dashboardData = await getTenantData(businessId);
    if (!dashboardData) {
      return res.status(404).json({ error: "Business not found" });
    }
    res.json(dashboardData);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function connectIntegration(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const integrationId = req.params.id;
  const { storeName, merchantId, apiKey } = req.body;

  try {
    const tenant = await getTenantData(businessId);
    if (!tenant) return res.status(404).json({ error: "Business not found" });

    tenant.integrations = tenant.integrations || [];
    const integration = tenant.integrations.find((item: any) => item.id === integrationId);
    if (!integration) {
      return res.status(404).json({ error: "Integration channel not found" });
    }

    integration.connected = true;
    integration.storeName = storeName || `${tenant.name} on ${integration.platformName}`;
    integration.merchantId = merchantId || "MID-" + Math.floor(100000 + Math.random() * 900000);
    integration.apiKey = apiKey || "pk_live_" + Math.random().toString(36).substring(2, 12);
    integration.syncStatus = "Success";
    integration.lastSynced = new Date().toLocaleString();

    if (integrationId === "google_business" && (!integration.reviews || integration.reviews.length === 0)) {
      integration.rating = 4.8;
      integration.reviewsCount = 3;
      integration.reviews = [
        { id: "rev_new_1", author: "Aarav Sharma", rating: 5, comment: "Amazing experience! The service was prompt and professional.", date: new Date().toISOString().split("T")[0] },
        { id: "rev_new_2", author: "Ananya Iyer", rating: 4, comment: "High quality products, clean packaging. Highly recommend.", date: new Date().toISOString().split("T")[0] },
        { id: "rev_new_3", author: "Kabir Mehta", rating: 5, comment: "I ordered from them online, delivered super fast and intact.", date: new Date().toISOString().split("T")[0] }
      ];
    }

    const auditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toLocaleString(),
      action: `Linked ${integration.platformName} storefront successfully`,
      user: "Owner",
    };

    tenant.auditLogs = tenant.auditLogs || [];
    tenant.auditLogs.unshift(auditLog);

    await updateBusinessMeta(businessId, {
      integrations: tenant.integrations,
      auditLogs: tenant.auditLogs,
    });

    res.json({ success: true, integration });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function disconnectIntegration(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const integrationId = req.params.id;

  try {
    const tenant = await getTenantData(businessId);
    if (!tenant) return res.status(404).json({ error: "Business not found" });

    tenant.integrations = tenant.integrations || [];
    const integration = tenant.integrations.find((item: any) => item.id === integrationId);
    if (!integration) {
      return res.status(404).json({ error: "Integration channel not found" });
    }

    integration.connected = false;
    integration.merchantId = undefined;
    integration.apiKey = undefined;
    integration.syncStatus = "Idle";
    integration.lastSynced = undefined;

    const auditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toLocaleString(),
      action: `Disconnected ${integration.platformName} storefront`,
      user: "Owner",
    };

    tenant.auditLogs = tenant.auditLogs || [];
    tenant.auditLogs.unshift(auditLog);

    await updateBusinessMeta(businessId, {
      integrations: tenant.integrations,
      auditLogs: tenant.auditLogs,
    });

    res.json({ success: true, integration });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function replyReview(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { reviewId, replyText } = req.body;

  try {
    const tenant = await getTenantData(businessId);
    if (!tenant) return res.status(404).json({ error: "Business not found" });

    tenant.integrations = tenant.integrations || [];
    const gbp = tenant.integrations.find((item: any) => item.id === "google_business");
    if (!gbp || !gbp.reviews) {
      return res.status(404).json({ error: "Google Business Profile not connected or reviews missing" });
    }

    const review = gbp.reviews.find((r: any) => r.id === reviewId);
    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    review.reply = replyText;

    const auditLog = {
      id: "log_" + Date.now(),
      timestamp: new Date().toLocaleString(),
      action: `Replied to Google review by ${review.author}`,
      user: "Owner",
    };

    tenant.auditLogs = tenant.auditLogs || [];
    tenant.auditLogs.unshift(auditLog);

    await updateBusinessMeta(businessId, {
      integrations: tenant.integrations,
      auditLogs: tenant.auditLogs,
    });

    res.json({ success: true, review });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateSettings(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const updateFields = req.body;

  try {
    const updated = await updateBusinessMeta(businessId, updateFields);
    res.json({ success: true, business: updated });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

