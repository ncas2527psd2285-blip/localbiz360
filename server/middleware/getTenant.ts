import { Request, Response, NextFunction } from "express";
import { isDbConnected } from "../config/db";
import { BusinessModel } from "../models/Business";
import { getMemoryBusinesses } from "../services/memoryDb";

export async function getTenant(req: Request, res: Response, next: NextFunction) {
  const businessId = req.headers["x-business-id"] as string;

  if (!businessId) {
    return res.status(400).json({ error: "Missing x-business-id header" });
  }

  let businessExists = false;

  if (isDbConnected()) {
    const biz = await BusinessModel.findOne({ id: businessId });
    if (biz) {
      businessExists = true;
      (req as any).tenant = biz.toObject();
    }
  } else {
    const memory = getMemoryBusinesses();
    const biz = memory[businessId];
    if (biz) {
      businessExists = true;
      (req as any).tenant = biz;
    }
  }

  if (!businessExists) {
    return res.status(404).json({ error: "Business context not found" });
  }

  (req as any).businessId = businessId;
  next();
}
