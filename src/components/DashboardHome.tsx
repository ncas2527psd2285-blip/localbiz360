import React from "react";
import { TenantBusiness, AuthUser } from "../types";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { 
  DollarSign, 
  Calendar, 
  Package, 
  Users, 
  AlertTriangle, 
  ArrowUpRight, 
  RefreshCw, 
  Zap, 
  ShoppingCart, 
  Plus, 
  FileText, 
  Globe, 
  CheckCircle,
  Eye,
  Settings,
  ShoppingBag,
  UserSquare2,
  Store,
  Receipt
} from "lucide-react";

interface DashboardHomeProps {
  tenant: TenantBusiness;
  user: AuthUser;
  onRefresh: () => void;
  onNavigate: (view: string) => void;
}

export default function DashboardHome({ tenant, user, onRefresh, onNavigate }: DashboardHomeProps) {
  const todayStr = "2026-07-13"; // Master system date context
  
  // Safe Fallbacks
  const inventory = tenant.inventory || [];
  const invoices = tenant.invoices || [];
  const appointments = tenant.appointments || [];
  const customers = tenant.customers || [];
  const marketplaceOrders = tenant.marketplaceOrders || [];

  // 1. Revenue Calculations
  const totalRevenue = invoices.reduce((acc, inv) => acc + inv.total, 0);
  const todayInvoices = invoices.filter((inv) => inv.date === todayStr);
  const todayRevenue = todayInvoices.reduce((acc, inv) => acc + inv.total, 0);

  // 2. Orders Calculations
  const totalOrders = marketplaceOrders.length;
  const pendingOrders = marketplaceOrders.filter((o) => o.status === "Pending").length;

  // 3. Inventory Calculations
  const totalInventoryItems = inventory.length;
  const lowStockAlerts = inventory.filter((item) => item.quantity <= item.lowStockLevel);

  // 4. Customer Calculations
  const totalCustomers = customers.length;
  const newCustomersToday = customers.slice(0, 2); // Highlight some recent ones for "New Customers" context

  // 5. Today's Appointments
  const todayAppointments = appointments.filter((app) => app.date === todayStr);

  // Chart Data: dynamic YTD build + monthly baseline
  const monthlyRevenueData = [
    { name: "Jan", Sales: 3400 },
    { name: "Feb", Sales: 4100 },
    { name: "Mar", Sales: 3800 },
    { name: "Apr", Sales: 5200 },
    { name: "May", Sales: 6100 },
    { name: "Jun", Sales: 5800 },
    { name: "Jul (YTD)", Sales: Math.round((4500 + totalRevenue) * 100) / 100 },
  ];

  return (
    <div id="dashboard-home-view" className="space-y-6 animate-fade-in pb-12">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-white p-6 border border-slate-200/85 rounded-2xl shadow-xs gap-4">
        <div>
          <div className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2">
            <Zap className="h-3 w-3 animate-pulse" />
            <span>Multi-Tenant Node Active</span>
          </div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Welcome back, {user.name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Operator Workspace: <span className="font-semibold text-slate-700">{tenant.name}</span> ({tenant.type})
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg bg-slate-100 border border-slate-200 text-slate-700">
            Role: {user.role}
          </span>
          <button
            onClick={onRefresh}
            className="p-2 text-slate-500 hover:text-indigo-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer"
            title="Sync Ledger"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Simplified SaaS Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Revenue Overview */}
        <div className="bg-white p-5 border border-slate-200/80 rounded-2xl shadow-xs flex items-center justify-between">
          <div className="space-y-2">
            <span className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Revenue Overview</span>
            <div className="space-y-0.5">
              <span className="text-2xl font-black text-slate-900 block">${totalRevenue.toFixed(2)}</span>
              <span className="text-[10px] text-slate-500 font-medium">YTD Total Sales</span>
            </div>
            <div className="pt-1.5 border-t border-slate-100 flex items-center space-x-1.5 text-[10px] text-emerald-600 font-bold">
              <span>Today's Sales:</span>
              <span className="font-mono bg-emerald-50 px-1.5 py-0.5 rounded">${todayRevenue.toFixed(2)}</span>
            </div>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

        {/* Metric 2: Orders Tracking */}
        <div className="bg-white p-5 border border-slate-200/80 rounded-2xl shadow-xs flex items-center justify-between">
          <div className="space-y-2">
            <span className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">E-Commerce Orders</span>
            <div className="space-y-0.5">
              <span className="text-2xl font-black text-slate-900 block">{totalOrders}</span>
              <span className="text-[10px] text-slate-500 font-medium">Total Online Sales</span>
            </div>
            <div className={`pt-1.5 border-t border-slate-100 flex items-center space-x-1.5 text-[10px] font-bold ${pendingOrders > 0 ? "text-amber-600" : "text-slate-500"}`}>
              <span>Pending Orders:</span>
              <span className={`font-mono px-1.5 py-0.5 rounded ${pendingOrders > 0 ? "bg-amber-50 text-amber-700 animate-pulse" : "bg-slate-50 text-slate-600"}`}>
                {pendingOrders}
              </span>
            </div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <ShoppingCart className="h-5 w-5" />
          </div>
        </div>

        {/* Metric 3: Low Stock Warnings */}
        <div className="bg-white p-5 border border-slate-200/80 rounded-2xl shadow-xs flex items-center justify-between">
          <div className="space-y-2">
            <span className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Inventory Status</span>
            <div className="space-y-0.5">
              <span className="text-2xl font-black text-slate-900 block">{totalInventoryItems}</span>
              <span className="text-[10px] text-slate-500 font-medium">Unique Catalog SKUs</span>
            </div>
            <div className={`pt-1.5 border-t border-slate-100 flex items-center space-x-1.5 text-[10px] font-bold ${lowStockAlerts.length > 0 ? "text-red-600" : "text-slate-500"}`}>
              <span>Low Stock Alerts:</span>
              <span className={`font-mono px-1.5 py-0.5 rounded ${lowStockAlerts.length > 0 ? "bg-red-50 text-red-700 font-black animate-pulse" : "bg-slate-50 text-slate-600"}`}>
                {lowStockAlerts.length}
              </span>
            </div>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <Package className="h-5 w-5" />
          </div>
        </div>

        {/* Metric 4: Bookings & CRM */}
        <div className="bg-white p-5 border border-slate-200/80 rounded-2xl shadow-xs flex items-center justify-between">
          <div className="space-y-2">
            <span className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Customers & CRM</span>
            <div className="space-y-0.5">
              <span className="text-2xl font-black text-slate-900 block">{totalCustomers}</span>
              <span className="text-[10px] text-slate-500 font-medium">Registered Accounts</span>
            </div>
            <div className="pt-1.5 border-t border-slate-100 flex items-center space-x-1.5 text-[10px] text-indigo-600 font-bold">
              <span>Today's Bookings:</span>
              <span className="font-mono bg-indigo-50 px-1.5 py-0.5 rounded">{todayAppointments.length}</span>
            </div>
          </div>
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <Users className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* Bento Layout: Chart (Left 7-cols) and Quick Actions (Right 5-cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Revenue Chart */}
        <div className="lg:col-span-7 bg-white p-5 border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-450 uppercase tracking-wider font-mono">Dynamic Revenue Trend</h3>
            <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">Secure Tenant Channel</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenueData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 10, borderRadius: 8 }} />
                <Area type="monotone" dataKey="Sales" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#chartGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action-Oriented Quick Actions */}
        <div className="lg:col-span-5 bg-white p-5 border border-slate-200/80 rounded-2xl shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono border-b border-slate-100 pb-2">
              SaaS Operational Quick Actions
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Direct hot-links to trigger administrative services in this business sandbox.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            
            <button
              onClick={() => onNavigate("website-builder")}
              className="p-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl text-left transition-all group cursor-pointer"
            >
              <Globe className="h-4 w-4 text-indigo-600 group-hover:scale-110 transition-transform mb-1.5" />
              <span className="block text-xs font-extrabold text-slate-800">Website & Templates</span>
              <span className="text-[10px] text-slate-400 block leading-tight mt-0.5">Custom web store</span>
            </button>

            <button
              onClick={() => onNavigate("integrations")}
              className="p-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl text-left transition-all group cursor-pointer"
            >
              <Store className="h-4 w-4 text-emerald-600 group-hover:scale-110 transition-transform mb-1.5" />
              <span className="block text-xs font-extrabold text-slate-800">Marketplaces & GBP</span>
              <span className="text-[10px] text-slate-400 block leading-tight mt-0.5">Connect channels</span>
            </button>

            <button
              onClick={() => onNavigate("orders")}
              className="p-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl text-left transition-all group cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4 text-amber-500 group-hover:scale-110 transition-transform mb-1.5" />
              <span className="block text-xs font-extrabold text-slate-800">Marketplace Orders</span>
              <span className="text-[10px] text-slate-400 block leading-tight mt-0.5">Manage fulfillment</span>
            </button>

            <button
              onClick={() => onNavigate("invoicing")}
              className="p-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl text-left transition-all group cursor-pointer"
            >
              <Receipt className="h-4 w-4 text-purple-600 group-hover:scale-110 transition-transform mb-1.5" />
              <span className="block text-xs font-extrabold text-slate-800">Invoice & Billing</span>
              <span className="text-[10px] text-slate-400 block leading-tight mt-0.5">Issue bills & track</span>
            </button>

          </div>
        </div>

      </div>

      {/* Operational Breakdown: Today's Appointments & Low Stock Alarm alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Today's Appointments List */}
        <div className="bg-white p-5 border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center">
              <Calendar className="h-4 w-4 text-indigo-500 mr-2" />
              <span>Today's Bookings ({todayAppointments.length})</span>
            </h3>
            <button
              onClick={() => onNavigate("appointments")}
              className="text-[11px] text-indigo-600 hover:underline font-extrabold flex items-center"
            >
              <span>Manage Appointments</span>
              <ArrowUpRight className="h-3 w-3 ml-0.5" />
            </button>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[180px] pr-1">
            {todayAppointments.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400 italic">
                No appointments booked for today.
              </div>
            ) : (
              todayAppointments.map((app) => (
                <div key={app.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="font-extrabold text-slate-800 text-xs block">{app.customerName}</span>
                    <div className="flex items-center space-x-2 text-[10px] text-slate-450">
                      <span>Service: <strong>{app.service}</strong></span>
                      <span>&bull;</span>
                      <span>Agent: {app.assignedTo}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-slate-600 text-[11px] block">{app.time}</span>
                    <span className="inline-block px-1.5 py-0.5 bg-indigo-50 text-indigo-700 text-[9px] font-bold rounded mt-0.5">
                      {app.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Alerts and Urgent reorders */}
        <div className="bg-white p-5 border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center">
              <AlertTriangle className="h-4 w-4 text-red-500 mr-2" />
              <span>Urgent Low Stock Warnings ({lowStockAlerts.length})</span>
            </h3>
            <button
              onClick={() => onNavigate("inventory")}
              className="text-[11px] text-red-600 hover:underline font-extrabold flex items-center"
            >
              <span>Audit Inventory</span>
              <ArrowUpRight className="h-3 w-3 ml-0.5" />
            </button>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[180px] pr-1">
            {lowStockAlerts.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400 italic">
                All supply stock levels are optimal.
              </div>
            ) : (
              lowStockAlerts.map((item) => (
                <div key={item.id} className="p-3 bg-rose-50/40 border border-rose-100 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="font-extrabold text-slate-800 text-xs block">{item.name}</span>
                    <p className="text-[10px] text-slate-400">Supplier: <span className="font-medium text-slate-600">{item.supplier}</span></p>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="text-[10px] text-slate-500 font-mono block">
                      Left: <strong className="text-rose-600 text-xs font-black">{item.quantity}</strong> / {item.lowStockLevel} limit
                    </span>
                    <span className="inline-block px-1.5 py-0.5 bg-rose-100 text-rose-800 text-[9px] font-black uppercase rounded">
                      Low stock
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
