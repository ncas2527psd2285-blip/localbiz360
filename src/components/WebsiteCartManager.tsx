import React, { useState } from "react";
import { TenantBusiness, InventoryItem } from "../types";
import {
  ShoppingCart,
  ShoppingBag,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Truck,
  Sparkles,
  Percent,
  Copy,
  Check,
  RefreshCw,
  Plus,
  Trash2,
  Eye,
  Sliders,
  DollarSign,
  ShieldCheck,
  Zap,
  ArrowRight,
  Gift,
  Tag
} from "lucide-react";

interface WebsiteCartManagerProps {
  tenant: TenantBusiness;
  onRefresh: () => void;
}

interface SimulatedCart {
  id: string;
  customerName: string;
  customerContact: string;
  items: { product: InventoryItem; quantity: number }[];
  status: "Active" | "Abandoned" | "Converted";
  updatedAt: string;
  cartTotal: number;
  recoverySent?: boolean;
}

export default function WebsiteCartManager({ tenant, onRefresh }: WebsiteCartManagerProps) {
  const websiteSettings = tenant.websiteSettings || {};
  const inventory = tenant.inventory || [];

  // Cart Configuration States
  const [freeShippingThreshold, setFreeShippingThreshold] = useState<number>(
    websiteSettings.freeShippingThreshold !== undefined ? websiteSettings.freeShippingThreshold : 50
  );
  const [enableFreeShipping, setEnableFreeShipping] = useState<boolean>(
    websiteSettings.enableFreeShipping !== undefined ? websiteSettings.enableFreeShipping : true
  );
  const [enableGuestCheckout, setEnableGuestCheckout] = useState<boolean>(
    websiteSettings.enableGuestCheckout !== undefined ? websiteSettings.enableGuestCheckout : true
  );
  const [enableOneClickBuy, setEnableOneClickBuy] = useState<boolean>(
    websiteSettings.enableOneClickBuy !== undefined ? websiteSettings.enableOneClickBuy : true
  );
  const [minOrderValue, setMinOrderValue] = useState<number>(
    websiteSettings.minOrderValue || 0
  );
  const [cartBannerText, setCartBannerText] = useState<string>(
    websiteSettings.cartBannerText || "⚡ Order in the next 15 minutes for priority dispatch!"
  );
  const [enableUpsells, setEnableUpsells] = useState<boolean>(
    websiteSettings.enableUpsells !== undefined ? websiteSettings.enableUpsells : true
  );
  const [requirePhone, setRequirePhone] = useState<boolean>(
    websiteSettings.requirePhone !== undefined ? websiteSettings.requirePhone : true
  );

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Active & Abandoned Carts State
  const [cartsFilter, setCartsFilter] = useState<"All" | "Active" | "Abandoned" | "Converted">("All");
  
  // Simulated Live Carts Feed
  const [carts, setCarts] = useState<SimulatedCart[]>(() => {
    if (inventory.length < 2) return [];
    return [
      {
        id: "cart_101",
        customerName: "Aarav Sharma",
        customerContact: "aarav.s@gmail.com | +91 98765 43210",
        items: [
          { product: inventory[0], quantity: 2 },
          { product: inventory[1] || inventory[0], quantity: 1 }
        ],
        status: "Abandoned",
        updatedAt: "18 mins ago",
        cartTotal: (inventory[0]?.price || 20) * 2 + (inventory[1]?.price || 15),
        recoverySent: false
      },
      {
        id: "cart_102",
        customerName: "Ananya Iyer",
        customerContact: "ananya.i@outlook.com",
        items: [
          { product: inventory[inventory.length - 1] || inventory[0], quantity: 1 }
        ],
        status: "Active",
        updatedAt: "3 mins ago",
        cartTotal: inventory[inventory.length - 1]?.price || 45,
        recoverySent: false
      },
      {
        id: "cart_103",
        customerName: "Guest #8492",
        customerContact: "Guest Session (IP: 103.42.12.9)",
        items: [
          { product: inventory[0], quantity: 1 }
        ],
        status: "Abandoned",
        updatedAt: "42 mins ago",
        cartTotal: inventory[0]?.price || 20,
        recoverySent: false
      }
    ];
  });

  // Coupons State
  const [coupons, setCoupons] = useState([
    { code: "CART10", discount: "10% OFF", type: "Percentage", minCart: 30, active: true },
    { code: "FREESHIP", discount: "Free Shipping", type: "Shipping", minCart: 0, active: true },
    { code: "RECOVER15", discount: "15% OFF", type: "Percentage", minCart: 20, active: true }
  ]);
  const [newCode, setNewCode] = useState("");
  const [newDiscount, setNewDiscount] = useState("10% OFF");
  const [newMinCart, setNewMinCart] = useState(25);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Active Tab View in Cart Manager
  const [activeTab, setActiveTab] = useState<"carts" | "settings" | "promos" | "simulator">("carts");

  // Save Cart Settings to Business API
  const handleSaveSettings = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      const updatedWebsiteSettings = {
        ...websiteSettings,
        freeShippingThreshold: Number(freeShippingThreshold),
        enableFreeShipping,
        enableGuestCheckout,
        enableOneClickBuy,
        minOrderValue: Number(minOrderValue),
        cartBannerText,
        enableUpsells,
        requirePhone
      };

      const res = await fetch("/api/business/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": tenant.id
        },
        body: JSON.stringify({
          websiteSettings: updatedWebsiteSettings
        })
      });

      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        onRefresh();
      } else {
        alert("Failed to save cart configuration.");
      }
    } catch (e) {
      console.error(e);
      alert("Error saving cart settings.");
    } finally {
      setIsSaving(false);
    }
  };

  // Trigger Recovery
  const handleSendRecovery = (cartId: string) => {
    setCarts((prev) =>
      prev.map((c) => (c.id === cartId ? { ...c, recoverySent: true } : c))
    );
  };

  // Convert Abandoned Cart to Order
  const handleConvertToOrder = async (cart: SimulatedCart) => {
    try {
      const res = await fetch("/api/orders/simulate-manual", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": tenant.id
        },
        body: JSON.stringify({
          platform: "Website",
          productName: cart.items.map((i) => `${i.product.name} (x${i.quantity})`).join(", "),
          quantity: cart.items.reduce((sum, i) => sum + i.quantity, 0),
          amount: cart.cartTotal,
          customerName: cart.customerName
        })
      });

      if (res.ok) {
        setCarts((prev) =>
          prev.map((c) => (c.id === cart.id ? { ...c, status: "Converted" } : c))
        );
        onRefresh();
        alert(`Successfully converted ${cart.customerName}'s cart into a confirmed order!`);
      } else {
        alert("Could not convert cart.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Add Promo Code
  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    setCoupons((prev) => [
      ...prev,
      {
        code: newCode.trim().toUpperCase(),
        discount: newDiscount,
        type: "Percentage",
        minCart: Number(newMinCart),
        active: true
      }
    ]);
    setNewCode("");
  };

  const copyLink = (code: string) => {
    setCopiedCode(code);
    navigator.clipboard?.writeText?.(`${window.location.origin}/?coupon=${code}`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Derived Metrics
  const totalCartsValue = carts.reduce((acc, c) => acc + c.cartTotal, 0);
  const abandonedCarts = carts.filter((c) => c.status === "Abandoned");
  const abandonedValue = abandonedCarts.reduce((acc, c) => acc + c.cartTotal, 0);
  const activeCount = carts.filter((c) => c.status === "Active").length;

  const filteredCarts = carts.filter(
    (c) => cartsFilter === "All" || c.status === cartsFilter
  );

  return (
    <div id="website-cart-manager-root" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400">
            <ShoppingCart className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-widest font-mono">E-Commerce Conversion Suite</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Website Cart & Checkout Manager</h1>
          <p className="text-slate-400 text-xs mt-1">
            Monitor real-time customer shopping carts, recover abandoned sessions, configure express checkout rules, and setup cart upsells.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onRefresh}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors cursor-pointer border border-slate-700"
            title="Refresh Cart Signals"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center space-x-2 cursor-pointer transition-colors"
          >
            <Zap className="h-4 w-4 text-amber-300" />
            <span>{isSaving ? "Saving..." : "Publish Cart Rules"}</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 rounded-xl text-xs font-bold flex items-center space-x-2 animate-fade-in">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>Cart rules and checkout thresholds updated successfully for your online store!</span>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Shopping Carts</span>
            <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ShoppingCart className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">{activeCount}</div>
          <span className="text-[10px] text-emerald-600 font-bold flex items-center mt-1">
            Live visitors currently browsing
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Abandoned Carts</span>
            <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-600 mt-2 font-mono">${abandonedValue.toFixed(2)}</div>
          <span className="text-[10px] text-slate-400 font-medium flex items-center mt-1">
            {abandonedCarts.length} recoverable customer carts
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Free Ship Threshold</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Truck className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">
            {enableFreeShipping ? `$${freeShippingThreshold}` : "Disabled"}
          </div>
          <span className="text-[10px] text-slate-400 font-medium flex items-center mt-1">
            Auto progress meter active
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Cart Volume</span>
            <div className="h-8 w-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">${totalCartsValue.toFixed(2)}</div>
          <span className="text-[10px] text-slate-400 font-medium flex items-center mt-1">
            Across {carts.length} session carts
          </span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 space-x-4 bg-white px-4 rounded-2xl shadow-2xs">
        <button
          onClick={() => setActiveTab("carts")}
          className={`py-3.5 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
            activeTab === "carts"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Live Carts & Abandonments ({carts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("settings")}
          className={`py-3.5 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
            activeTab === "settings"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Sliders className="h-4 w-4" />
          <span>Cart & Checkout Rules</span>
        </button>

        <button
          onClick={() => setActiveTab("promos")}
          className={`py-3.5 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
            activeTab === "promos"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Tag className="h-4 w-4" />
          <span>Cart Discounts & Links ({coupons.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("simulator")}
          className={`py-3.5 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
            activeTab === "simulator"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Eye className="h-4 w-4" />
          <span>Cart Drawer Preview</span>
        </button>
      </div>

      {/* TAB 1: LIVE CARTS & ABANDONMENTS */}
      {activeTab === "carts" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-slate-600">Filter Status:</span>
              {(["All", "Active", "Abandoned", "Converted"] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setCartsFilter(st)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                    cartsFilter === st
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <span className="text-xs text-slate-400 font-mono">
              Showing {filteredCarts.length} cart sessions
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCarts.map((cart) => (
              <div
                key={cart.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div>
                      <span className="text-xs font-extrabold text-slate-900 block">{cart.customerName}</span>
                      <span className="text-[10px] text-slate-400 font-mono block">{cart.customerContact}</span>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                        cart.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : cart.status === "Abandoned"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                      }`}
                    >
                      {cart.status}
                    </span>
                  </div>

                  {/* Cart Items List */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Cart Contents:</span>
                    {cart.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs bg-slate-50 p-2 rounded-lg">
                        <div className="flex items-center space-x-2 min-w-0">
                          {item.product.images && item.product.images[0] ? (
                            <img src={item.product.images[0]} alt={item.product.name} className="h-7 w-7 object-cover rounded-md shrink-0" />
                          ) : (
                            <ShoppingBag className="h-4 w-4 text-slate-400 shrink-0" />
                          )}
                          <span className="font-medium text-slate-700 truncate">{item.product.name}</span>
                        </div>
                        <span className="font-bold text-slate-900 font-mono shrink-0">x{item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-mono">Last active {cart.updatedAt}</span>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block font-mono">Total Cart Value</span>
                      <span className="text-base font-black text-slate-900 font-mono">${cart.cartTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Recovery Actions */}
                  {cart.status === "Abandoned" && (
                    <div className="space-y-1.5">
                      <button
                        onClick={() => handleSendRecovery(cart.id)}
                        disabled={cart.recoverySent}
                        className={`w-full py-2 px-3 text-xs font-bold rounded-xl shadow-2xs flex items-center justify-center space-x-1.5 cursor-pointer transition-colors ${
                          cart.recoverySent
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-indigo-600 hover:bg-indigo-700 text-white"
                        }`}
                      >
                        {cart.recoverySent ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            <span>10% OFF Recovery Link Sent</span>
                          </>
                        ) : (
                          <>
                            <Send className="h-3.5 w-3.5" />
                            <span>Send Recovery Alert (10% OFF)</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleConvertToOrder(cart)}
                        className="w-full py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold rounded-xl cursor-pointer transition-colors"
                      >
                        Convert Cart to Direct Order
                      </button>
                    </div>
                  )}

                  {cart.status === "Converted" && (
                    <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-center rounded-xl text-xs font-bold flex items-center justify-center space-x-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Order Processed & Dispatched</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CART & CHECKOUT RULES */}
      {activeTab === "settings" && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
          <div>
            <h2 className="text-base font-black text-slate-900">Cart & Checkout Configuration Rules</h2>
            <p className="text-slate-500 text-xs">Configure how the website cart drawer behaves, set delivery meters, and toggle express checkout options.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Free Shipping Settings */}
            <div className="border border-slate-200 p-5 rounded-2xl space-y-4 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Truck className="h-5 w-5 text-indigo-600" />
                  <h3 className="text-xs font-extrabold uppercase text-slate-800">Free Shipping Progress Meter</h3>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableFreeShipping}
                    onChange={(e) => setEnableFreeShipping(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Free Shipping Threshold Amount ($)</label>
                <input
                  type="number"
                  value={freeShippingThreshold}
                  onChange={(e) => setFreeShippingThreshold(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-[10px] text-slate-400 mt-1">Displays a live progress bar encouraging customers to add more items to reach free shipping.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Cart Drawer Announcement Banner</label>
                <input
                  type="text"
                  value={cartBannerText}
                  onChange={(e) => setCartBannerText(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Express Checkout & Order Limits */}
            <div className="border border-slate-200 p-5 rounded-2xl space-y-4 bg-slate-50/50">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="h-5 w-5 text-indigo-600" />
                <h3 className="text-xs font-extrabold uppercase text-slate-800">Express Checkout & Requirements</h3>
              </div>

              <div className="space-y-3 pt-1">
                <label className="flex items-center justify-between cursor-pointer p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-xs font-bold text-slate-700">Allow Guest Checkout (No Account Needed)</span>
                  <input
                    type="checkbox"
                    checked={enableGuestCheckout}
                    onChange={(e) => setEnableGuestCheckout(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-xs font-bold text-slate-700">Enable 1-Click Buy Now Button</span>
                  <input
                    type="checkbox"
                    checked={enableOneClickBuy}
                    onChange={(e) => setEnableOneClickBuy(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-xs font-bold text-slate-700">Show Cart Upsell & Add-on Recommendations</span>
                  <input
                    type="checkbox"
                    checked={enableUpsells}
                    onChange={(e) => setEnableUpsells(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-xs font-bold text-slate-700">Require Phone Number for Order Confirmation</span>
                  <input
                    type="checkbox"
                    checked={requirePhone}
                    onChange={(e) => setRequirePhone(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 rounded"
                  />
                </label>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Minimum Order Value ($)</label>
                  <input
                    type="number"
                    value={minOrderValue}
                    onChange={(e) => setMinOrderValue(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleSaveSettings}
              disabled={isSaving}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-colors"
            >
              {isSaving ? "Publishing Changes..." : "Save & Apply Cart Rules"}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: PROMO CODES */}
      {activeTab === "promos" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center space-x-1.5">
              <Plus className="h-4 w-4 text-indigo-600" />
              <span>Create Cart Coupon Code</span>
            </h3>

            <form onSubmit={handleAddCoupon} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Coupon Code (Uppercase)</label>
                <input
                  type="text"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="e.g. FLASH20"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Discount Amount</label>
                <input
                  type="text"
                  value={newDiscount}
                  onChange={(e) => setNewDiscount(e.target.value)}
                  placeholder="e.g. 15% OFF or $10 OFF"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Minimum Cart Amount ($)</label>
                <input
                  type="number"
                  value={newMinCart}
                  onChange={(e) => setNewMinCart(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl cursor-pointer transition-colors shadow-2xs"
              >
                Add Active Promo Code
              </button>
            </form>
          </div>

          <div className="md:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center space-x-1.5">
              <Gift className="h-4 w-4 text-indigo-600" />
              <span>Active Cart Discount Codes</span>
            </h3>

            <div className="space-y-3">
              {coupons.map((c, idx) => (
                <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-black font-mono text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200">{c.code}</span>
                      <span className="text-xs font-bold text-slate-800">{c.discount}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                      Requires min cart of ${c.minCart}
                    </span>
                  </div>

                  <button
                    onClick={() => copyLink(c.code)}
                    className="px-3 py-1.5 bg-white hover:bg-indigo-50 text-slate-700 border border-slate-200 hover:border-indigo-300 text-xs font-bold rounded-xl flex items-center space-x-1.5 cursor-pointer transition-colors"
                  >
                    {copiedCode === c.code ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="text-emerald-600">Copied Link!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Auto-Apply Link</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: INTERACTIVE SIMULATOR */}
      {activeTab === "simulator" && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-black text-slate-900">Website Cart Drawer Live Simulator</h2>
              <p className="text-slate-500 text-xs">Preview how customers experience your shopping cart drawer in real-time.</p>
            </div>
            <span className="text-xs font-mono bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100 font-bold">Storefront Preview</span>
          </div>

          <div className="max-w-md mx-auto border-2 border-slate-900 rounded-3xl overflow-hidden shadow-2xl bg-white">
            {/* Header */}
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShoppingCart className="h-4 w-4 text-indigo-400" />
                <span className="text-xs font-bold">Your Shopping Cart</span>
              </div>
              <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded-full font-mono font-bold">2 Items</span>
            </div>

            {/* Announcement Banner */}
            {cartBannerText && (
              <div className="bg-amber-500 text-slate-950 px-3 py-1.5 text-[10px] font-bold text-center">
                {cartBannerText}
              </div>
            )}

            {/* Free Shipping Meter */}
            {enableFreeShipping && (
              <div className="p-3 bg-indigo-50/60 border-b border-indigo-100 space-y-1.5">
                <div className="flex justify-between text-[11px] font-bold text-indigo-900">
                  <span>Free Shipping Meter</span>
                  <span>$35 / ${freeShippingThreshold}</span>
                </div>
                <div className="w-full bg-indigo-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full transition-all"
                    style={{ width: `${Math.min(100, (35 / freeShippingThreshold) * 100)}%` }}
                  ></div>
                </div>
                <p className="text-[9px] text-indigo-600 font-medium">Add ${(freeShippingThreshold - 35).toFixed(2)} more for FREE delivery!</p>
              </div>
            )}

            {/* Simulated Cart Items */}
            <div className="p-4 space-y-3 max-h-60 overflow-y-auto">
              {inventory.slice(0, 2).map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div className="flex items-center space-x-2.5">
                    {item.images && item.images[0] ? (
                      <img src={item.images[0]} alt={item.name} className="h-10 w-10 object-cover rounded-lg border border-slate-200" />
                    ) : (
                      <div className="h-10 w-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                        <ShoppingBag className="h-5 w-5" />
                      </div>
                    )}
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{item.name}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">${item.price.toFixed(2)} x 1</span>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-slate-900 font-mono">${item.price.toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Footer / Checkout */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-mono font-bold">$35.00</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Shipping</span>
                  <span className="font-mono text-emerald-600 font-bold">Calculated at checkout</span>
                </div>
                <div className="flex justify-between text-slate-900 font-black text-sm pt-1 border-t border-slate-200">
                  <span>Estimated Total</span>
                  <span className="font-mono">$35.00</span>
                </div>
              </div>

              <button className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center space-x-2">
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
