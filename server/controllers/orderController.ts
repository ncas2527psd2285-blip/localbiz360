import { Request, Response } from "express";
import * as orderService from "../services/orderService";

export async function listMarketplaceOrders(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  try {
    const list = await orderService.getMarketplaceOrders(businessId);
    res.json(list || []);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function simulateMarketplaceOrder(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { platform } = req.body;

  if (!platform || !["Amazon", "Flipkart", "Meesho"].includes(platform)) {
    return res.status(400).json({ error: "Invalid platform value" });
  }

  try {
    const order = await orderService.simulateMarketplaceOrder(businessId, platform);
    res.json({ success: true, order });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}

export async function simulateManual(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { platform, productName, quantity, amount, customerName } = req.body;

  if (!productName || !quantity || !customerName) {
    return res.status(400).json({ error: "Missing required order parameters" });
  }

  try {
    const order = await orderService.simulateManualOrder(
      businessId,
      platform,
      productName,
      Number(quantity),
      Number(amount),
      customerName
    );
    res.json({ success: true, order });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}

export async function updateMarketplaceOrderStatus(req: Request, res: Response) {

  const businessId = (req as any).businessId;
  const orderId = req.params.id;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: "Status is required" });
  }

  try {
    const order = await orderService.updateOrderStatus(businessId, orderId, status);
    res.json({ success: true, order });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
}
