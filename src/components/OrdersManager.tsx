import React, { useState, useMemo } from "react";
import { TenantBusiness, MarketplaceOrder } from "../types";
import {
  ShoppingBag,
  Filter,
  CheckCircle,
  Truck,
  XCircle,
  AlertCircle,
  Search,
  PackageCheck,
  RefreshCw,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  CreditCard,
  User,
  Plus
} from "lucide-react";

interface OrdersManagerProps {
  tenant: TenantBusiness;
  onRefresh: () => void;
}

export default function OrdersManager({ tenant, onRefresh }: OrdersManagerProps) {
  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Walk-in / Website mock order creation
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderProductName, setOrderProductName] = useState("");
  const [orderQty, setOrderQty] = useState(1);
  const [orderCustomerName, setOrderCustomerName] = useState("");
  const [orderPlatform, setOrderPlatform] = useState<"Walk-in" | "Website">("Website");
  const [orderAmount, setOrderAmount] = useState(49.99);

  // Safe Fallbacks
  const marketplaceOrders = tenant.marketplaceOrders || [];
  const inventory = tenant.inventory || [];

  // Filtered Orders List
  const filteredOrders = useMemo(() => {
    return marketplaceOrders.filter((order) => {
      const matchesSearch = 
        order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.productName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesPlatform = platformFilter === "all" || order.platform === platformFilter;
      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      
      return matchesSearch && matchesPlatform && matchesStatus;
    });
  }, [marketplaceOrders, searchQuery, platformFilter, statusFilter]);

  // Action: Update Order Status and auto update inventory
  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": tenant.id,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        onRefresh();
      } else {
        const err = await res.json();
        alert(err.error || "Status update failed.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Action: Create simulated Walk-in or Website order
  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderProductName || !orderCustomerName) return;

    try {
      const res = await fetch("/api/orders/simulate-manual", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": tenant.id,
        },
        body: JSON.stringify({
          platform: orderPlatform,
          productName: orderProductName,
          quantity: Number(orderQty),
          amount: Number(orderAmount),
          customerName: orderCustomerName,
        }),
      });

      if (res.ok) {
        setOrderProductName("");
        setOrderCustomerName("");
        setOrderQty(1);
        setShowOrderForm(false);
        onRefresh();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to create simulated order.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="orders-manager-root" className="space-y-6">
      
      {/* Page Header */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400">
            <ShoppingBag className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-widest font-mono">Operations & Deliveries</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Omni-Channel Order Pipelines</h1>
          <p className="text-slate-400 text-xs mt-1">
            Track, process, and fulfill customer order logs across Walk-ins, direct Website checkouts, Amazon, Flipkart, and Meesho listings.
          </p>
        </div>

        <button
          onClick={() => setShowOrderForm(!showOrderForm)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center justify-center space-x-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Simulate Direct Order</span>
        </button>
      </div>

      {/* Direct Order Simulation Form */}
      {showOrderForm && (
        <form onSubmit={handleCreateOrder} className="bg-slate-50 p-5 border border-slate-200 rounded-xl space-y-4 animate-fade-in">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center">
            <PackageCheck className="h-4.5 w-4.5 text-indigo-500 mr-1.5" />
            Simulate Web/Retail Walk-in Purchase
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase">Sales Channel</label>
              <select
                value={orderPlatform}
                onChange={(e) => setOrderPlatform(e.target.value as any)}
                className="w-full p-2 mt-1 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none"
              >
                <option value="Website">Direct Website Order</option>
                <option value="Walk-in">Walk-in POS Order</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase">Customer Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Alice Cooper"
                value={orderCustomerName}
                onChange={(e) => setOrderCustomerName(e.target.value)}
                className="w-full p-2 mt-1 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none font-medium"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase">Product Name</label>
              <select
                required
                value={orderProductName}
                onChange={(e) => {
                  setOrderProductName(e.target.value);
                  const found = inventory.find(i => i.name === e.target.value);
                  if (found) setOrderAmount(found.price * orderQty);
                }}
                className="w-full p-2 mt-1 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none font-medium"
              >
                <option value="">-- Choose Product --</option>
                {inventory.map(item => (
                  <option key={item.id} value={item.name}>
                    {item.name} (${item.price.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase">Quantity</label>
              <input
                type="number"
                min={1}
                required
                value={orderQty}
                onChange={(e) => {
                  const q = Number(e.target.value);
                  setOrderQty(q);
                  const found = inventory.find(i => i.name === orderProductName);
                  if (found) setOrderAmount(found.price * q);
                }}
                className="w-full p-2 mt-1 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase">Bill Amount ($)</label>
              <input
                type="number"
                step="0.01"
                required
                value={orderAmount}
                onChange={(e) => setOrderAmount(Number(e.target.value))}
                className="w-full p-2 mt-1 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setShowOrderForm(false)}
              className="px-4 py-2 text-xs bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer"
            >
              Publish Simulated Order
            </button>
          </div>
        </form>
      )}

      {/* Filter and Query Strip */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-4">
        
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search orders by customer, items or number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-3 py-1.5 w-full text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-600 font-bold focus:outline-none flex-1 md:flex-initial"
          >
            <option value="all">All Channels</option>
            <option value="Amazon">Amazon</option>
            <option value="Flipkart">Flipkart</option>
            <option value="Meesho">Meesho</option>
            <option value="Website">Website</option>
            <option value="Walk-in">Walk-in POS</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-600 font-bold focus:outline-none flex-1 md:flex-initial"
          >
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

      </div>

      {/* Main Table Grid logs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        
        {filteredOrders.length === 0 ? (
          <div className="p-16 text-center text-slate-400 text-xs italic flex flex-col items-center justify-center space-y-2">
            <ShoppingBag className="h-10 w-10 text-slate-300" />
            <span>No synchronized customer orders found. Use the simulation shortcuts to generate orders.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-bold text-slate-450 uppercase tracking-wider border-b border-slate-100">
                  <th className="py-3.5 px-4">Order Sequence</th>
                  <th className="py-3.5 px-4">Client Buyer</th>
                  <th className="py-3.5 px-4">Sales Outlet</th>
                  <th className="py-3.5 px-4">Purchased Product</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Settle Method</th>
                  <th className="py-3.5 px-4">Fulfillment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-sans">
                {filteredOrders.map((order) => {
                  const isUpdating = updatingOrderId === order.id;
                  
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Order Number */}
                      <td className="py-3.5 px-4 font-mono">
                        <span className="font-extrabold text-slate-900 block">{order.orderNumber}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">{order.date}</span>
                      </td>

                      {/* Customer info */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 block">{order.customerName}</span>
                        {order.customerEmail && (
                          <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">{order.customerEmail}</span>
                        )}
                      </td>

                      {/* Platform */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          order.platform === "Amazon" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                          order.platform === "Flipkart" ? "bg-yellow-50 text-yellow-700 border-yellow-100" :
                          order.platform === "Meesho" ? "bg-pink-50 text-pink-700 border-pink-100" :
                          order.platform === "Website" ? "bg-indigo-50 text-indigo-700 border-indigo-100" :
                          "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}>
                          {order.platform}
                        </span>
                      </td>

                      {/* Product Name */}
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-800 block max-w-xs truncate" title={order.productName}>
                          {order.productName}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Qty: {order.quantity} unit</span>
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-4 font-black font-mono text-slate-900">
                        ${order.amount.toFixed(2)}
                      </td>

                      {/* Pay Method */}
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-600 block">{order.paymentDetails.method}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">Status: {order.paymentDetails.status}</span>
                      </td>

                      {/* Fulfillment pipeline selector */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-2">
                          <select
                            value={order.status}
                            disabled={isUpdating}
                            onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                            className={`px-2 py-1 text-[10px] font-bold rounded-lg border focus:outline-none cursor-pointer ${
                              order.status === "Delivered" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                              order.status === "Shipped" ? "bg-blue-50 text-blue-700 border-blue-200" :
                              order.status === "Cancelled" ? "bg-red-50 text-red-700 border-red-200" :
                              "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                          {isUpdating && <RefreshCw className="h-3.5 w-3.5 text-indigo-500 animate-spin" />}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  );
}
