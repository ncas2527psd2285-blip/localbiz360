import { Request, Response } from "express";
import * as customerService from "../services/customerService";

export async function listCustomers(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  try {
    const list = await customerService.getCustomers(businessId);
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createCustomer(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const { name, phone, email, address } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Name is required" });
  }

  try {
    const customer = await customerService.addCustomer(businessId, name, phone, email, address);
    res.json({ success: true, customer });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateCustomerProfile(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const customerId = req.params.id;

  try {
    const updated = await customerService.updateCustomer(businessId, customerId, req.body);
    if (!updated) {
      return res.status(404).json({ error: "Customer not found" });
    }
    res.json({ success: true, customer: updated });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function deleteCustomerProfile(req: Request, res: Response) {
  const businessId = (req as any).businessId;
  const customerId = req.params.id;

  try {
    const success = await customerService.deleteCustomer(businessId, customerId);
    if (!success) {
      return res.status(404).json({ error: "Customer not found" });
    }
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
