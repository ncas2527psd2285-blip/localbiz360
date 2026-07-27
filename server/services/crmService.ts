import { isDbConnected } from "../config/db";
import { BusinessModel } from "../models/Business";
import { getMemoryBusinesses } from "./memoryDb";

export async function addLead(
  businessId: string,
  name: string,
  phone: string,
  email: string,
  source: string,
  notes: string
) {
  const newLead = {
    id: "lead_" + Date.now(),
    name,
    phone,
    email,
    source: source || "Google Map",
    status: "New" as const,
    notes,
    dateCreated: new Date().toISOString().split("T")[0],
  };

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Sales Lead logged: ${name} (${phone}) via ${source}`,
    user: "CRM Lead Desk",
  };

  if (isDbConnected()) {
    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      {
        $push: {
          leads: { $each: [newLead], $position: 0 },
          auditLogs: { $each: [auditLog], $position: 0 },
        },
      }
    );
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.leads = biz.leads || [];
      biz.leads.unshift(newLead);
      biz.auditLogs.unshift(auditLog);
    }
  }

  return newLead;
}

export async function updateLeadStatus(businessId: string, leadId: string, status: string) {
  let updatedLead: any;

  if (isDbConnected()) {
    const biz = await BusinessModel.findOne({ id: businessId });
    if (!biz) throw new Error("Business not found");

    const lead = biz.leads.find((l) => l.id === leadId);
    if (!lead) throw new Error("Lead not found");

    const oldStatus = lead.status;
    lead.status = status as any;
    await biz.save();
    updatedLead = lead;
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (!biz) throw new Error("Business not found");
    biz.leads = biz.leads || [];
    const lead = biz.leads.find((l) => l.id === leadId);
    if (!lead) throw new Error("Lead not found");

    const oldStatus = lead.status;
    lead.status = status as any;
    updatedLead = lead;
  }

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Lead status updated: ${updatedLead.name} to "${status}"`,
    user: "CRM Lead Desk",
  };

  if (isDbConnected()) {
    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      { $push: { auditLogs: { $each: [auditLog], $position: 0 } } }
    );
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.auditLogs.unshift(auditLog);
    }
  }

  return updatedLead;
}

export async function addCampaign(
  businessId: string,
  name: string,
  channel: "Email" | "SMS" | "WhatsApp",
  targetGroup: string,
  message: string
) {
  const newCampaign = {
    id: "camp_" + Date.now(),
    name,
    channel,
    targetGroup: targetGroup || "All Customers",
    status: "Sent" as const,
    sentDate: new Date().toISOString().split("T")[0],
    conversionRate: Math.floor(Math.random() * 25) + 5,
    message,
  };

  const notification = {
    id: "not_camp_" + Date.now(),
    text: `📢 Campaign "${name}" broadcasted via ${channel} to ${targetGroup}.`,
    date: new Date().toISOString().split("T")[0],
    type: "info" as const,
  };

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Marketing campaign launched: "${name}" via ${channel}`,
    user: "CRM Campaign Outlets",
  };

  if (isDbConnected()) {
    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      {
        $push: {
          campaigns: { $each: [newCampaign], $position: 0 },
          notifications: { $each: [notification], $position: 0 },
          auditLogs: { $each: [auditLog], $position: 0 },
        },
      }
    );
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.campaigns = biz.campaigns || [];
      biz.campaigns.unshift(newCampaign);
      biz.notifications.unshift(notification);
      biz.auditLogs.unshift(auditLog);
    }
  }

  return newCampaign;
}

export async function addCoupon(
  businessId: string,
  code: string,
  discountType: "Percentage" | "FixedAmount",
  discountValue: number,
  minOrderValue?: number,
  expiryDate?: string
) {
  const newCoupon = {
    id: "coup_" + Date.now(),
    code: code.toUpperCase(),
    discountType: discountType || "Percentage",
    discountValue: Number(discountValue),
    minOrderValue: minOrderValue ? Number(minOrderValue) : undefined,
    status: "Active" as const,
    expiryDate: expiryDate || "2026-12-31",
  };

  const auditLog = {
    id: "log_" + Date.now(),
    timestamp: new Date().toLocaleString(),
    action: `Discount Coupon Code activated: ${code} (${discountValue}${discountType === "Percentage" ? "%" : "$"} off)`,
    user: "CRM Promotion Desk",
  };

  if (isDbConnected()) {
    await BusinessModel.findOneAndUpdate(
      { id: businessId },
      {
        $push: {
          coupons: { $each: [newCoupon], $position: 0 },
          auditLogs: { $each: [auditLog], $position: 0 },
        },
      }
    );
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      biz.coupons = biz.coupons || [];
      biz.coupons.unshift(newCoupon);
      biz.auditLogs.unshift(auditLog);
    }
  }

  return newCoupon;
}

export async function getLeads(businessId: string) {
  if (isDbConnected()) {
    const biz = await BusinessModel.findOne({ id: businessId });
    return biz ? biz.leads || [] : [];
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    return biz ? biz.leads || [] : [];
  }
}

export async function getCampaigns(businessId: string) {
  if (isDbConnected()) {
    const biz = await BusinessModel.findOne({ id: businessId });
    return biz ? biz.campaigns || [] : [];
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    return biz ? biz.campaigns || [] : [];
  }
}

export async function getCoupons(businessId: string) {
  if (isDbConnected()) {
    const biz = await BusinessModel.findOne({ id: businessId });
    return biz ? biz.coupons || [] : [];
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    return biz ? biz.coupons || [] : [];
  }
}

