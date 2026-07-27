export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  loyaltyPoints: number;
  visitHistory: string[];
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

export interface Employee {
  id: string;
  name: string;
  role: "Owner" | "Manager" | "Employee" | "Receptionist";
  status: "Present" | "Absent" | "On Leave";
  salary: number;
  attendanceRate: number;
  leaveRequests: { id: string; duration: string; reason: string; status: "Pending" | "Approved" | "Rejected" }[];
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
  platform: "Flipkart" | "Amazon" | "Meesho" | "Google Business" | "Other" | "Website";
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
  notifications: { id: string; text: string; date: string; type: "alert" | "info" | "success" }[];
  auditLogs: { id: string; timestamp: string; action: string; user: string }[];
  integrations: MarketIntegration[];
  marketplaceOrders: MarketplaceOrder[];
  gstNumber?: string;
  phone?: string;
  email?: string;
  address?: string;
  logoUrl?: string;
  subscriptionPlan?: "Starter" | "Professional" | "Enterprise";
  verificationStatus?: "Pending" | "Verified" | "Rejected";
  campaigns?: CrmCampaign[];
  leads?: CrmLead[];
  coupons?: CrmCoupon[];
}

export interface MockUser {
  username: string;
  password: string;
  role: "Owner" | "Manager" | "Employee" | "Receptionist";
  businessId: string;
  name: string;
}

export const getInitialBusinesses = (): Record<string, TenantBusiness> => ({
  "abc-salon": {
    id: "abc-salon",
    name: "ABC Salon",
    type: "Beauty Salon",
    ownerId: "owner-1",
    customers: [
      { id: "c1", name: "Jane Doe", phone: "555-0101", email: "jane@example.com", address: "123 Maple St", loyaltyPoints: 120, visitHistory: ["Haircut & Styling", "Manicure"] },
      { id: "c2", name: "Alice Smith", phone: "555-0102", email: "alice@example.com", address: "456 Oak Ave", loyaltyPoints: 50, visitHistory: ["Facial Treatment"] },
      { id: "c3", name: "Bob Johnson", phone: "555-0103", email: "bob@example.com", address: "789 Pine Rd", loyaltyPoints: 15, visitHistory: ["Beard Trim"] },
    ],
    appointments: [
      { id: "a1", customerName: "Jane Doe", customerPhone: "555-0101", date: "2026-07-13", time: "10:00 AM", service: "Haircut & Styling", assignedTo: "John (Stylist)", status: "Completed" },
      { id: "a2", customerName: "Alice Smith", customerPhone: "555-0102", date: "2026-07-14", time: "02:00 PM", service: "Facial Treatment", assignedTo: "Clara (Esthetician)", status: "Pending" },
    ],
    inventory: [
      { id: "i1", name: "Argan Oil Shampoo", quantity: 45, lowStockLevel: 10, price: 25, supplier: "LuxeBeauty Corp" },
      { id: "i2", name: "Professional Hair Conditioner", quantity: 8, lowStockLevel: 10, price: 30, supplier: "LuxeBeauty Corp" },
      { id: "i3", name: "Styling Gel", quantity: 3, lowStockLevel: 5, price: 15, supplier: "CosmoDistributors" },
    ],
    invoices: [
      { id: "inv1", invoiceNumber: "INV-2026-001", customerName: "Jane Doe", date: "2026-07-13", items: [{ name: "Haircut & Styling", price: 50, quantity: 1 }, { name: "Argan Oil Shampoo", price: 25, quantity: 1 }], discount: 5, taxRate: 0.08, total: 70.6, paymentMethod: "Card", status: "Paid" },
    ],
    employees: [
      { id: "e1", name: "John", role: "Employee", status: "Present", salary: 3200, attendanceRate: 94, leaveRequests: [] },
      { id: "e2", name: "Clara", role: "Manager", status: "Present", salary: 4500, attendanceRate: 98, leaveRequests: [] },
      { id: "e3", name: "Sarah", role: "Receptionist", status: "Present", salary: 2800, attendanceRate: 92, leaveRequests: [{ id: "l1", duration: "2 days", reason: "Family event", status: "Pending" }] },
    ],
    notifications: [
      { id: "n1", text: "Low stock alert: Professional Hair Conditioner (8 left)", date: "2026-07-13", type: "alert" },
      { id: "n2", text: "Low stock alert: Styling Gel (3 left)", date: "2026-07-13", type: "alert" },
      { id: "n3", text: "Appointment booked: Alice Smith for July 14", date: "2026-07-13", type: "success" },
    ],
    auditLogs: [
      { id: "l1", timestamp: "2026-07-13 09:15 AM", action: "Completed Haircut & Styling for Jane Doe", user: "John" },
      { id: "l2", timestamp: "2026-07-13 10:30 AM", action: "Generated Invoice INV-2026-001", user: "Sarah" },
    ],
    integrations: [
      {
        id: "google_business",
        platformName: "Google Business Profile",
        connected: true,
        merchantId: "g-98721345",
        storeName: "ABC Salon - Downtown",
        rating: 4.8,
        reviewsCount: 3,
        reviews: [
          { id: "rev_1", author: "Sarah Connor", rating: 5, comment: "Absolutely loved the Haircut & Styling service! John was fantastic.", date: "2026-07-10" },
          { id: "rev_2", author: "John Connor", rating: 4, comment: "Great Beard Trim, very clean shop. Recommended.", date: "2026-07-11" },
          { id: "rev_3", author: "T-800", rating: 5, comment: "Excellent customer service. I will be back.", date: "2026-07-12" }
        ],
        syncStatus: "Success",
        lastSynced: "2026-07-13 09:00 AM"
      },
      { id: "amazon", platformName: "Amazon India Seller", connected: false, syncStatus: "Idle" },
      { id: "flipkart", platformName: "Flipkart Seller Hub", connected: false, syncStatus: "Idle" },
      { id: "meesho", platformName: "Meesho Supplier Panel", connected: false, syncStatus: "Idle" }
    ],
    marketplaceOrders: [],
    gstNumber: "GSTIN29ABCDE1234F1Z5",
    phone: "+1 (555) 123-4567",
    email: "contact@abcsalon.com",
    address: "742 Evergreen Terrace, Downtown Plaza",
    subscriptionPlan: "Professional",
    verificationStatus: "Verified",
    campaigns: [
      { id: "camp_1", name: "Summer Solstice Special 15%", channel: "SMS", targetGroup: "All Customers", status: "Sent", sentDate: "2026-06-21", conversionRate: 18.5, message: "Hey {name}! Get a flat 15% discount on luxurious hair massage sessions this summer solstice at ABC Salon! Book now: upi.link/abcsalon" }
    ],
    leads: [
      { id: "lead_1", name: "Gavin Belson", phone: "555-4321", email: "gavin@hooli.xyz", source: "Website Contact Form", status: "New", notes: "Requested price quote for regular executive grooming packages.", dateCreated: "2026-07-12" },
      { id: "lead_2", name: "Monica Hall", phone: "555-8899", email: "monica@raviga.com", source: "Google Map", status: "Contacted", notes: "Inquired about bridal haircut packages.", dateCreated: "2026-07-11" }
    ],
    coupons: [
      { id: "coup_1", code: "WELCOME10", discountType: "Percentage", discountValue: 10, minOrderValue: 20, status: "Active", expiryDate: "2026-12-31" },
      { id: "coup_2", code: "FRESHDEAL", discountType: "FixedAmount", discountValue: 5, status: "Active", expiryDate: "2026-09-30" }
    ]
  },
  "xyz-clinic": {
    id: "xyz-clinic",
    name: "XYZ Clinic",
    type: "Medical Clinic",
    ownerId: "owner-2",
    customers: [
      { id: "c4", name: "Robert Brown", phone: "555-0201", email: "robert@example.com", address: "321 Cedar Blvd", loyaltyPoints: 0, visitHistory: ["General Consultation"] },
      { id: "c5", name: "Emily Davis", phone: "555-0202", email: "emily@example.com", address: "654 Elm Ct", loyaltyPoints: 0, visitHistory: ["Dental Checkup"] },
    ],
    appointments: [
      { id: "a3", customerName: "Robert Brown", customerPhone: "555-0201", date: "2026-07-13", time: "09:00 AM", service: "General Consultation", assignedTo: "Dr. Adams", status: "Completed" },
      { id: "a4", customerName: "Emily Davis", customerPhone: "555-0202", date: "2026-07-20", time: "11:00 AM", service: "Dental Checkup", assignedTo: "Dr. Evans", status: "Pending" },
    ],
    inventory: [
      { id: "i4", name: "Sterile Syringes (Box)", quantity: 50, lowStockLevel: 15, price: 12, supplier: "MedSupply Co" },
      { id: "i5", name: "Ibuprofen 400mg (Tabs)", quantity: 12, lowStockLevel: 25, price: 8, supplier: "PharmaPlus" },
      { id: "i6", name: "Medical Face Masks", quantity: 200, lowStockLevel: 50, price: 15, supplier: "MedSupply Co" },
    ],
    invoices: [
      { id: "inv2", invoiceNumber: "INV-2026-002", customerName: "Robert Brown", date: "2026-07-13", items: [{ name: "General Consultation", price: 100, quantity: 1 }, { name: "Ibuprofen 400mg (Tabs)", price: 8, quantity: 1 }], discount: 10, taxRate: 0.0, total: 98, paymentMethod: "Cash", status: "Paid" },
    ],
    employees: [
      { id: "e4", name: "Dr. Adams", role: "Employee", status: "Present", salary: 9500, attendanceRate: 99, leaveRequests: [] },
      { id: "e5", name: "Dr. Evans", role: "Employee", status: "Present", salary: 9000, attendanceRate: 96, leaveRequests: [] },
    ],
    notifications: [
      { id: "n4", text: "Low stock alert: Ibuprofen 400mg (Tabs) (12 left)", date: "2026-07-13", type: "alert" },
    ],
    auditLogs: [
      { id: "l3", timestamp: "2026-07-13 09:30 AM", action: "Completed General Consultation for Robert Brown", user: "Dr. Adams" },
    ],
    integrations: [
      {
        id: "google_business",
        platformName: "Google Business Profile",
        connected: true,
        merchantId: "g-45129853",
        storeName: "XYZ Family Medical Clinic",
        rating: 4.6,
        reviewsCount: 2,
        reviews: [
          { id: "rev_4", author: "Tony Stark", rating: 5, comment: "Super fast dental checkup. Excellent staff.", date: "2026-07-09" },
          { id: "rev_5", author: "Bruce Banner", rating: 4, comment: "Calm environment. Helpful general consultation.", date: "2026-07-10" }
        ],
        syncStatus: "Success",
        lastSynced: "2026-07-13 08:30 AM"
      },
      { id: "amazon", platformName: "Amazon India Seller", connected: false, syncStatus: "Idle" },
      { id: "flipkart", platformName: "Flipkart Seller Hub", connected: false, syncStatus: "Idle" },
      { id: "meesho", platformName: "Meesho Supplier Panel", connected: false, syncStatus: "Idle" }
    ],
    marketplaceOrders: []
  },
  "fresh-grocery": {
    id: "fresh-grocery",
    name: "Fresh Grocery",
    type: "Grocery Store",
    ownerId: "owner-3",
    customers: [
      { id: "c6", name: "Marcus Aurelius", phone: "555-0301", email: "marcus@example.com", address: "Colosseum Way 1", loyaltyPoints: 340, visitHistory: ["Weekly Groceries"] },
      { id: "c7", name: "Seneca", phone: "555-0302", email: "seneca@example.com", address: "Stoic Garden 4", loyaltyPoints: 210, visitHistory: ["Fresh Fruit & Vegetables"] },
    ],
    appointments: [
      { id: "a5", customerName: "Marcus Aurelius", customerPhone: "555-0301", date: "2026-07-13", time: "04:00 PM", service: "Curbside Pickup Delivery", assignedTo: "Sam (Clerk)", status: "Pending" },
    ],
    inventory: [
      { id: "i7", name: "Organic Apples (kg)", quantity: 120, lowStockLevel: 30, price: 4.5, supplier: "GreenFields Farm" },
      { id: "i8", name: "Fresh Whole Milk (1L)", quantity: 4, lowStockLevel: 15, price: 2.2, supplier: "DairyGold" },
      { id: "i9", name: "Whole Wheat Bread", quantity: 6, lowStockLevel: 10, price: 3.0, supplier: "DailyBake" },
    ],
    invoices: [
      { id: "inv3", invoiceNumber: "INV-2026-003", customerName: "Marcus Aurelius", date: "2026-07-13", items: [{ name: "Organic Apples (kg)", price: 4.5, quantity: 5 }, { name: "Whole Wheat Bread", price: 3.0, quantity: 2 }], discount: 0, taxRate: 0.05, total: 29.93, paymentMethod: "UPI", status: "Paid" },
    ],
    employees: [
      { id: "e6", name: "Sam", role: "Employee", status: "Present", salary: 2500, attendanceRate: 91, leaveRequests: [] },
      { id: "e7", name: "Martha", role: "Manager", status: "Present", salary: 3800, attendanceRate: 95, leaveRequests: [] },
    ],
    notifications: [
      { id: "n5", text: "Low stock alert: Fresh Whole Milk (1L) (4 left)", date: "2026-07-13", type: "alert" },
      { id: "n6", text: "Low stock alert: Whole Wheat Bread (6 left)", date: "2026-07-13", type: "alert" },
    ],
    auditLogs: [
      { id: "l4", timestamp: "2026-07-13 11:00 AM", action: "Restocked Organic Apples (kg) from GreenFields Farm", user: "Martha" },
    ],
    integrations: [
      {
        id: "google_business",
        platformName: "Google Business Profile",
        connected: true,
        merchantId: "g-33290481",
        storeName: "Fresh Grocery & Superstore",
        rating: 4.9,
        reviewsCount: 3,
        reviews: [
          { id: "rev_6", author: "Peter Parker", rating: 5, comment: "The organic apples are always fresh! Love this grocery store.", date: "2026-07-11" },
          { id: "rev_7", author: "Mary Jane", rating: 5, comment: "Extremely helpful clerks and always fully stocked.", date: "2026-07-12" },
          { id: "rev_8", author: "Harry Osborn", rating: 4, comment: "High quality products, curbside pickup was smooth.", date: "2026-07-12" }
        ],
        syncStatus: "Success",
        lastSynced: "2026-07-13 10:00 AM"
      },
      { id: "amazon", platformName: "Amazon India Seller", connected: true, merchantId: "az-fresh-9923", storeName: "Fresh Grocery Merchant", syncStatus: "Success", lastSynced: "2026-07-13 10:15 AM" },
      { id: "flipkart", platformName: "Flipkart Seller Hub", connected: true, merchantId: "fk-fresh-3420", storeName: "Fresh Grocery Retail", syncStatus: "Success", lastSynced: "2026-07-13 10:20 AM" },
      { id: "meesho", platformName: "Meesho Supplier Panel", connected: false, syncStatus: "Idle" }
    ],
    marketplaceOrders: [
      {
        id: "m_ord_1",
        orderNumber: "AZ-98213-90",
        platform: "Amazon",
        customerName: "Diana Prince",
        customerEmail: "diana@amazon.com",
        customerPhone: "555-9001",
        productName: "Organic Apples (kg)",
        quantity: 10,
        amount: 45.00,
        date: "2026-07-12",
        status: "Shipped",
        paymentDetails: { method: "Prepaid (UPI)", status: "Settled", transactionId: "TXN_AMZ_88291039", payoutScheduledDate: "2026-07-15" }
      },
      {
        id: "m_ord_2",
        orderNumber: "FK-2319-X89",
        platform: "Flipkart",
        customerName: "Bruce Wayne",
        customerEmail: "bruce@flipkart.com",
        customerPhone: "555-8002",
        productName: "Whole Wheat Bread",
        quantity: 5,
        amount: 15.00,
        date: "2026-07-13",
        status: "Pending",
        paymentDetails: { method: "Prepaid (Card)", status: "Escrow", transactionId: "TXN_FK_44109823", payoutScheduledDate: "2026-07-17" }
      }
    ]
  },
});

export const getInitialMockUsers = (): MockUser[] => [
  { username: "owner", password: "password", role: "Owner", businessId: "abc-salon", name: "Emma Watson" },
  { username: "manager", password: "password", role: "Manager", businessId: "abc-salon", name: "Clara Oswald" },
  { username: "employee", password: "password", role: "Employee", businessId: "abc-salon", name: "John Smith" },
  { username: "receptionist", password: "password", role: "Receptionist", businessId: "abc-salon", name: "Sarah Jane" },
  { username: "clinic_owner", password: "password", role: "Owner", businessId: "xyz-clinic", name: "Dr. Gregory House" },
  { username: "grocery_owner", password: "password", role: "Owner", businessId: "fresh-grocery", name: "Arthur Dent" },
];
