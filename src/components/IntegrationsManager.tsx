import React, { useState } from "react";
import { TenantBusiness, MarketIntegration, MarketplaceOrder } from "../types";
import {
  Globe,
  ShoppingBag,
  Star,
  MessageSquare,
  Plus,
  RefreshCw,
  Play,
  CheckCircle,
  XCircle,
  AlertCircle,
  CreditCard,
  Calendar,
  ChevronRight,
  Sparkles,
  Link2,
  Trash2,
  ExternalLink,
  DollarSign,
  BellRing,
  ArrowRight
} from "lucide-react";

interface IntegrationsManagerProps {
  tenant: TenantBusiness;
  onRefresh: () => void;
}

export default function IntegrationsManager({ tenant, onRefresh }: IntegrationsManagerProps) {
  const [activeTab, setActiveTab] = useState<"channels" | "orders" | "reviews">("channels");
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulationPlatform, setSimulationPlatform] = useState<"Amazon" | "Flipkart" | "Meesho">("Amazon");
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});
  const [isConnecting, setIsConnecting] = useState<string | null>(null);
  const [isSubmittingReply, setIsSubmittingReply] = useState<string | null>(null);

  // Form states for adding connection
  const [showConnectForm, setShowConnectForm] = useState<string | null>(null);
  const [formMerchantId, setFormMerchantId] = useState("");
  const [formStoreName, setFormStoreName] = useState("");
  const [formApiKey, setFormApiKey] = useState("");

  // Synthesize custom sound chime for new orders using Web Audio API
  const playChime = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      // Note 1 (E5)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
      gain1.gain.setValueAtTime(0.1, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc1.start(ctx.currentTime);
      osc1.stop(ctx.currentTime + 0.3);

      // Note 2 (G5) at 100ms
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(783.99, ctx.currentTime); // G5
        gain2.gain.setValueAtTime(0.1, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc2.start(ctx.currentTime);
        osc2.stop(ctx.currentTime + 0.4);
      }, 100);

      // Note 3 (C6) at 200ms
      setTimeout(() => {
        const osc3 = ctx.createOscillator();
        const gain3 = ctx.createGain();
        osc3.connect(gain3);
        gain3.connect(ctx.destination);
        osc3.type = "sine";
        osc3.frequency.setValueAtTime(1046.50, ctx.currentTime); // C6
        gain3.gain.setValueAtTime(0.15, ctx.currentTime);
        gain3.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
        osc3.start(ctx.currentTime);
        osc3.stop(ctx.currentTime + 0.6);
      }, 200);

    } catch (e) {
      console.warn("Web Audio API not supported or blocked by user gesture:", e);
    }
  };

  // Connect Storefront action
  const handleConnect = async (platformId: string) => {
    setIsConnecting(platformId);
    try {
      const res = await fetch(`/api/integrations/${platformId}/connect`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": tenant.id,
        },
        body: JSON.stringify({
          storeName: formStoreName || undefined,
          merchantId: formMerchantId || undefined,
          apiKey: formApiKey || undefined,
        }),
      });

      if (res.ok) {
        setFormStoreName("");
        setFormMerchantId("");
        setFormApiKey("");
        setShowConnectForm(null);
        onRefresh();
      } else {
        alert("Failed to connect channel storefront.");
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to marketplace services.");
    } finally {
      setIsConnecting(null);
    }
  };

  // Disconnect Storefront action
  const handleDisconnect = async (platformId: string) => {
    if (!window.confirm("Are you sure you want to disconnect this integration? All active synchronization will pause.")) {
      return;
    }
    try {
      const res = await fetch(`/api/integrations/${platformId}/disconnect`, {
        method: "POST",
        headers: {
          "x-business-id": tenant.id,
        },
      });
      if (res.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Reply to review action
  const handleReplyReview = async (reviewId: string) => {
    const text = replyInputs[reviewId];
    if (!text || !text.trim()) return;

    setIsSubmittingReply(reviewId);
    try {
      const res = await fetch("/api/integrations/google/reply-review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": tenant.id,
        },
        body: JSON.stringify({ reviewId, replyText: text }),
      });
      if (res.ok) {
        setReplyInputs((prev) => ({ ...prev, [reviewId]: "" }));
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingReply(null);
    }
  };

  // Simulate incoming e-commerce order
  const handleSimulateOrder = async () => {
    setIsSimulating(true);
    try {
      const res = await fetch("/api/marketplace/orders/simulate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": tenant.id,
        },
        body: JSON.stringify({ platform: simulationPlatform }),
      });

      if (res.ok) {
        playChime();
        onRefresh();
        // Redirect to orders tab to see the order immediately
        setActiveTab("orders");
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to trigger order simulation.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulating(false);
    }
  };

  // Fallbacks for safe rendering
  const integrations = tenant.integrations || [];
  const marketplaceOrders = tenant.marketplaceOrders || [];
  
  // Find Google Business Profile reviews
  const gbpIntegration = integrations.find((i) => i.id === "google_business");
  const gbpReviews = gbpIntegration?.reviews || [];

  return (
    <div id="integrations-manager-root" className="space-y-6">
      
      {/* Banner Area */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-indigo-950 text-white rounded-2xl p-6 border border-slate-800 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Globe className="h-44 w-44 text-indigo-400 rotate-12" />
        </div>
        
        <div className="relative z-10 max-w-3xl space-y-2">
          <div className="flex items-center space-x-2 text-indigo-400">
            <Globe className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-widest font-mono">Omni-Channel Operations</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Marketplace & Google Business Integration</h1>
          <p className="text-slate-400 text-xs leading-relaxed">
            Link and manage your external catalog storefronts — including **Amazon**, **Flipkart**, **Meesho**, and **Google Business Profile** — directly inside your LocalBiz360 multi-tenant dashboard. Track incoming customer order volumes, view unified payout reports, receive direct notifications, and respond to local reviews in real time.
          </p>
        </div>
      </div>

      {/* Tabs Selector & Simulate Widget */}
      <div className="flex flex-col lg:flex-row gap-4 items-start justify-between">
        <div className="flex space-x-1.5 bg-slate-200/70 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setActiveTab("channels")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center space-x-2 cursor-pointer ${
              activeTab === "channels" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Globe className="h-4 w-4" />
            <span>Connected Channels</span>
            <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {integrations.filter(i => i.connected).length}
            </span>
          </button>
          
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center space-x-2 cursor-pointer ${
              activeTab === "orders" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Marketplace Orders</span>
            <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-indigo-50 text-indigo-100 font-mono font-bold">
              {marketplaceOrders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("reviews")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center space-x-2 cursor-pointer ${
              activeTab === "reviews" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            <span>GBP Reviews</span>
            <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-bold">
              {gbpReviews.length}
            </span>
          </button>
        </div>

        {/* Dynamic Simulated Purchase Panel */}
        <div className="w-full lg:w-auto bg-indigo-50 border border-indigo-100 rounded-xl p-3.5 flex flex-col sm:flex-row items-center gap-3.5 shadow-sm">
          <div className="flex items-center space-x-2.5">
            <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm animate-pulse">
              <BellRing className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800">Order & Notification Simulator</p>
              <p className="text-[10px] text-slate-500 leading-none mt-1">Select linked channel store to simulate purchase trigger</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 w-full sm:w-auto shrink-0">
            <select
              value={simulationPlatform}
              onChange={(e) => setSimulationPlatform(e.target.value as any)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="Amazon">Amazon</option>
              <option value="Flipkart">Flipkart</option>
              <option value="Meesho">Meesho</option>
            </select>
            
            <button
              onClick={handleSimulateOrder}
              disabled={isSimulating}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center space-x-1.5 cursor-pointer shrink-0"
              title="Simulates standard merchant Webhook trigger from e-commerce partner"
            >
              {isSimulating ? (
                <>
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  <span>Purchasing...</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" />
                  <span>Simulate Order</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Primary Tab Contents */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* TAB 1: CONNECTED CHANNELS */}
        {activeTab === "channels" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {integrations.map((item) => {
              const isConnected = item.connected;
              const isGbp = item.id === "google_business";
              const isFormOpen = showConnectForm === item.id;
              
              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-xl border transition-all overflow-hidden ${
                    isConnected ? "border-indigo-100 shadow-sm ring-1 ring-indigo-50/50" : "border-slate-200 shadow-sm"
                  }`}
                >
                  {/* Channel Header Banner */}
                  <div className={`p-5 flex items-start justify-between border-b ${isConnected ? "bg-slate-50/60 border-slate-100" : "border-slate-100"}`}>
                    <div className="flex items-center space-x-3.5">
                      <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-extrabold shadow-sm ${
                        item.id === "google_business" ? "bg-blue-50 text-blue-600" : 
                        item.id === "amazon" ? "bg-amber-50 text-amber-600" : 
                        item.id === "flipkart" ? "bg-yellow-50 text-yellow-600" : "bg-pink-50 text-pink-600"
                      }`}>
                        {item.id === "google_business" && <Globe className="h-5 w-5" />}
                        {item.id === "amazon" && <span className="text-sm font-mono tracking-tight font-extrabold">a</span>}
                        {item.id === "flipkart" && <span className="text-sm font-mono tracking-tight font-extrabold">f</span>}
                        {item.id === "meesho" && <span className="text-sm font-mono tracking-tight font-extrabold">m</span>}
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-slate-800">{item.platformName}</h3>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {item.id}</p>
                      </div>
                    </div>

                    <div>
                      {isConnected ? (
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full font-bold flex items-center">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1 animate-pulse" />
                          Connected
                        </span>
                      ) : (
                        <span className="text-[10px] bg-slate-50 text-slate-500 border border-slate-200 px-2 py-0.5 rounded-full font-bold">
                          Inactive
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Channel Body Details */}
                  <div className="p-5 space-y-4">
                    {isConnected ? (
                      <div className="space-y-3.5">
                        <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50/60 border border-slate-100 p-3 rounded-lg">
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Merchant Store</span>
                            <span className="font-semibold text-slate-700 truncate block mt-0.5">{item.storeName}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Seller/Merchant ID</span>
                            <span className="font-mono text-slate-700 block mt-0.5 truncate">{item.merchantId}</span>
                          </div>
                        </div>

                        {isGbp && (
                          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                            <span className="text-slate-500 font-medium">Synced Profile Rating:</span>
                            <div className="flex items-center space-x-1">
                              <Star className="h-4.5 w-4.5 text-amber-400 fill-amber-400" />
                              <span className="font-bold text-slate-800">{item.rating || "4.8"}</span>
                              <span className="text-slate-400">({item.reviewsCount || 0} local reviews)</span>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                          <span className="flex items-center">
                            <CheckCircle className="h-3.5 w-3.5 text-emerald-500 mr-1" />
                            API keys & webhooks active
                          </span>
                          <span className="font-mono text-[10px]">Last Synced: {item.lastSynced || "Just now"}</span>
                        </div>

                        <div className="flex items-center space-x-2 pt-2">
                          <button
                            onClick={() => handleDisconnect(item.id)}
                            className="flex-1 py-1.5 bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 hover:border-red-100 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Unlink Channel</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Synchronize your {item.platformName} inventory levels, prices, catalog items, and order webhooks directly back to LocalBiz360.
                        </p>

                        {!isFormOpen ? (
                          <button
                            onClick={() => {
                              setShowConnectForm(item.id);
                              setFormStoreName(`${tenant.name} Store`);
                              setFormMerchantId("MID-" + Math.floor(100000 + Math.random() * 900000));
                              setFormApiKey("pk_live_" + Math.random().toString(36).substring(2, 12));
                            }}
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                          >
                            <Link2 className="h-3.5 w-3.5" />
                            <span>Connect storefront</span>
                          </button>
                        ) : (
                          <div className="space-y-3 p-3.5 bg-slate-50 border border-slate-200 rounded-lg animate-fade-in">
                            <h4 className="text-xs font-bold text-slate-700 flex items-center">
                              <Sparkles className="h-3.5 w-3.5 text-indigo-500 mr-1" />
                              Storefront API Credentials
                            </h4>
                            
                            <div className="space-y-2.5">
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Channel Store Name</label>
                                <input
                                  type="text"
                                  value={formStoreName}
                                  onChange={(e) => setFormStoreName(e.target.value)}
                                  placeholder="e.g. ABC Salon - Flipkart Center"
                                  className="w-full p-1.5 mt-0.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 font-medium"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500 uppercase">Merchant ID</label>
                                  <input
                                    type="text"
                                    value={formMerchantId}
                                    onChange={(e) => setFormMerchantId(e.target.value)}
                                    placeholder="e.g. MID-984213"
                                    className="w-full p-1.5 mt-0.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 font-mono"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-slate-500 uppercase">Secret Store Key</label>
                                  <input
                                    type="password"
                                    value={formApiKey}
                                    onChange={(e) => setFormApiKey(e.target.value)}
                                    placeholder="pk_live_..."
                                    className="w-full p-1.5 mt-0.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 font-mono"
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="flex space-x-2 pt-1">
                              <button
                                onClick={() => setShowConnectForm(null)}
                                className="flex-1 py-1.5 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-bold rounded-md transition-colors cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => handleConnect(item.id)}
                                disabled={isConnecting === item.id}
                                className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-md transition-colors shadow-sm cursor-pointer flex items-center justify-center space-x-1"
                              >
                                {isConnecting === item.id ? (
                                  <>
                                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                    <span>Linking...</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle className="h-3.5 w-3.5" />
                                    <span>Verify & Link</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: MARKETPLACE ORDERS LOG & PAYMENTS */}
        {activeTab === "orders" && (
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
            
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50/50">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Omni-Channel Customer Purchases</h3>
                <p className="text-xs text-slate-500 mt-1">Unified logs of transactions, payouts, delivery status, and payment schedules.</p>
              </div>
              <div className="flex items-center space-x-2 text-xs font-mono bg-indigo-50 text-indigo-700 border border-indigo-100 px-2.5 py-1 rounded-lg">
                <span className="font-bold">Gross Earnings:</span>
                <span className="font-extrabold">
                  ${marketplaceOrders.reduce((acc, o) => acc + o.amount, 0).toFixed(2)}
                </span>
              </div>
            </div>

            {marketplaceOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <h4 className="text-xs font-bold text-slate-700">No Orders Synchronized</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  Connect your Amazon, Flipkart, or Meesho seller hubs. You can also use the **Simulator** on the top right to mock live incoming customer webhooks!
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                      <th className="py-3 px-4">Order ID & Date</th>
                      <th className="py-3 px-4">Market Channel</th>
                      <th className="py-3 px-4">Product Details</th>
                      <th className="py-3 px-4">Buyer Customer</th>
                      <th className="py-3 px-4">Billing / Payments</th>
                      <th className="py-3 px-4">Payout Schedule</th>
                      <th className="py-3 px-4 text-right">Fulfillment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {marketplaceOrders.map((order) => {
                      const isPrepaid = order.paymentDetails.method.startsWith("Prepaid");
                      const payStatus = order.paymentDetails.status;
                      
                      return (
                        <tr key={order.id} className="text-xs hover:bg-slate-50/50 transition-colors">
                          {/* Order ID & Date */}
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-slate-800 block">{order.orderNumber}</span>
                            <span className="text-[10px] text-slate-400 mt-0.5 block font-mono">{order.date}</span>
                          </td>

                          {/* Channel Badge */}
                          <td className="py-3.5 px-4 font-mono">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              order.platform === "Amazon" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                              order.platform === "Flipkart" ? "bg-yellow-50 text-yellow-700 border border-yellow-100" :
                              "bg-pink-50 text-pink-700 border border-pink-100"
                            }`}>
                              {order.platform}
                            </span>
                          </td>

                          {/* Product */}
                          <td className="py-3.5 px-4">
                            <span className="font-semibold text-slate-800 block truncate max-w-[150px]">{order.productName}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">Quantity: {order.quantity} unit</span>
                          </td>

                          {/* Buyer */}
                          <td className="py-3.5 px-4">
                            <span className="font-semibold text-slate-800 block">{order.customerName}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">{order.customerEmail || "No email available"}</span>
                          </td>

                          {/* Billing & Payments */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-1">
                              <span className="font-bold text-slate-800 block">${order.amount.toFixed(2)}</span>
                              <span className="text-[10px] text-slate-400 block font-mono">Method: {order.paymentDetails.method}</span>
                              <span className={`inline-flex items-center text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                payStatus === "Settled" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                payStatus === "Escrow" ? "bg-indigo-50 text-indigo-700 border border-indigo-100" :
                                "bg-amber-50 text-amber-700 border border-amber-100"
                              }`}>
                                {payStatus}
                              </span>
                            </div>
                          </td>

                          {/* Payout Schedule */}
                          <td className="py-3.5 px-4">
                            {order.paymentDetails.transactionId ? (
                              <div className="space-y-0.5 font-mono text-[10px]">
                                <span className="text-slate-500 block truncate max-w-[120px]" title={order.paymentDetails.transactionId}>
                                  TXN: {order.paymentDetails.transactionId}
                                </span>
                                <span className="text-indigo-600 font-bold block flex items-center">
                                  <Calendar className="h-3 w-3 mr-1 text-indigo-500" />
                                  Payout: {order.paymentDetails.payoutScheduledDate}
                                </span>
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic">COD - Cash Collected on Delivery</span>
                            )}
                          </td>

                          {/* Fulfillment Status */}
                          <td className="py-3.5 px-4 text-right">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              order.status === "Delivered" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                              order.status === "Shipped" ? "bg-blue-50 text-blue-700 border border-blue-100" :
                              order.status === "Pending" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                              "bg-red-50 text-red-700 border border-red-100"
                            }`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: GOOGLE BUSINESS REVIEWS & REPLIES */}
        {activeTab === "reviews" && (
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-sm font-bold text-slate-800">Google Business Profile Reviews</h3>
              <p className="text-xs text-slate-500 mt-1">Manage, view, and respond directly to localized customer testimonials synchronized from Google Maps.</p>
            </div>

            {!gbpIntegration || !gbpIntegration.connected ? (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                  <Star className="h-6 w-6" />
                </div>
                <h4 className="text-xs font-bold text-slate-700 font-sans">Google Business Profile Unlinked</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  Please link your Google Business Profile under the **Connected Channels** tab to retrieve reviews and ratings.
                </p>
              </div>
            ) : gbpReviews.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-xs">
                No local reviews found for this business listing.
              </div>
            ) : (
              <div className="p-6 divide-y divide-slate-100 space-y-6">
                {gbpReviews.map((review) => (
                  <div key={review.id} className={`pt-6 first:pt-0 space-y-3.5 animate-fade-in`}>
                    
                    {/* Reviewer Meta */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 bg-slate-100 rounded-full flex items-center justify-center font-bold text-xs text-slate-600">
                          {review.author.charAt(0)}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">{review.author}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">Date: {review.date}</span>
                        </div>
                      </div>

                      {/* Stars */}
                      <div className="flex items-center space-x-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-4 w-4 ${
                              idx < review.rating ? "text-amber-400 fill-amber-400" : "text-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Review Text */}
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                      "{review.comment}"
                    </p>

                    {/* Reply Section */}
                    <div className="pl-6 border-l-2 border-indigo-100 space-y-2">
                      {review.reply ? (
                        <div className="bg-indigo-50/50 p-3 rounded-lg border border-indigo-100/50 text-xs">
                          <span className="text-[10px] text-indigo-700 font-bold block uppercase tracking-wider font-mono">
                            Business Owner Reply:
                          </span>
                          <p className="text-slate-700 mt-1 italic leading-relaxed">
                            "{review.reply}"
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <textarea
                            rows={2}
                            value={replyInputs[review.id] || ""}
                            onChange={(e) => setReplyInputs((prev) => ({ ...prev, [review.id]: e.target.value }))}
                            placeholder="Type owner response... e.g. 'Thank you so much for the feedback! We look forward to serving you again.'"
                            className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
                          />
                          <div className="flex justify-end">
                            <button
                              onClick={() => handleReplyReview(review.id)}
                              disabled={isSubmittingReply === review.id}
                              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center space-x-1.5 cursor-pointer"
                            >
                              {isSubmittingReply === review.id ? (
                                <>
                                  <RefreshCw className="h-3 w-3 animate-spin" />
                                  <span>Replying...</span>
                                </>
                              ) : (
                                <>
                                  <MessageSquare className="h-3.5 w-3.5" />
                                  <span>Submit Owner Reply</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
