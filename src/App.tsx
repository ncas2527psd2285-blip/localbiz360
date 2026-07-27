import React, { useState, useEffect, useCallback } from "react";
import { AuthUser, TenantBusiness, Customer, Appointment, InventoryItem, InvoiceItem, Employee } from "./types";
import WorkspaceSelector from "./components/WorkspaceSelector";
import PlatformAdmin from "./components/PlatformAdmin";
import DashboardLayout from "./layouts/DashboardLayout";
import AppRoutes from "./routes/AppRoutes";
import {
  LayoutDashboard,
  Globe,
  Store,
  ShoppingBag,
  Receipt,
  UserSquare2,
  Cpu,
  Boxes,
  ShoppingCart,
  CreditCard,
  Users,
  Contact,
  Calendar,
  BarChart3,
} from "lucide-react";

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem("localbiz360_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem("localbiz360_token");
  });
  const [tenantData, setTenantData] = useState<TenantBusiness | null>(null);
  const [currentView, setCurrentView] = useState<string>("dashboard");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch full tenant dashboard state from backend
  const fetchTenantData = useCallback(async (businessId: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/dashboard", {
        headers: {
          "x-business-id": businessId,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setTenantData(data);
      } else {
        const errData = await res.json();
        setErrorMsg(errData.error || "Failed to load dashboard data");
      }
    } catch (err) {
      setErrorMsg("Failed to connect to backend server");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchTenantData(user.businessId);
    }
  }, [user, fetchTenantData]);

  const handleLoginSuccess = (authUser: AuthUser, authToken: string) => {
    setUser(authUser);
    setToken(authToken);
    localStorage.setItem("localbiz360_user", JSON.stringify(authUser));
    localStorage.setItem("localbiz360_token", authToken);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setTenantData(null);
    localStorage.removeItem("localbiz360_user");
    localStorage.removeItem("localbiz360_token");
  };

  // --- CUSTOMER ACTIONS ---
  const handleAddCustomer = async (cust: Omit<Customer, "id" | "loyaltyPoints" | "visitHistory">) => {
    if (!user) return;
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": user.businessId,
        },
        body: JSON.stringify(cust),
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateCustomer = async (id: string, updates: Partial<Customer>) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/customers/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": user.businessId,
        },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/customers/${id}`, {
        method: "DELETE",
        headers: {
          "x-business-id": user.businessId,
        },
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- APPOINTMENT ACTIONS ---
  const handleAddAppointment = async (app: Omit<Appointment, "id" | "status">): Promise<boolean> => {
    if (!user) return false;
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": user.businessId,
        },
        body: JSON.stringify(app),
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
        return true;
      } else {
        const errData = await res.json();
        alert(errData.error || "Conflict while scheduling appointment");
        return false;
      }
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleUpdateAppointment = async (id: string, updates: Partial<Appointment>): Promise<boolean> => {
    if (!user) return false;
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": user.businessId,
        },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
        return true;
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to update appointment");
        return false;
      }
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "DELETE",
        headers: {
          "x-business-id": user.businessId,
        },
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- INVENTORY ACTIONS ---
  const handleAddItem = async (item: Omit<InventoryItem, "id">) => {
    if (!user) return;
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": user.businessId,
        },
        body: JSON.stringify(item),
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateItem = async (id: string, updates: Partial<InventoryItem>) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": user.businessId,
        },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: "DELETE",
        headers: {
          "x-business-id": user.businessId,
        },
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- INVOICE ACTIONS ---
  const handleGenerateInvoice = async (invoiceData: {
    customerName: string;
    items: InvoiceItem[];
    discount: number;
    taxRate: number;
    paymentMethod: "Cash" | "Card" | "Bank Transfer" | "UPI";
  }) => {
    if (!user) return;
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": user.businessId,
        },
        body: JSON.stringify(invoiceData),
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- EMPLOYEE ACTIONS ---
  const handleAddEmployee = async (emp: { name: string; role: Employee["role"]; salary: number }) => {
    if (!user) return;
    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": user.businessId,
        },
        body: JSON.stringify(emp),
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateAttendance = async (id: string, status: Employee["status"]) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/employees/${id}/attendance`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": user.businessId,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLeaveAction = async (id: string, requestId: string, action: "Approved" | "Rejected") => {
    if (!user) return;
    try {
      const res = await fetch(`/api/employees/${id}/leave-action`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": user.businessId,
        },
        body: JSON.stringify({ requestId, action }),
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddLeave = async (employeeId: string, duration: string, reason: string) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/employees/${employeeId}/leave-request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": user.businessId,
        },
        body: JSON.stringify({ duration, reason }),
      });
      if (res.ok) {
        await fetchTenantData(user.businessId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Render workspace selector if user is unauthenticated
  if (!user) {
    return (
      <WorkspaceSelector
        onLoginSuccess={handleLoginSuccess}
        activeBusinessId={user ? (user as AuthUser).businessId : null}
        onBusinessSwitch={(bizId) => fetchTenantData(bizId)}
      />
    );
  }

  // Render Root Gateway Admin Portal
  if (user.role === "Platform Admin") {
    return (
      <div id="platform-admin-root" className="min-h-screen bg-slate-100 flex flex-col font-sans">
        <header className="bg-slate-950 text-white border-b border-slate-800 px-6 py-4 shrink-0 shadow-md">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Cpu className="h-6 w-6 text-indigo-400" />
              <div>
                <span className="text-lg font-black tracking-tight text-white block">LocalBiz360 Portal</span>
                <span className="text-[10px] text-indigo-300 font-mono">ROOT CENTRAL MANAGEMENT GATEWAY</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <span className="text-xs font-bold block text-slate-300">{user.name}</span>
                <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest">{user.role}</span>
              </div>
              <button
                onClick={handleLogout}
                className="px-3.5 py-1.5 bg-red-950/40 text-red-400 hover:text-white hover:bg-red-900/40 text-xs font-bold rounded-lg border border-red-900/40 transition-colors cursor-pointer"
              >
                Log Out
              </button>
            </div>
          </div>
        </header>
        <div className="flex-1 max-w-7xl w-full mx-auto p-6 overflow-y-auto">
          <PlatformAdmin />
        </div>
      </div>
    );
  }

  // Sidebar navigation options
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "inventory", label: "Inventory Management", icon: Boxes },
    { id: "customer-storefront", label: "E-Commerce Online Store", icon: ShoppingCart },
    { id: "website-cart", label: "Website Cart & Checkout", icon: ShoppingBag },
    { id: "pos", label: "Point of Sale (POS)", icon: CreditCard },
    { id: "website-builder", label: "Website Builder & Themes", icon: Globe },
    { id: "orders", label: "Orders & Fulfillment", icon: ShoppingBag },
    { id: "integrations", label: "Marketplaces & GBP", icon: Store },
    { id: "crm", label: "CRM & Coupons", icon: Users },
    { id: "customers", label: "Customer Directory", icon: Contact },
    { id: "appointments", label: "Booking & Calendar", icon: Calendar },
    { id: "invoicing", label: "Invoice & Billing", icon: Receipt },
    { id: "employees", label: "Staff Management", icon: UserSquare2 },
    { id: "reports", label: "Analytics & Reports", icon: BarChart3 },
  ];

  return (
    <DashboardLayout
      user={user}
      tenantData={tenantData}
      currentView={currentView}
      onNavigate={(view) => setCurrentView(view)}
      onLogout={handleLogout}
      onRefresh={() => fetchTenantData(user.businessId)}
      isLoading={isLoading}
      errorMsg={errorMsg}
      navItems={navItems}
    >
      {tenantData ? (
        <AppRoutes
          currentView={currentView}
          user={user}
          tenantData={tenantData}
          onNavigate={(view) => setCurrentView(view)}
          onRefresh={() => fetchTenantData(user.businessId)}
          onAddCustomer={handleAddCustomer}
          onUpdateCustomer={handleUpdateCustomer}
          onDeleteCustomer={handleDeleteCustomer}
          onAddAppointment={handleAddAppointment}
          onUpdateAppointment={handleUpdateAppointment}
          onDeleteAppointment={handleDeleteAppointment}
          onAddItem={handleAddItem}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
          onGenerateInvoice={handleGenerateInvoice}
          onAddEmployee={handleAddEmployee}
          onUpdateAttendance={handleUpdateAttendance}
          onLeaveAction={handleLeaveAction}
          onAddLeave={handleAddLeave}
        />
      ) : (
        <div className="p-8 text-center text-slate-500">Loading workspace tenant context...</div>
      )}
    </DashboardLayout>
  );
}
