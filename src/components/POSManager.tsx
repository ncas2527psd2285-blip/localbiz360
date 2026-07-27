import React, { useState, useEffect, useMemo } from "react";
import { TenantBusiness, InventoryItem, Customer, Invoice, InvoiceItem } from "../types";
import {
  ShoppingCart,
  QrCode,
  CreditCard,
  DollarSign,
  Search,
  Plus,
  Minus,
  Trash2,
  Receipt,
  User,
  Ticket,
  Printer,
  CheckCircle,
  TrendingUp,
  Tag,
  Percent,
  X,
  Sparkles,
  ArrowRight,
  RotateCcw
} from "lucide-react";

interface POSManagerProps {
  tenant: TenantBusiness;
  onRefresh: () => void;
}

export default function POSManager({ tenant, onRefresh }: POSManagerProps) {
  const [productQuery, setProductQuery] = useState("");
  const [cart, setCart] = useState<{ item: InventoryItem; quantity: number }[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [couponCodeInput, setCouponCodeInput] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  
  // Payment States
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "Card" | "UPI">("Cash");
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<Invoice | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // Return Processing States
  const [showReturnsPanel, setShowReturnsPanel] = useState(false);
  const [returnInvoiceId, setReturnInvoiceId] = useState("");
  const [returnError, setReturnError] = useState<string | null>(null);
  const [returnSuccess, setReturnSuccess] = useState<string | null>(null);

  // Sound chime helper for POS complete using Web Audio API
  const playPOSChime = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.warn("Web Audio API blocked:", e);
    }
  };

  // Safe Fallbacks
  const inventory = tenant.inventory || [];
  const customers = tenant.customers || [];
  const coupons = tenant.coupons || [];

  // Filter Inventory based on query
  const filteredProducts = useMemo(() => {
    return inventory.filter(p => p.name.toLowerCase().includes(productQuery.toLowerCase()));
  }, [inventory, productQuery]);

  // Selected customer model
  const activeCustomer = useMemo(() => {
    return customers.find(c => c.id === selectedCustomerId) || null;
  }, [customers, selectedCustomerId]);

  // Cart math
  const cartSubtotal = useMemo(() => {
    return cart.reduce((acc, entry) => acc + (entry.item.price * entry.quantity), 0);
  }, [cart]);

  // Discount computation
  const discountAmount = useMemo(() => {
    if (!appliedCouponCode) return 0;
    const foundCoup = coupons.find(c => c.code === appliedCouponCode && c.status === "Active");
    if (!foundCoup) return 0;

    if (foundCoup.minOrderValue && cartSubtotal < foundCoup.minOrderValue) {
      return 0; // Does not qualify
    }

    if (foundCoup.discountType === "Percentage") {
      return (cartSubtotal * foundCoup.discountValue) / 100;
    } else {
      return Math.min(foundCoup.discountValue, cartSubtotal);
    }
  }, [coupons, appliedCouponCode, cartSubtotal]);

  const gstRate = 0.18; // Standard GST (18%)
  const gstAmount = useMemo(() => {
    const taxableAmount = Math.max(0, cartSubtotal - discountAmount);
    return taxableAmount * gstRate;
  }, [cartSubtotal, discountAmount]);

  const cartTotal = useMemo(() => {
    const taxableAmount = Math.max(0, cartSubtotal - discountAmount);
    return taxableAmount + gstAmount;
  }, [cartSubtotal, discountAmount, gstAmount]);

  // Cart operations
  const addToCart = (product: InventoryItem) => {
    if (product.quantity <= 0) {
      alert("Product is out of stock! Refill inventory first.");
      return;
    }
    setCart(prev => {
      const existing = prev.find(entry => entry.item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.quantity) {
          alert(`Insufficient physical stock remaining (${product.quantity} total).`);
          return prev;
        }
        return prev.map(entry =>
          entry.item.id === product.id ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }
      return [...prev, { item: product, quantity: 1 }];
    });
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart(prev => {
      const entry = prev.find(e => e.item.id === productId);
      if (!entry) return prev;
      
      const newQty = entry.quantity + delta;
      if (newQty <= 0) {
        return prev.filter(e => e.item.id !== productId);
      }

      if (delta > 0 && newQty > entry.item.quantity) {
        alert(`Insufficient physical stock (${entry.item.quantity} units available).`);
        return prev;
      }

      return prev.map(e => e.item.id === productId ? { ...e, quantity: newQty } : e);
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(e => e.item.id !== productId));
  };

  // Apply Discount Voucher Coupon
  const handleApplyCoupon = () => {
    if (!couponCodeInput.trim()) return;
    const match = coupons.find(c => c.code.toUpperCase() === couponCodeInput.toUpperCase().trim() && c.status === "Active");
    
    if (match) {
      if (match.minOrderValue && cartSubtotal < match.minOrderValue) {
        alert(`This promo code requires a minimum purchase of $${match.minOrderValue}.`);
        return;
      }
      setAppliedCouponCode(match.code);
      setCouponCodeInput("");
    } else {
      alert("Invalid or Expired Promo Code.");
    }
  };

  // Action: Complete checkout and call API
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsProcessingCheckout(true);

    try {
      const res = await fetch("/api/pos/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": tenant.id,
        },
        body: JSON.stringify({
          customerId: selectedCustomerId || undefined,
          items: cart.map(entry => ({
            id: entry.item.id,
            name: entry.item.name,
            price: entry.item.price,
            quantity: entry.quantity
          })),
          discount: discountAmount,
          taxRate: 18, // 18% GST
          paymentMethod: paymentMethod === "UPI" ? "UPI" : paymentMethod === "Card" ? "Card" : "Cash"
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setCheckoutResult(data.invoice);
        playPOSChime();
        setCart([]);
        setAppliedCouponCode(null);
        setSelectedCustomerId("");
        setShowReceiptModal(true);
        onRefresh();
      } else {
        const err = await res.json();
        alert(err.error || "Checkout transaction rejected.");
      }
    } catch (e) {
      console.error(e);
      alert("Network exception processing transaction.");
    } finally {
      setIsProcessingCheckout(false);
    }
  };

  // Action: Process sales return
  const handleProcessReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnInvoiceId) return;

    setReturnError(null);
    setReturnSuccess(null);

    try {
      const res = await fetch(`/api/pos/returns/${returnInvoiceId}`, {
        method: "POST",
        headers: {
          "x-business-id": tenant.id,
        }
      });

      if (res.ok) {
        const data = await res.json();
        setReturnSuccess(data.message || "Invoice successfully returned. Stock replenished and credit note issued.");
        setReturnInvoiceId("");
        onRefresh();
      } else {
        const data = await res.json();
        setReturnError(data.error || "Invoice not found or already returned.");
      }
    } catch (err) {
      setReturnError("Connection failed.");
    }
  };

  return (
    <div id="pos-manager-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* LEFT AREA: Catalog Selection (7 Columns) */}
      <div className="lg:col-span-7 space-y-4">
        
        {/* Search header & Return Panel Switch */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search products by SKU or name..."
              value={productQuery}
              onChange={(e) => setProductQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 w-full text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <button
            onClick={() => {
              setShowReturnsPanel(!showReturnsPanel);
              setReturnSuccess(null);
              setReturnError(null);
            }}
            className="w-full sm:w-auto px-4 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 cursor-pointer shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{showReturnsPanel ? "Open Store POS" : "Process Sales Returns"}</span>
          </button>
        </div>

        {/* RETURNS PROCESSING PANEL */}
        {showReturnsPanel ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm animate-fade-in">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-800 flex items-center">
                <RotateCcw className="h-4 w-4 text-red-500 mr-1.5" />
                Durable Returns & Credit Note Desk
              </h3>
              <p className="text-xs text-slate-500">
                Provide invoice sequence sequence codes below to refund customer transactions, replenish physical stock levels, and log client credits.
              </p>
            </div>

            {returnSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-lg font-bold">
                {returnSuccess}
              </div>
            )}
            {returnError && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-800 text-xs rounded-lg font-bold">
                {returnError}
              </div>
            )}

            <form onSubmit={handleProcessReturn} className="flex gap-2.5">
              <input
                type="text"
                required
                placeholder="e.g. INV-984021"
                value={returnInvoiceId}
                onChange={(e) => setReturnInvoiceId(e.target.value)}
                className="flex-1 p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-mono font-bold uppercase"
              />
              <button
                type="submit"
                className="px-5 py-2 bg-slate-900 hover:bg-red-600 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
              >
                Verify & Terminate Bill
              </button>
            </form>
          </div>
        ) : (
          /* PRODUCT GRID CATALOG */
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredProducts.map((p) => {
              const isLow = p.quantity <= p.lowStockLevel;
              const isOut = p.quantity <= 0;
              const hasImg = p.images && p.images.length > 0;
              
              return (
                <div
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className={`bg-white p-3.5 border rounded-xl shadow-sm hover:shadow-md hover:border-indigo-400 transition-all flex flex-col justify-between space-y-2.5 cursor-pointer relative group ${
                    isOut ? "opacity-50 pointer-events-none bg-slate-50" : ""
                  }`}
                >
                  {/* Product Image Thumbnail */}
                  <div className="w-full h-28 rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center border border-slate-100 relative shrink-0">
                    {hasImg ? (
                      <img
                        src={p.images![0]}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <Tag className="h-8 w-8 text-slate-300" />
                    )}
                    {p.discountPrice && (
                      <span className="absolute top-1.5 right-1.5 bg-rose-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-2xs">
                        Sale
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors line-clamp-2 pr-1" title={p.name}>
                        {p.name}
                      </h4>
                      <span className="text-xs font-black text-slate-900 font-mono shrink-0">${p.price.toFixed(2)}</span>
                    </div>

                    <p className="text-[10px] text-slate-400 font-mono">Supplier: {p.supplier}</p>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[10px] font-mono">
                    <span className="text-slate-400">Stock level:</span>
                    {isOut ? (
                      <span className="text-red-600 font-bold uppercase">Sold Out</span>
                    ) : (
                      <span className={`font-bold ${isLow ? "text-amber-600" : "text-slate-700"}`}>
                        {p.quantity} left
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* RIGHT AREA: Active Cart & Total Invoicing Panel (5 Columns) */}
      <div className="lg:col-span-5 space-y-4">
        
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full justify-between">
          
          {/* Panel Header */}
          <div className="p-4 bg-slate-50 border-b border-slate-150 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-4.5 w-4.5 text-indigo-600" />
              <span className="text-xs font-bold text-slate-800">POS Sales Register Cart</span>
            </div>
            <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 font-bold px-2 py-0.5 rounded font-mono">
              {cart.reduce((sum, c) => sum + c.quantity, 0)} Items
            </span>
          </div>

          {/* Customer Selection & Discount codes */}
          <div className="p-4 border-b border-slate-150 space-y-3.5 bg-slate-50/50">
            {/* Customer Linker */}
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center">
                <User className="h-3 w-3 mr-1 text-slate-400" />
                Assign Registered Customer
              </label>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full mt-1 p-2 text-xs bg-white border border-slate-250 rounded-lg focus:outline-none"
              >
                <option value="">-- Guest Customer Checkout --</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Pts: {c.loyaltyPoints || 0})
                  </option>
                ))}
              </select>
            </div>

            {/* Loyalty details */}
            {activeCustomer && (
              <div className="p-2.5 bg-indigo-50/50 border border-indigo-100 rounded-lg text-xs space-y-1">
                <p className="text-slate-700 font-medium">
                  Linked Customer: <strong className="text-slate-900 font-bold">{activeCustomer.name}</strong>
                </p>
                <p className="text-[10px] text-slate-500 font-mono">
                  Points Earned: {activeCustomer.loyaltyPoints || 0} • Phone: {activeCustomer.phone}
                </p>
              </div>
            )}

            {/* Voucher apply */}
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center">
                <Ticket className="h-3 w-3 mr-1 text-slate-400" />
                Redeem Discount Voucher Coupon
              </label>
              <div className="flex gap-1.5 mt-1">
                <input
                  type="text"
                  placeholder="e.g. MONSOON20"
                  value={couponCodeInput}
                  onChange={(e) => setCouponCodeInput(e.target.value)}
                  className="flex-1 p-1.5 text-xs bg-white border border-slate-250 rounded-lg focus:outline-none font-mono uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
                >
                  Apply
                </button>
              </div>

              {appliedCouponCode && (
                <div className="mt-2 flex items-center justify-between text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-1 rounded">
                  <span className="flex items-center font-bold">
                    <Tag className="h-3 w-3 mr-1 text-emerald-500" />
                    Code '{appliedCouponCode}' applied!
                  </span>
                  <button
                    onClick={() => setAppliedCouponCode(null)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto max-h-56 divide-y divide-slate-100">
            {cart.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs italic flex flex-col items-center justify-center space-y-2">
                <ShoppingCart className="h-8 w-8 text-slate-300" />
                <span>Sales basket is empty. Click products on the left catalog grid.</span>
              </div>
            ) : (
              cart.map(entry => (
                <div key={entry.item.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50/50">
                  <div className="flex items-center space-x-2 flex-1 pr-2 min-w-0">
                    {entry.item.images && entry.item.images.length > 0 ? (
                      <img src={entry.item.images[0]} alt={entry.item.name} className="h-8 w-8 object-cover rounded-md border border-slate-200 shrink-0" />
                    ) : (
                      <div className="h-8 w-8 rounded-md bg-slate-100 flex items-center justify-center text-slate-400 shrink-0 border border-slate-100">
                        <Tag className="h-3.5 w-3.5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold text-slate-800 block truncate" title={entry.item.name}>
                        {entry.item.name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">${entry.item.price.toFixed(2)} / unit</span>
                    </div>
                  </div>

                  {/* Quantity Actions */}
                  <div className="flex items-center space-x-2.5">
                    <button
                      onClick={() => updateCartQuantity(entry.item.id, -1)}
                      className="h-6 w-6 rounded border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-600 font-bold cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="font-bold font-mono text-slate-800">{entry.quantity}</span>
                    <button
                      onClick={() => updateCartQuantity(entry.item.id, 1)}
                      className="h-6 w-6 rounded border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-600 font-bold cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    
                    <button
                      onClick={() => removeFromCart(entry.item.id)}
                      className="text-slate-400 hover:text-red-600 h-6 w-6 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Invoice Summary and Checkout Actions */}
          <div className="p-4 border-t border-slate-200 bg-slate-50/80 space-y-4">
            
            <div className="space-y-1.5 text-xs text-slate-600 font-medium border-b border-slate-150 pb-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-mono text-slate-800">${cartSubtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount:</span>
                  <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>GST (18% Output SGST/CGST):</span>
                <span className="font-mono text-slate-800">${gstAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-slate-900 pt-1 border-t border-dashed border-slate-200">
                <span>Gross Payable Total:</span>
                <span className="font-mono text-lg text-indigo-700">${cartTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setPaymentMethod("Cash")}
                className={`py-1.5 text-xs font-bold rounded-lg border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  paymentMethod === "Cash"
                    ? "bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm"
                    : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}
              >
                <DollarSign className="h-4 w-4" />
                <span>Cash Drawer</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("Card")}
                className={`py-1.5 text-xs font-bold rounded-lg border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  paymentMethod === "Card"
                    ? "bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm"
                    : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}
              >
                <CreditCard className="h-4 w-4" />
                <span>Card Terminal</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("UPI")}
                className={`py-1.5 text-xs font-bold rounded-lg border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  paymentMethod === "UPI"
                    ? "bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm"
                    : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}
              >
                <QrCode className="h-4 w-4" />
                <span>UPI Dynamic QR</span>
              </button>
            </div>

            {/* UPI QR Code helper simulation */}
            {paymentMethod === "UPI" && cart.length > 0 && (
              <div className="bg-indigo-950 text-white rounded-xl p-3.5 border border-indigo-800 space-y-3.5 text-center animate-fade-in">
                <p className="text-[10px] font-mono font-bold tracking-widest text-indigo-300 uppercase leading-none">Instant QR UPI Settlement Gate</p>
                <div className="flex justify-center">
                  {/* Styled mock vector QR code container */}
                  <div className="h-28 w-28 bg-white rounded-lg p-2 flex items-center justify-center shadow">
                    <QrCode className="h-24 w-24 text-slate-900" />
                  </div>
                </div>
                <div className="space-y-1 text-[11px] leading-tight text-indigo-200">
                  <p className="font-bold">Scan to settle exactly ${cartTotal.toFixed(2)}</p>
                  <p className="text-[9px] text-indigo-400 font-mono">ID: upi@localbiz360.{tenant.id}</p>
                </div>
              </div>
            )}

            {/* Trigger Checkout Button */}
            <button
              onClick={handleCheckout}
              disabled={cart.length === 0 || isProcessingCheckout}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-sm font-extrabold rounded-xl shadow-sm transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <CheckCircle className="h-5 w-5" />
              <span>
                {isProcessingCheckout ? "Processing Transaction..." : `Checkout & Issue Receipt ($${cartTotal.toFixed(2)})`}
              </span>
            </button>
          </div>

        </div>

      </div>

      {/* MODAL: Thermal receipt visual preview */}
      {showReceiptModal && checkoutResult && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col justify-between max-h-[90vh]">
            
            {/* Header Banner */}
            <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0">
              <span className="text-xs font-bold tracking-widest uppercase font-mono">Invoice Settlement Complete</span>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Print Layout container */}
            <div className="p-6 overflow-y-auto space-y-4 font-mono text-[11px] text-slate-700 leading-normal border-b">
              
              <div className="text-center space-y-1">
                <h2 className="text-base font-black text-slate-900 font-sans">{tenant.name}</h2>
                <p className="text-[10px] text-slate-500 leading-none">OMNI-CHANNEL CLOUD POS</p>
                {tenant.gstNumber && <p className="text-[9px] text-slate-400 font-bold mt-1">GSTIN: {tenant.gstNumber}</p>}
                {tenant.phone && <p className="text-[9px] text-slate-400">Ph: {tenant.phone}</p>}
              </div>

              <hr className="border-dashed border-slate-200" />

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>BILL SEQUENCE:</span>
                  <span className="font-bold text-slate-900">{checkoutResult.invoiceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>TRANSACTION DATE:</span>
                  <span>{checkoutResult.date}</span>
                </div>
                <div className="flex justify-between">
                  <span>CUSTOMER:</span>
                  <span className="font-bold truncate max-w-[120px]">{checkoutResult.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>PAY METHOD:</span>
                  <span>{checkoutResult.paymentMethod}</span>
                </div>
              </div>

              <hr className="border-dashed border-slate-200" />

              {/* Items Table */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-12 font-bold text-slate-900">
                  <span className="col-span-6">ITEM</span>
                  <span className="col-span-2 text-center">QTY</span>
                  <span className="col-span-4 text-right">TOTAL</span>
                </div>
                {checkoutResult.items.map((it, i) => (
                  <div key={i} className="grid grid-cols-12 text-slate-600">
                    <span className="col-span-6 truncate" title={it.name}>{it.name}</span>
                    <span className="col-span-2 text-center">{it.quantity}</span>
                    <span className="col-span-4 text-right">${(it.price * it.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <hr className="border-dashed border-slate-200" />

              {/* Totals block */}
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>TAXABLE AMT:</span>
                  <span>${(checkoutResult.total / (1 + (checkoutResult.taxRate / 100))).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST OUTPUT ({checkoutResult.taxRate}%):</span>
                  <span>${(checkoutResult.total - (checkoutResult.total / (1 + (checkoutResult.taxRate / 100)))).toFixed(2)}</span>
                </div>
                {checkoutResult.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>COUPON REBATE:</span>
                    <span>-${checkoutResult.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-slate-950 text-xs border-t border-dashed pt-1">
                  <span>TOTAL SETTLED:</span>
                  <span>${checkoutResult.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-center pt-4 space-y-1.5 text-[10px] text-slate-400">
                <p className="font-sans italic leading-none">Thank you for your business!</p>
                <p className="leading-none">Powering Local Retail Growth • LocalBiz360</p>
              </div>

            </div>

            {/* Print Modal Footer */}
            <div className="p-4 bg-slate-50 flex items-center justify-between shrink-0 gap-3">
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-2 border border-slate-200 hover:bg-slate-100 rounded-lg text-xs font-bold text-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>Print Invoice</span>
              </button>

              <button
                onClick={() => setShowReceiptModal(false)}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center justify-center cursor-pointer shadow"
              >
                <span>Done</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
