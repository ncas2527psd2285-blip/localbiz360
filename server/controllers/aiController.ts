import { Request, Response } from "express";
import * as aiService from "../services/aiService";
import { getTenantData } from "../services/businessService";

export async function askAI(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    const tenant = await getTenantData(businessId);
    if (!tenant) return res.status(404).json({ error: "Business not found" });

    const reply = await aiService.askChatbot(message, tenant);
    res.json({ reply });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getForecast(req: Request, res: Response) {
  const businessId = (req as any).businessId;

  try {
    const tenant = await getTenantData(businessId);
    if (!tenant) return res.status(404).json({ error: "Business not found" });

    const forecast = await aiService.generateSalesForecast(tenant);
    res.json(forecast);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
