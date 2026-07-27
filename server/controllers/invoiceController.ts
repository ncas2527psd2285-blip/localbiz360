import { Request, Response } from "express";
import * as invoiceService from "../services/invoiceService";

export async function listInvoices(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  try {
    const list = await invoiceService.getInvoices(businessId);
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createInvoice(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { customerName, items, discount, taxRate, paymentMethod } = req.body;

  if (!customerName || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Customer Name and list of items are required" });
  }

  try {
    const invoice = await invoiceService.addInvoice(
      businessId,
      customerName,
      items,
      discount,
      taxRate,
      paymentMethod
    );
    res.json({ success: true, invoice });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function checkoutPOS(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { customerId, items, discount, taxRate, paymentMethod } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: "Cannot checkout empty cart" });
  }

  try {
    const invoice = await invoiceService.checkoutPOS(
      businessId,
      customerId,
      items,
      discount,
      taxRate,
      paymentMethod
    );
    res.json({ success: true, invoice });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}

export async function returnInvoice(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { invoiceNumber } = req.params;

  try {
    const result = await invoiceService.returnInvoice(businessId, invoiceNumber);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}
