import { Request, Response } from "express";
import * as inventoryService from "../services/inventoryService";

export async function listInventory(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  try {
    const list = await inventoryService.getInventory(businessId);
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createInventoryItem(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { name, quantity, lowStockLevel, price, supplier } = req.body;

  if (!name || quantity === undefined || price === undefined) {
    return res.status(400).json({ error: "Name, Quantity, and Price are required" });
  }

  try {
    const item = await inventoryService.addInventoryItem(
      businessId,
      name,
      quantity,
      lowStockLevel,
      price,
      supplier
    );
    res.json({ success: true, item });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateInventoryItemDetails(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const itemId = req.params.id;

  try {
    const updated = await inventoryService.updateInventoryItem(businessId, itemId, req.body);
    if (!updated) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json({ success: true, item: updated });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function deleteInventoryItemDetails(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const itemId = req.params.id;

  try {
    const success = await inventoryService.deleteInventoryItem(businessId, itemId);
    if (!success) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
