import React, { useState, useEffect } from "react";
import { TenantBusiness, InventoryItem } from "../types";
import { 
  Store, 
  ShoppingBag, 
  Search, 
  ShoppingCart, 
  Trash2, 
  ChevronRight, 
  Plus, 
  Minus, 
  Sparkles, 
  User, 
  MapPin, 
  CreditCard, 
  Clock, 
  Star, 
  Truck, 
  MessageSquare, 
  CheckCircle, 
  SearchCode, 
  CornerDownRight, 
  ArrowLeft,
  X,
  Heart,
  BriefcaseMedical,
  Scissors,
  Banana,
  Utensils,
  Phone,
  Mail
} from "lucide-react";
import { THEMES } from "./WebsiteBuilder";

export default function CustomerStorefront() {
  const [stores, setStores] = useState<any[]>([]);
  const [selectedStore, setSelectedStore] = useState<any | null>(null);
  const [products, setProducts] = useState<InventoryItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<{ product: InventoryItem; quantity: number }[]>([]);
  
  // Checkout & Customer State
  const [currentCustomer, setCurrentCustomer] = useState<any | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authType, setAuthType] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authAddress, setAuthAddress] = useState("");

  // Checkout inputs
  const [shipName, setShipName] = useState("");
  const [shipEmail, setShipEmail] = useState("");
  const [shipPhone, setShipPhone] = useState("");
  const [shipAddress, setShipAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [deliveryMethod, setDeliveryMethod] = useState("Standard Delivery");
  const [couponCode, setCouponCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  // Views & Checkout modals
  const [showCart, setShowCart] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<any | null>(null);

  // Wishlist & Reviews
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Tracking Orders
  const [trackingEmail, setTrackingEmail] = useState("");
  const [trackedOrders, setTrackedOrders] = useState<any[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [showTracking, setShowTracking] = useState(false);

  // Load all public stores
  const loadStores = async () => {
    try {
      const res = await fetch("/api/public/stores");
      if (res.ok) {
        const data = await res.json();
        setStores(data || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadStores();
  }, []);

  // Set default shipping fields when customer logs in
  useEffect(() => {
    if (currentCustomer) {
      setShipName(currentCustomer.name || "");
      setShipEmail(currentCustomer.email || "");
      setShipPhone(currentCustomer.phone || "");
      setShipAddress(currentCustomer.address || "");
    }
  }, [currentCustomer]);

  // Load store specific details (products, settings, etc.)
  const enterStore = async (store: any) => {
    try {
      const res = await fetch(`/api/public/stores/${store.id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedStore(data.store);
        // Exclude products with Hidden status
        const activeProducts = (data.products || []).filter((p: any) => p.status !== "Hidden");
        setProducts(activeProducts);
        setSelectedCategory("All");
        setSearchQuery("");
        setCart([]);
        setAppliedDiscount(0);
        setCouponCode("");
        setCouponSuccess("");
        setCouponError("");
        setIsCheckingOut(false);
        setOrderSuccess(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Cart Handlers
  const addToCart = (product: InventoryItem) => {
    const existing = cart.find((item) => item.product.id === product.id);
    if (existing) {
      setCart(
        cart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateCartQty = (productId: string, delta: number) => {
    const item = cart.find((c) => c.product.id === productId);
    if (!item) return;

    const nextQty = item.quantity + delta;
    if (nextQty <= 0) {
      setCart(cart.filter((c) => c.product.id !== productId));
    } else {
      setCart(
        cart.map((c) =>
          c.product.id === productId ? { ...c, quantity: nextQty } : c
        )
      );
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((c) => c.product.id !== productId));
  };

  // Toggle wishlist
  const toggleWishlist = (productId: string) => {
    if (wishlist.includes(productId)) {
      setWishlist(wishlist.filter((id) => id !== productId));
    } else {
      setWishlist([...wishlist, productId]);
    }
  };

  // Coupon handling
  const applyCoupon = () => {
    setCouponError("");
    setCouponSuccess("");
    setAppliedDiscount(0);

    if (!couponCode) {
      setCouponError("Please enter a coupon code");
      return;
    }

    // Standard fallback coupons, plus look at selectedStore coupons if any
    const codeUpper = couponCode.toUpperCase().trim();
    const storeCoupons = selectedStore?.coupons || [];

    const matchedCoupon = storeCoupons.find((c: any) => c.code.toUpperCase() === codeUpper && c.status === "Active") 
      || (codeUpper === "WELCOME10" ? { discountType: "Percentage", discountValue: 10, minOrderValue: 20 } : null)
      || (codeUpper === "FRESHDEAL" ? { discountType: "FixedAmount", discountValue: 5, minOrderValue: 15 } : null)
      || (codeUpper === "BOGO" ? { discountType: "Percentage", discountValue: 50, minOrderValue: 40 } : null)
      || (codeUpper === "FREESHIP" ? { discountType: "Percentage", discountValue: 100, minOrderValue: 10 } : null); // Free shipping mapped as a direct discount here

    if (!matchedCoupon) {
      setCouponError("Invalid coupon code or expired.");
      return;
    }

    const sub = getCartSubtotal();
    if (matchedCoupon.minOrderValue && sub < matchedCoupon.minOrderValue) {
      setCouponError(`Min order of $${matchedCoupon.minOrderValue} required for this coupon.`);
      return;
    }

    let discount = 0;
    if (matchedCoupon.discountType === "Percentage" || matchedCoupon.discountType === "PercentageDiscount") {
      discount = (sub * matchedCoupon.discountValue) / 100;
    } else {
      discount = matchedCoupon.discountValue;
    }

    setAppliedDiscount(Number(discount.toFixed(2)));
    setCouponSuccess(`Coupon "${codeUpper}" applied! Saving $${discount.toFixed(2)}`);
  };

  // Calculations
  const getCartSubtotal = () => {
    return cart.reduce((acc, item) => {
      // support discount price
      const price = item.product.discountPrice || item.product.price;
      return acc + price * item.quantity;
    }, 0);
  };

  const getShippingCharges = () => {
    if (deliveryMethod === "Store Pickup" || appliedDiscount === getCartSubtotal()) return 0;
    // Base delivery charge on store setting or default to $5.00
    const baseCharges = products.find(p => p.deliveryCharges !== undefined)?.deliveryCharges || 5.00;
    return deliveryMethod === "Express Courier" ? baseCharges + 8.50 : baseCharges;
  };

  const getGstTax = () => {
    const sub = getCartSubtotal() - appliedDiscount;
    return sub * 0.05; // 5% flat GST simulation
  };

  const getGrandTotal = () => {
    const total = getCartSubtotal() - appliedDiscount + getShippingCharges() + getGstTax();
    return Math.max(0, total);
  };

  // Checkout submit
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipName || !shipEmail || !shipAddress) {
      alert("Please fill in shipping name, email, and address.");
      return;
    }

    try {
      const orderItems = cart.map((c) => ({
        name: c.product.name,
        price: c.product.discountPrice || c.product.price,
        quantity: c.quantity,
      }));

      const payload = {
        customerName: shipName,
        customerEmail: shipEmail,
        customerPhone: shipPhone,
        items: orderItems,
        totalAmount: getGrandTotal(),
        paymentMethod: `${paymentMethod} (${deliveryMethod})`,
        shippingAddress: shipAddress,
        couponCode: couponCode || undefined,
      };

      const res = await fetch(`/api/public/stores/${selectedStore.id}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setOrderSuccess(data.order);
        setCart([]);
        setAppliedDiscount(0);
        setCouponCode("");
        setCouponSuccess("");
        setIsCheckingOut(false);
      } else {
        const err = await res.json();
        alert(err.error || "Order checkout failed.");
      }
    } catch (err) {
      console.error(err);
      alert("Error finalizing checkout.");
    }
  };

  // Register Customer
  const handleRegisterCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword || !authName) {
      alert("Please fill in name, email, and password.");
      return;
    }

    try {
      const res = await fetch(`/api/public/stores/${selectedStore.id}/customers/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: authName,
          email: authEmail,
          password: authPassword,
          phone: authPhone,
          address: authAddress,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentCustomer(data.customer);
        setShowAuthModal(false);
        // Clear auth inputs
        setAuthName("");
        setAuthEmail("");
        setAuthPassword("");
        setAuthPhone("");
        setAuthAddress("");
      } else {
        const err = await res.json();
        alert(err.error || "Registration failed.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Login Customer
  const handleLoginCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      alert("Please enter email and password.");
      return;
    }

    try {
      const res = await fetch(`/api/public/stores/${selectedStore.id}/customers/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentCustomer(data.customer);
        setShowAuthModal(false);
        setAuthEmail("");
        setAuthPassword("");
      } else {
        const err = await res.json();
        alert(err.error || "Invalid credentials.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Review
  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName || !reviewComment) {
      alert("Please enter your name and review details.");
      return;
    }

    setIsSubmittingReview(true);
    try {
      const res = await fetch(`/api/public/stores/${selectedStore.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: reviewName,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });

      if (res.ok) {
        alert("Thank you! Your review has been published on our Google Business Profile integration!");
        setReviewName("");
        setReviewComment("");
        setReviewRating(5);
        // Reload store reviews instantly
        enterStore(selectedStore);
      } else {
        alert("Failed to submit review.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Track Orders
  const handleTrackOrders = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingEmail) return;

    setIsTracking(true);
    try {
      // Fetch all marketplace orders for this tenant and filter by customer email
      const res = await fetch(`/api/public/stores/${selectedStore.id}`);
      if (res.ok) {
        const data = await res.json();
        const allOrders = data.store.marketplaceOrders || [];
        const matching = allOrders.filter(
          (o: any) => o.customerEmail?.toLowerCase() === trackingEmail.toLowerCase().trim()
        );
        setTrackedOrders(matching);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTracking(false);
    }
  };

  // Theme metadata resolver
  const matchedTheme = selectedStore ? (THEMES.find((t) => t.id === selectedStore.websiteSettings?.themeId) || THEMES[0]) : THEMES[0];
  const themePrimaryColor = matchedTheme.primary;
  const storeSettings = selectedStore?.websiteSettings || {};

  // Extract category list
  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category || "General").filter(Boolean)))];

  // Filter products
  const filteredProducts = products.filter((p) => {
    const categoryMatch = selectedCategory === "All" || (p.category || "General") === selectedCategory;
    const searchMatch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        (p.description || "").toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && searchMatch;
  });

  return (
    <div id="customer-shopping-gateway" className="min-h-screen bg-slate-50 flex flex-col">
      
      {/* 1. SHOPPING MALL HUB - LANDING PAGE */}
      {!selectedStore ? (
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 flex-1 w-full animate-fade-in">
          
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-700 text-xs font-bold">
              <Sparkles className="h-4 w-4 text-indigo-500" />
              <span>Explore E-Commerce Storefronts</span>
            </div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">LocalBiz360 Shopping Mall</h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Step inside and purchase directly from local independent stores. Toggle between multiple customized business themes live. See your order sync instantly!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stores.map((st) => {
              const stSettings = st.websiteSettings || {};
              const stTheme = THEMES.find((t) => t.id === stSettings.themeId) || THEMES[0];
              
              return (
                <div 
                  key={st.id} 
                  className="bg-white border border-slate-200 hover:border-indigo-400 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div className="h-28 bg-slate-100 relative overflow-hidden">
                    <img 
                      referrerPolicy="no-referrer"
                      src={stSettings.bannerUrl || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=400&q=80"} 
                      alt={st.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-2.5 py-1 rounded-md text-[10px] font-bold text-slate-800 flex items-center space-x-1">
                      {st.type === "Beauty Salon" && <Scissors className="h-3 w-3 text-pink-600" />}
                      {st.type === "Medical Clinic" && <BriefcaseMedical className="h-3 w-3 text-teal-600" />}
                      {st.type === "Grocery Store" && <Banana className="h-3 w-3 text-green-600" />}
                      {st.type === "Custom Retail" && <Store className="h-3 w-3 text-indigo-600" />}
                      <span>{st.type}</span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center space-x-2.5 mb-3">
                        {stSettings.logoUrl || st.logoUrl ? (
                          <img 
                            referrerPolicy="no-referrer"
                            src={stSettings.logoUrl || st.logoUrl} 
                            alt="logo" 
                            className="h-8 w-8 rounded-lg object-cover border border-slate-100" 
                          />
                        ) : (
                          <div className="h-8 w-8 rounded-lg bg-indigo-500 text-white flex items-center justify-center font-bold text-xs" style={{ backgroundColor: stTheme.primary }}>
                            {st.name.charAt(0)}
                          </div>
                        )}
                        <h3 className="text-base font-bold text-slate-800 tracking-tight">{stSettings.storeName || st.name}</h3>
                      </div>
                      
                      <p className="text-xs text-slate-400 font-mono flex items-center mt-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 mr-1 shrink-0" />
                        <span className="truncate">{stSettings.locationMap || st.address || "Local Address"}</span>
                      </p>
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-4 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full uppercase tracking-wider font-mono">
                        Theme: {stTheme.name}
                      </span>
                      <button
                        onClick={() => enterStore(st)}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center space-x-1 cursor-pointer"
                      >
                        <span>Visit Store</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      ) : (
        
        /* 2. SPECIFIC STOREFRONT AREA */
        <div className={`flex-1 flex flex-col transition-all duration-300 ${matchedTheme.bg}`}>
          
          {/* Store Navigation Bar */}
          <header className="bg-white border-b border-slate-100 shadow-xs sticky top-0 z-30">
            <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
              
              {/* Left Logo / back to mall */}
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setSelectedStore(null)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors cursor-pointer"
                  title="Back to shopping mall"
                >
                  <ArrowLeft className="h-4.5 w-4.5" />
                </button>
                <div className="flex items-center space-x-2.5">
                  {storeSettings.logoUrl ? (
                    <img referrerPolicy="no-referrer" src={storeSettings.logoUrl} alt="Logo" className="h-8 w-8 rounded-lg object-cover" />
                  ) : (
                    <div className="h-8 w-8 rounded-lg text-white flex items-center justify-center font-bold text-xs shadow-xs" style={{ backgroundColor: themePrimaryColor }}>
                      {storeSettings.storeName?.charAt(0) || selectedStore.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h1 className="text-base font-black text-slate-800 tracking-tight leading-none">
                      {storeSettings.storeName || selectedStore.name}
                    </h1>
                    <span className="text-[10px] text-slate-400 font-mono tracking-wider font-bold">
                      {selectedStore.type}
                    </span>
                  </div>
                </div>
              </div>

              {/* Center Menu / Links */}
              <div className="hidden md:flex items-center space-x-6 text-xs font-bold text-slate-600">
                <button onClick={() => { setShowTracking(false); setIsCheckingOut(false); }} className="hover:opacity-80 cursor-pointer">Storefront</button>
                <button onClick={() => setShowTracking(true)} className="hover:opacity-80 cursor-pointer flex items-center">
                  <SearchCode className="h-4 w-4 mr-1 text-indigo-500" />
                  <span>Track Orders</span>
                </button>
                <button 
                  onClick={() => {
                    if (currentCustomer) {
                      if (window.confirm("Do you want to log out of your customer account?")) setCurrentCustomer(null);
                    } else {
                      setAuthType("login");
                      setShowAuthModal(true);
                    }
                  }} 
                  className="hover:opacity-80 flex items-center space-x-1 cursor-pointer"
                >
                  <User className="h-4 w-4" style={{ color: themePrimaryColor }} />
                  <span className="truncate max-w-[120px]">
                    {currentCustomer ? `Hi, ${currentCustomer.name.split(" ")[0]}` : "Client Account"}
                  </span>
                </button>
              </div>

              {/* Right shopping cart */}
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowCart(true)}
                  className="relative p-2 text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {cart.length > 0 && (
                    <span 
                      className="absolute -top-1 -right-1 text-white text-[10px] font-black h-4.5 w-4.5 rounded-full flex items-center justify-center shadow-xs"
                      style={{ backgroundColor: themePrimaryColor }}
                    >
                      {cart.reduce((sum, item) => sum + item.quantity, 0)}
                    </span>
                  )}
                </button>
              </div>

            </div>
          </header>

          {/* Banner Hero */}
          {!showTracking && !isCheckingOut && !orderSuccess && (
            <div className="relative h-48 md:h-60 bg-slate-900 overflow-hidden shrink-0">
              <img 
                referrerPolicy="no-referrer"
                src={storeSettings.bannerUrl || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80"} 
                alt="banner" 
                className="w-full h-full object-cover opacity-60" 
              />
              <div className="absolute inset-0 flex flex-col justify-center max-w-4xl mx-auto px-6 text-white space-y-2">
                <div className="inline-flex self-start items-center space-x-1.5 px-2.5 py-0.5 bg-white/20 backdrop-blur rounded-full text-white text-[10px] font-bold uppercase tracking-wider">
                  <span>Welcome Visitor</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-black tracking-tight drop-shadow-md">
                  {storeSettings.storeName || selectedStore.name}
                </h2>
                <p className="text-xs md:text-sm text-slate-100 max-w-lg leading-relaxed drop-shadow-xs font-sans">
                  {storeSettings.homepageBanner || "Welcome to our customized web storefront! Discover incredible savings and unique selections today."}
                </p>
              </div>
            </div>
          )}

          {/* Content Areas */}
          <div className="max-w-6xl mx-auto px-4 py-8 flex-1 w-full flex flex-col lg:flex-row gap-6">
            
            {/* 2A. STANDARD STORE CATALOG */}
            {!showTracking && !isCheckingOut && !orderSuccess && (
              <>
                {/* Catalog Grid (Left 8 cols) */}
                <div className="flex-1 space-y-6">
                  
                  {/* Category Slider & Search bar */}
                  <div className="bg-white p-4 border border-slate-200/80 rounded-xl shadow-xs flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex flex-wrap gap-1.5 items-center w-full md:w-auto">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            selectedCategory === cat 
                              ? "text-white shadow-xs" 
                              : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                          }`}
                          style={selectedCategory === cat ? { backgroundColor: themePrimaryColor } : {}}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    
                    <div className="relative w-full md:w-64">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        placeholder="Search items..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="block w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Products Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {filteredProducts.map((p) => {
                      const isFeatured = p.featured;
                      const hasDiscount = p.discountPrice && p.discountPrice < p.price;
                      
                      return (
                        <div key={p.id} className="bg-white border border-slate-200/70 rounded-2xl overflow-hidden shadow-xs hover:shadow-sm transition-all flex flex-col justify-between">
                          <div className="h-32 bg-slate-50 relative flex items-center justify-center">
                            {p.images && p.images[0] ? (
                              <img referrerPolicy="no-referrer" src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              <ShoppingBag className="h-8 w-8 text-slate-300" />
                            )}
                            
                            {/* Badges */}
                            <div className="absolute top-2 left-2 flex flex-col gap-1">
                              {isFeatured && (
                                <span className="bg-amber-100 text-amber-800 text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                                  Featured
                                </span>
                              )}
                              {p.trending && (
                                <span className="bg-rose-100 text-rose-800 text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                                  Trending
                                </span>
                              )}
                            </div>

                            {/* Wishlist Button */}
                            <button
                              onClick={() => toggleWishlist(p.id)}
                              className="absolute top-2 right-2 p-1.5 bg-white/80 hover:bg-white backdrop-blur rounded-full text-slate-500 hover:text-red-500 transition-colors"
                            >
                              <Heart className={`h-3.5 w-3.5 ${wishlist.includes(p.id) ? "fill-red-500 text-red-500" : ""}`} />
                            </button>

                            {/* Stock Indicator */}
                            <div className="absolute bottom-2 right-2 bg-slate-900/70 backdrop-blur px-1.5 py-0.5 rounded text-[8px] font-bold text-white font-mono">
                              {p.quantity === 0 ? "Out of Stock" : `${p.quantity} Left`}
                            </div>
                          </div>

                          <div className="p-4 flex-1 flex flex-col justify-between">
                            <div>
                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{p.category || "General"}</span>
                              <h3 className="text-xs font-bold text-slate-800 truncate mt-0.5">{p.name}</h3>
                              {p.description && (
                                <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                                  {p.description}
                                </p>
                              )}
                            </div>

                            <div className="mt-3.5 border-t border-slate-50 pt-2.5 flex items-center justify-between">
                              <div className="flex flex-col">
                                {hasDiscount ? (
                                  <>
                                    <span className="text-xs font-black text-slate-900 font-mono">${p.discountPrice?.toFixed(2)}</span>
                                    <span className="text-[9px] text-slate-400 line-through font-mono">${p.price.toFixed(2)}</span>
                                  </>
                                ) : (
                                  <span className="text-xs font-black text-slate-900 font-mono">${p.price.toFixed(2)}</span>
                                )}
                              </div>

                              <button
                                onClick={() => addToCart(p)}
                                disabled={p.quantity === 0}
                                className="px-2.5 py-1 text-white text-[10px] font-bold rounded-md cursor-pointer hover:opacity-90 disabled:bg-slate-200 disabled:text-slate-400"
                                style={p.quantity > 0 ? { backgroundColor: themePrimaryColor } : {}}
                              >
                                Add to Cart
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {filteredProducts.length === 0 && (
                      <div className="col-span-full bg-white border border-slate-100 rounded-xl p-8 text-center text-slate-400 space-y-2">
                        <ShoppingBag className="h-8 w-8 mx-auto text-slate-300" />
                        <p className="text-xs">No matching products found in this store.</p>
                      </div>
                    )}
                  </div>

                  {/* Customer Store Reviews & Star rating section */}
                  <div className="bg-white p-6 border border-slate-200/80 rounded-2xl shadow-xs space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h4 className="text-sm font-bold text-slate-800 flex items-center">
                        <MessageSquare className="h-4 w-4 mr-1.5 text-indigo-500" />
                        <span>Google Business Profile Customer Reviews</span>
                      </h4>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        <span className="text-xs font-bold text-slate-800">
                          {selectedStore.integrations?.find((i: any) => i.id === "google_business")?.rating || "4.8"} / 5
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Reviews submit form */}
                      <form onSubmit={handleAddReview} className="space-y-3.5 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                        <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Leave a Review</h5>
                        
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-1">Your Name</label>
                            <input
                              type="text"
                              value={reviewName}
                              onChange={(e) => setReviewName(e.target.value)}
                              className="block w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs"
                              placeholder="Reviewer Name"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-1">Rating</label>
                            <select
                              value={reviewRating}
                              onChange={(e) => setReviewRating(Number(e.target.value))}
                              className="block w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs"
                            >
                              <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
                              <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
                              <option value="3">⭐⭐⭐ (3 Stars)</option>
                              <option value="2">⭐⭐ (2 Stars)</option>
                              <option value="1">⭐ (1 Star)</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Comments</label>
                          <textarea
                            rows={2}
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            className="block w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs"
                            placeholder="Write your feedback..."
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={isSubmittingReview}
                          className="w-full py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                        >
                          {isSubmittingReview ? "Posting..." : "Submit Review"}
                        </button>
                      </form>

                      {/* Reviews list slider */}
                      <div className="space-y-3 max-h-[190px] overflow-y-auto pr-1">
                        {(selectedStore.integrations?.find((i: any) => i.id === "google_business")?.reviews || [
                          { author: "Arjun Verma", rating: 5, comment: "Exceptional speed and service quality. Highly recommend!", date: "2026-07-14" }
                        ]).map((rev: any) => (
                          <div key={rev.id} className="p-3 bg-white border border-slate-100 rounded-xl space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-700">{rev.author}</span>
                              <span className="text-[9px] text-slate-400 font-mono">{rev.date}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              {Array.from({ length: rev.rating }).map((_, idx) => (
                                <Star key={idx} className="h-3 w-3 fill-amber-400 text-amber-400" />
                              ))}
                            </div>
                            <p className="text-[11px] text-slate-500 italic">"{rev.comment}"</p>
                            {rev.reply && (
                              <div className="bg-indigo-50/50 p-2 rounded-lg border border-indigo-50 mt-2 text-[10px] text-slate-600">
                                <span className="font-bold text-indigo-700 flex items-center mb-0.5">
                                  <CornerDownRight className="h-3 w-3 mr-1" />
                                  <span>Response from Store:</span>
                                </span>
                                <span>{rev.reply}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                    </div>
                  </div>

                </div>

                {/* Info Sidebar (Right 4 cols) */}
                <div className="w-full lg:w-80 space-y-6">
                  
                  {/* About the business */}
                  <div className="bg-white p-5 border border-slate-200/80 rounded-2xl shadow-xs space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Our Store Story</h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-sans">
                      {storeSettings.aboutUs || `Welcome to our storefront! We have been proudly serving local residents with high quality offerings in the ${selectedStore.type} sector.`}
                    </p>
                  </div>

                  {/* Opening hours & Location maps */}
                  <div className="bg-white p-5 border border-slate-200/80 rounded-2xl shadow-xs space-y-4 text-xs text-slate-600">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Store Coordinates</h4>
                    
                    <div className="space-y-1.5">
                      <h5 className="font-bold text-slate-800 flex items-center">
                        <Clock className="h-4 w-4 text-slate-400 mr-1.5 shrink-0" />
                        <span>Hours of Operation</span>
                      </h5>
                      <p className="text-[11px] text-slate-500 pl-5 leading-relaxed">
                        {storeSettings.businessHours || "Monday - Saturday: 9:00 AM - 8:00 PM"}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <h5 className="font-bold text-slate-800 flex items-center">
                        <MapPin className="h-4 w-4 text-slate-400 mr-1.5 shrink-0" />
                        <span>Store Location Map</span>
                      </h5>
                      <p className="text-[11px] text-slate-500 pl-5 leading-relaxed">
                        {storeSettings.locationMap || selectedStore.address || "Main Plaza, NY"}
                      </p>
                    </div>

                    {/* Social links */}
                    {storeSettings.socialLinks && (storeSettings.socialLinks.facebook || storeSettings.socialLinks.instagram || storeSettings.socialLinks.twitter) && (
                      <div className="pt-2 border-t border-slate-100">
                        <h5 className="font-bold text-slate-800 mb-1.5">Follow Us</h5>
                        <div className="flex flex-col gap-1 text-[11px] text-slate-500">
                          {storeSettings.socialLinks.facebook && <span>Facebook: @{storeSettings.socialLinks.facebook}</span>}
                          {storeSettings.socialLinks.instagram && <span>Instagram: @{storeSettings.socialLinks.instagram}</span>}
                          {storeSettings.socialLinks.twitter && <span>Twitter: @{storeSettings.socialLinks.twitter}</span>}
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              </>
            )}

            {/* 2B. ONLINE CHECKOUT INTERFACE */}
            {isCheckingOut && !orderSuccess && (
              <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-6 max-w-4xl mx-auto animate-fade-in">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                  <h3 className="text-lg font-black text-slate-800 flex items-center">
                    <ShoppingBag className="h-5 w-5 mr-2 text-indigo-600" />
                    <span>Secure Storefront Checkout</span>
                  </h3>
                  <button
                    onClick={() => setIsCheckingOut(false)}
                    className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-600 transition-colors cursor-pointer"
                  >
                    Back to shopping
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  
                  {/* Delivery details form (7 Cols) */}
                  <form onSubmit={handlePlaceOrder} className="md:col-span-7 space-y-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 border-b border-slate-100 pb-1.5">Shipping & Contact Details</h4>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">Recipient Name *</label>
                        <input
                          type="text"
                          required
                          value={shipName}
                          onChange={(e) => setShipName(e.target.value)}
                          className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                          placeholder="Your full name"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={shipEmail}
                          onChange={(e) => setShipEmail(e.target.value)}
                          className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                          placeholder="Email address"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">Phone Number</label>
                        <input
                          type="text"
                          value={shipPhone}
                          onChange={(e) => setShipPhone(e.target.value)}
                          className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                          placeholder="Phone number"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">Delivery Method</label>
                        <select
                          value={deliveryMethod}
                          onChange={(e) => setDeliveryMethod(e.target.value)}
                          className="block w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs"
                        >
                          <option value="Standard Delivery">Standard Home Delivery (Courier)</option>
                          <option value="Express Courier">Express Fast Courier (+ $8.50)</option>
                          <option value="Store Pickup">Store Curbside Pickup (Free)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">Full Shipping Address *</label>
                      <textarea
                        required
                        rows={2}
                        value={shipAddress}
                        onChange={(e) => setShipAddress(e.target.value)}
                        className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                        placeholder="Street address, City, Zip"
                      />
                    </div>

                    <div className="space-y-2 pt-3 border-t border-slate-100">
                      <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">Payment Method</label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          "Cash on Delivery",
                          "Prepaid UPI Pay",
                          "Credit / Debit Card",
                          "Direct Bank Transfer"
                        ].map((method) => (
                          <label
                            key={method}
                            className={`flex items-center space-x-2.5 p-2.5 border rounded-xl cursor-pointer hover:bg-slate-50 transition-colors ${
                              paymentMethod === method ? "border-indigo-600 bg-indigo-50/20" : "border-slate-200"
                            }`}
                          >
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={method}
                              checked={paymentMethod === method}
                              onChange={() => setPaymentMethod(method)}
                              className="text-indigo-600 focus:ring-0"
                            />
                            <div className="flex items-center space-x-1 text-xs font-bold text-slate-800">
                              <CreditCard className="h-4 w-4 text-slate-400" />
                              <span>{method}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer text-center flex items-center justify-center space-x-1.5"
                      style={{ backgroundColor: themePrimaryColor }}
                    >
                      <span>Checkout & Place Order</span>
                    </button>
                  </form>

                  {/* Order Summary (5 Cols) */}
                  <div className="md:col-span-5 bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1.5">Order Receipt</h4>
                    
                    <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                      {cart.map((item) => (
                        <div key={item.product.id} className="flex justify-between items-center text-xs text-slate-700">
                          <span className="font-bold max-w-[150px] truncate">{item.product.name} <span className="text-slate-400 font-normal">x{item.quantity}</span></span>
                          <span className="font-mono font-bold">${((item.product.discountPrice || item.product.price) * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Coupons box */}
                    <div className="pt-3 border-t border-slate-200">
                      <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Coupon Code / Promo (e.g. WELCOME10)</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="COUPON CODE"
                          className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-bold font-mono"
                        />
                        <button
                          type="button"
                          onClick={applyCoupon}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg cursor-pointer"
                        >
                          Apply
                        </button>
                      </div>
                      {couponError && <p className="text-[10px] text-red-500 font-bold mt-1">{couponError}</p>}
                      {couponSuccess && <p className="text-[10px] text-emerald-600 font-bold mt-1">{couponSuccess}</p>}
                    </div>

                    <div className="pt-3 border-t border-slate-200 text-xs text-slate-600 space-y-2">
                      <div className="flex justify-between">
                        <span>Cart Subtotal</span>
                        <span className="font-mono">${getCartSubtotal().toFixed(2)}</span>
                      </div>
                      {appliedDiscount > 0 && (
                        <div className="flex justify-between text-emerald-600 font-bold">
                          <span>Promo Coupon Discount</span>
                          <span className="font-mono">- ${appliedDiscount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Local Shipping ({deliveryMethod})</span>
                        <span className="font-mono">${getShippingCharges().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Sales GST (5% simulated)</span>
                        <span className="font-mono">${getGstTax().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 pt-3 text-sm font-black text-slate-900 uppercase">
                        <span>Grand Total</span>
                        <span className="font-mono">${getGrandTotal().toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* 2C. ORDER PLACEMENT SUCCESS PAGE */}
            {orderSuccess && (
              <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8 max-w-xl mx-auto text-center space-y-6 animate-fade-in">
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto border border-emerald-100">
                  <CheckCircle className="h-10 w-10 text-emerald-500" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-slate-800">Order Placed Successfully!</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                    Thank you for supporting local independent commerce! Your order has been registered securely. The store owner has been notified and is preparing your shipment.
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-left space-y-2.5 max-w-md mx-auto text-xs">
                  <div className="flex justify-between font-bold text-slate-700">
                    <span>Order Tracking ID:</span>
                    <span className="font-mono text-indigo-700 font-extrabold">{orderSuccess.orderNumber}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Date Placed:</span>
                    <span className="font-mono">{orderSuccess.date}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Total Bill:</span>
                    <span className="font-mono font-bold text-slate-800">${orderSuccess.amount?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Payment Method:</span>
                    <span className="font-bold text-slate-800">{orderSuccess.paymentDetails?.method}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Preparation Status:</span>
                    <span className="font-bold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full font-mono uppercase text-[9px]">Pending approval</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      setOrderSuccess(null);
                      enterStore(selectedStore);
                    }}
                    className="px-6 py-2 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                    style={{ backgroundColor: themePrimaryColor }}
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}

            {/* 2D. CUSTOMER ORDER TRACKING PAGE */}
            {showTracking && (
              <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-6 max-w-2xl mx-auto animate-fade-in space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-800 flex items-center">
                    <SearchCode className="h-5 w-5 mr-1.5 text-indigo-600" />
                    <span>Trace and Track Customer Purchases</span>
                  </h3>
                  <button
                    onClick={() => setShowTracking(false)}
                    className="p-1 hover:bg-slate-100 rounded text-slate-400"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={handleTrackOrders} className="flex gap-2">
                  <input
                    type="email"
                    required
                    placeholder="Enter your customer registered email"
                    value={trackingEmail}
                    onChange={(e) => setTrackingEmail(e.target.value)}
                    className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                  />
                  <button
                    type="submit"
                    disabled={isTracking}
                    className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    {isTracking ? "Searching..." : "Track My Orders"}
                  </button>
                </form>

                <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                  {trackedOrders.map((o) => (
                    <div key={o.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2.5 text-xs text-slate-700">
                      <div className="flex justify-between items-center font-bold">
                        <span className="font-mono text-indigo-700 font-black">{o.orderNumber}</span>
                        <span className={`px-2.5 py-0.5 rounded-full uppercase text-[9px] font-mono ${
                          o.status === "Delivered" ? "bg-emerald-100 text-emerald-800" :
                          o.status === "Shipped" ? "bg-blue-100 text-blue-800" :
                          o.status === "Cancelled" ? "bg-red-100 text-red-800" :
                          "bg-yellow-100 text-yellow-800"
                        }`}>
                          {o.status}
                        </span>
                      </div>
                      <p className="font-bold text-slate-800 leading-normal">
                        Products: <span className="font-normal text-slate-600">{o.productName}</span>
                      </p>
                      <div className="flex justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100/60 font-mono">
                        <span>Bill Amount: ${o.amount?.toFixed(2)}</span>
                        <span>Date: {o.date}</span>
                      </div>
                    </div>
                  ))}

                  {trackedOrders.length === 0 && (
                    <div className="p-8 text-center text-slate-400 text-xs">
                      No online purchases registered for this email on this store yet.
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Customer E-Store Footer */}
          <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 mt-auto text-center text-[10px] shrink-0">
            <div className="flex justify-center space-x-4 mb-3 font-semibold text-slate-300 text-xs">
              {storeSettings.contactPhone && <span className="flex items-center"><Phone className="h-3.5 w-3.5 mr-1" /> {storeSettings.contactPhone}</span>}
              {storeSettings.contactEmail && <span className="flex items-center"><Mail className="h-3.5 w-3.5 mr-1" /> {storeSettings.contactEmail}</span>}
            </div>
            <p>© {new Date().getFullYear()} {storeSettings.storeName || selectedStore.name}. Powered by LocalBiz360 SaaS Gateway.</p>
          </footer>

        </div>
      )}

      {/* 3. REGISTER / LOGIN CUSTOMER ACCOUNT MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 border border-slate-100 shadow-xl space-y-4 relative animate-scale-up">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-slate-800">
                {authType === "login" ? "Customer Portal Log In" : "Register Store Client Account"}
              </h3>
              <p className="text-xs text-slate-400">
                {authType === "login" ? "Sign in to access your wishlist and checkout" : "Create an account for quick shipping settings"}
              </p>
            </div>

            <form onSubmit={authType === "login" ? handleLoginCustomer : handleRegisterCustomer} className="space-y-3">
              {authType === "register" && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                    placeholder="Your Name"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                  placeholder="name@example.com"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                  placeholder="••••••••"
                />
              </div>

              {authType === "register" && (
                <>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                      placeholder="123-456-7890"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Shipping Address</label>
                    <input
                      type="text"
                      value={authAddress}
                      onChange={(e) => setAuthAddress(e.target.value)}
                      className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                      placeholder="Street, City, Zip"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                {authType === "login" ? "Sign In" : "Register Account"}
              </button>
            </form>

            <div className="text-center pt-2">
              <button
                onClick={() => setAuthType(authType === "login" ? "register" : "login")}
                className="text-[11px] text-indigo-600 hover:underline font-bold"
              >
                {authType === "login" ? "New client? Create store account" : "Already registered? Login here"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. SHOPPING CART BACKDROP SIDEBAR SLIDE */}
      {showCart && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex justify-end">
          <div className="bg-white w-full max-w-sm h-full flex flex-col justify-between p-6 border-l border-slate-100 shadow-2xl animate-slide-left">
            
            {/* Header */}
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <h3 className="text-sm font-bold text-slate-800 flex items-center">
                  <ShoppingCart className="h-4.5 w-4.5 mr-1.5 text-indigo-600" />
                  <span>My Shopping Cart</span>
                </h3>
                <button
                  onClick={() => setShowCart(false)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-400"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                {cart.map((item) => {
                  const price = item.product.discountPrice || item.product.price;
                  return (
                    <div key={item.product.id} className="flex justify-between items-center p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                      {item.product.images && item.product.images[0] ? (
                        <img src={item.product.images[0]} alt={item.product.name} className="h-9 w-9 object-cover rounded-lg border border-slate-200 shrink-0 mr-2.5" />
                      ) : (
                        <div className="h-9 w-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 mr-2.5 text-slate-400">
                          <ShoppingBag className="h-4 w-4" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-slate-800 truncate">{item.product.name}</h4>
                        <span className="text-[10px] text-slate-400 font-mono">${price.toFixed(2)} per item</span>
                      </div>
                      
                      <div className="flex items-center space-x-2 shrink-0">
                        <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5">
                          <button
                            onClick={() => updateCartQty(item.product.id, -1)}
                            className="p-1 hover:bg-slate-100 text-slate-500 rounded"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-bold font-mono px-2 text-slate-800">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQty(item.product.id, 1)}
                            disabled={item.quantity >= item.product.quantity}
                            className="p-1 hover:bg-slate-100 text-slate-500 rounded disabled:text-slate-300"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {cart.length === 0 && (
                  <div className="py-12 text-center text-slate-400 text-xs space-y-1">
                    <ShoppingCart className="h-8 w-8 mx-auto text-slate-300" />
                    <p>Your cart is currently empty.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Calculations & Submit */}
            <div className="border-t border-slate-200 pt-4 space-y-4 bg-white shrink-0">
              <div className="text-xs text-slate-600 space-y-1.5">
                <div className="flex justify-between font-semibold">
                  <span>Cart Subtotal:</span>
                  <span className="font-mono font-bold text-slate-950">${getCartSubtotal().toFixed(2)}</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Coupon and delivery charges calculated at secure checkout. Support local enterprise directly!
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCart(false)}
                  className="w-full py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-lg text-xs cursor-pointer text-center"
                >
                  Keep Browsing
                </button>
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={() => {
                    setShowCart(false);
                    setIsCheckingOut(true);
                  }}
                  className="w-full py-2 text-white font-bold rounded-lg text-xs cursor-pointer text-center disabled:bg-slate-200 disabled:text-slate-400"
                  style={cart.length > 0 ? { backgroundColor: themePrimaryColor } : {}}
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
