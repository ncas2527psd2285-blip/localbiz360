import { Request, Response } from "express";
import * as crmService from "../services/crmService";

export async function listLeads(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  try {
    const list = await crmService.getLeads(businessId);
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createLead(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { name, phone, email, source, notes } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ error: "Name and Phone are required parameters" });
  }

  try {
    const lead = await crmService.addLead(businessId, name, phone, email, source, notes);
    res.json({ success: true, lead });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateLeadStatus(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: "Status is required" });
  }

  try {
    const lead = await crmService.updateLeadStatus(businessId, id, status);
    res.json({ success: true, lead });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
}

export async function listCampaigns(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  try {
    const list = await crmService.getCampaigns(businessId);
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createCampaign(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { name, channel, targetGroup, message } = req.body;

  if (!name || !channel || !message) {
    return res.status(400).json({ error: "Name, channel, and message are required" });
  }

  try {
    const campaign = await crmService.addCampaign(businessId, name, channel, targetGroup, message);
    res.json({ success: true, campaign });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function listCoupons(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  try {
    const list = await crmService.getCoupons(businessId);
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createCoupon(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { code, discountType, discountValue, minOrderValue, expiryDate } = req.body;

  if (!code || !discountValue) {
    return res.status(400).json({ error: "Code and discount value are required" });
  }

  try {
    const coupon = await crmService.addCoupon(
      businessId,
      code,
      discountType,
      discountValue,
      minOrderValue,
      expiryDate
    );
    res.json({ success: true, coupon });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
