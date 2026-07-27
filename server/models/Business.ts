import mongoose, { Schema, Document } from "mongoose";

export interface IAuditLog {
  id: string;
  timestamp: string;
  action: string;
  user: string;
}

export interface INotification {
  id: string;
  text: string;
  date: string;
  type: "alert" | "info" | "success";
}

export interface IMarketIntegration {
  id: string;
  platformName: string;
  connected: boolean;
  merchantId?: string;
  apiKey?: string;
  storeName?: string;
  rating?: number;
  reviewsCount?: number;
  reviews?: {
    id: string;
    author: string;
    rating: number;
    comment: string;
    date: string;
    reply?: string;
  }[];
  syncStatus?: "Idle" | "Syncing" | "Success" | "Failed";
  lastSynced?: string;
}

export interface ICrmCampaign {
  id: string;
  name: string;
  channel: "Email" | "SMS" | "WhatsApp";
  targetGroup: string;
  status: "Draft" | "Active" | "Sent";
  sentDate?: string;
  conversionRate?: number;
  message: string;
}

export interface ICrmLead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  source: string;
  status: "New" | "Contacted" | "Qualified" | "Proposal" | "Won" | "Lost";
  notes?: string;
  assignedTo?: string;
  dateCreated: string;
}

export interface ICrmCoupon {
  id: string;
  code: string;
  discountType: "Percentage" | "FixedAmount";
  discountValue: number;
  minOrderValue?: number;
  status: "Active" | "Expired";
  expiryDate: string;
}

export interface IBusiness extends Document {
  id: string; // Tenant unique slug (e.g. "abc-salon")
  name: string;
  type: "Beauty Salon" | "Medical Clinic" | "Grocery Store" | "Custom Retail";
  ownerId: string;
  gstNumber?: string;
  phone?: string;
  email?: string;
  address?: string;
  logoUrl?: string;
  subscriptionPlan?: "Starter" | "Professional" | "Enterprise";
  verificationStatus?: "Pending" | "Verified" | "Rejected";
  websiteSettings?: any;
  notifications: INotification[];
  auditLogs: IAuditLog[];
  integrations: IMarketIntegration[];
  campaigns: ICrmCampaign[];
  leads: ICrmLead[];
  coupons: ICrmCoupon[];
}

const AuditLogSchema = new Schema<IAuditLog>({
  id: { type: String, required: true },
  timestamp: { type: String, required: true },
  action: { type: String, required: true },
  user: { type: String, required: true },
});

const NotificationSchema = new Schema<INotification>({
  id: { type: String, required: true },
  text: { type: String, required: true },
  date: { type: String, required: true },
  type: { type: String, enum: ["alert", "info", "success"], required: true },
});

const MarketIntegrationSchema = new Schema<IMarketIntegration>({
  id: { type: String, required: true },
  platformName: { type: String, required: true },
  connected: { type: Boolean, default: false },
  merchantId: String,
  apiKey: String,
  storeName: String,
  rating: Number,
  reviewsCount: Number,
  reviews: [{
    id: String,
    author: String,
    rating: Number,
    comment: String,
    date: String,
    reply: String,
  }],
  syncStatus: { type: String, enum: ["Idle", "Syncing", "Success", "Failed"], default: "Idle" },
  lastSynced: String,
});

const CrmCampaignSchema = new Schema<ICrmCampaign>({
  id: { type: String, required: true },
  name: { type: String, required: true },
  channel: { type: String, enum: ["Email", "SMS", "WhatsApp"], required: true },
  targetGroup: { type: String, required: true },
  status: { type: String, enum: ["Draft", "Active", "Sent"], default: "Draft" },
  sentDate: String,
  conversionRate: Number,
  message: { type: String, required: true },
});

const CrmLeadSchema = new Schema<ICrmLead>({
  id: { type: String, required: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: String,
  source: { type: String, required: true },
  status: { type: String, enum: ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"], default: "New" },
  notes: String,
  assignedTo: String,
  dateCreated: { type: String, required: true },
});

const CrmCouponSchema = new Schema<ICrmCoupon>({
  id: { type: String, required: true },
  code: { type: String, required: true },
  discountType: { type: String, enum: ["Percentage", "FixedAmount"], required: true },
  discountValue: { type: Number, required: true },
  minOrderValue: Number,
  status: { type: String, enum: ["Active", "Expired"], default: "Active" },
  expiryDate: { type: String, required: true },
});

const BusinessSchema = new Schema<IBusiness>({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { type: String, enum: ["Beauty Salon", "Medical Clinic", "Grocery Store", "Custom Retail"], required: true },
  ownerId: { type: String, required: true },
  gstNumber: String,
  phone: String,
  email: String,
  address: String,
  logoUrl: String,
  subscriptionPlan: { type: String, enum: ["Starter", "Professional", "Enterprise"], default: "Starter" },
  verificationStatus: { type: String, enum: ["Pending", "Verified", "Rejected"], default: "Pending" },
  websiteSettings: { type: Schema.Types.Mixed, default: {} },
  notifications: { type: [NotificationSchema], default: [] },
  auditLogs: { type: [AuditLogSchema], default: [] },
  integrations: { type: [MarketIntegrationSchema], default: [] },
  campaigns: { type: [CrmCampaignSchema], default: [] },
  leads: { type: [CrmLeadSchema], default: [] },
  coupons: { type: [CrmCouponSchema], default: [] },
}, {
  timestamps: true,
});

export const BusinessModel = mongoose.model<IBusiness>("Business", BusinessSchema);
