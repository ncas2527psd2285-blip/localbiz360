import { Request } from "express";
import { TenantBusiness } from "../database/seeders/seedData";

export interface TenantRequest extends Request {
  tenant?: TenantBusiness;
  businessId?: string;
}

export * from "../database/seeders/seedData";
