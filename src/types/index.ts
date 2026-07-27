export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  loyaltyPoints: number;
  visitHistory: string[];
  password?: string;
  wishlist?: string[];
}

export interface Appointment {
  id: string;
  customerName: string;
  customerPhone: string;
  date: string;
  time: string;
  service: string;
  assignedTo: string;
  status: "Pending" | "Completed" | "Cancelled";
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  lowStockLevel: number;
  price: number;
  supplier: string;
  description?: string;
  images?: string[];
  category?: string;
  brand?: string;
  tags?: string[];
  sku?: string;
  barcode?: string;
  discountPrice?: number;
  gstPercent?: number;
  colors?: string[];
  sizes?: string[];
  weight?: string;
  dimensions?: string;
  deliveryCharges?: number;
  seoTitle?: string;
  seoDescription?: string;
  featured?: boolean;
  trending?: boolean;
  status?: "Active" | "Hidden";
}

export interface InvoiceItem {
  name: string;
  price: number;
  quantity: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  date: string;
  items: InvoiceItem[];
  discount: number;
  taxRate: number;
  total: number;
  paymentMethod: "Cash" | "Card" | "Bank Transfer" | "UPI";
  status: "Paid" | "Unpaid";
}

export interface LeaveRequest {
  id: string;
  duration: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
}

export interface Employee {
  id: string;
  name: string;
  role: "Owner" | "Manager" | "Employee" | "Receptionist";
  status: "Present" | "Absent" | "On Leave";
  salary: number;
  attendanceRate: number;
  leaveRequests: LeaveRequest[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  user: string;
}

export interface Notification {
  id: string;
  text: string;
  date: string;
  type: "alert" | "info" | "success";
}

export interface MarketIntegration {
  id: string;
  platformName: string;
  connected: boolean;
  merchantId?: string;
  apiKey?: string;
  storeName?: string;
  rating?: number;
  reviewsCount?: number;
  reviews?: { id: string; author: string; rating: number; comment: string; date: string; reply?: string }[];
  syncStatus?: "Idle" | "Syncing" | "Success" | "Failed";
  lastSynced?: string;
}

export interface MarketplaceOrder {
  id: string;
  orderNumber: string;
  platform: "Flipkart" | "Amazon" | "Meesho" | "Google Business" | "Other";
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  productName: string;
  quantity: number;
  amount: number;
  date: string;
  status: "Pending" | "Shipped" | "Delivered" | "Cancelled";
  paymentDetails: {
    method: "Prepaid (UPI)" | "Prepaid (Card)" | "Prepaid (Net Banking)" | "Cash on Delivery";
    status: "Settled" | "Escrow" | "Pending" | "Refunded";
    transactionId?: string;
    payoutScheduledDate?: string;
  };
}

export interface TenantBusiness {
  id: string;
  name: string;
  type: "Beauty Salon" | "Medical Clinic" | "Grocery Store" | "Custom Retail";
  ownerId: string;
  customers: Customer[];
  appointments: Appointment[];
  inventory: InventoryItem[];
  invoices: Invoice[];
  employees: Employee[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  integrations: MarketIntegration[];
  marketplaceOrders: MarketplaceOrder[];
  gstNumber?: string;
  phone?: string;
  email?: string;
  address?: string;
  logoUrl?: string;
  subscriptionPlan?: "Starter" | "Professional" | "Enterprise";
  verificationStatus?: "Pending" | "Verified" | "Rejected";
  websiteSettings?: any;
  campaigns?: CrmCampaign[];
  leads?: CrmLead[];
  coupons?: CrmCoupon[];
}

export interface CrmCampaign {
  id: string;
  name: string;
  channel: "Email" | "SMS" | "WhatsApp";
  targetGroup: string;
  status: "Draft" | "Active" | "Sent";
  sentDate?: string;
  conversionRate?: number;
  message: string;
}

export interface CrmLead {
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

export interface CrmCoupon {
  id: string;
  code: string;
  discountType: "Percentage" | "FixedAmount";
  discountValue: number;
  minOrderValue?: number;
  status: "Active" | "Expired";
  expiryDate: string;
}

export interface AuthUser {
  username: string;
  role: "Owner" | "Manager" | "Employee" | "Receptionist";
  name: string;
  businessId: string;
  businessName: string;
  businessType: string;
}

export interface BusinessSummary {
  id: string;
  name: string;
  type: string;
}
