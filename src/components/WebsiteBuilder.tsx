import React, { useState } from "react";
import { TenantBusiness } from "../types";
import WebsiteCartManager from "./WebsiteCartManager";
import { 
  Save, 
  Palette, 
  Type, 
  FileText, 
  Clock, 
  MapPin, 
  Image as ImageIcon, 
  Globe, 
  Sparkles, 
  HelpCircle,
  Eye,
  CheckCircle2,
  Mail,
  Phone,
  Store,
  ShoppingCart
} from "lucide-react";

interface WebsiteBuilderProps {
  tenant: TenantBusiness;
  onRefresh: () => void;
}

export const THEMES = [
  { id: "modern", name: "Modern Slate Retail", category: "Retail", color: "indigo", bg: "bg-slate-50", primary: "#4f46e5", font: "Inter", desc: "Clean modern layout for general retail & multi-category stores." },
  { id: "restaurant", name: "Warm Bistro & Café", category: "Food & Dining", color: "amber", bg: "bg-orange-50/50", primary: "#d97706", font: "Playfair Display", desc: "Warm rustic theme crafted for menus, cafés, and dining spots." },
  { id: "fashion", name: "High Fashion & Couture", category: "Luxury & Fashion", color: "pink", bg: "bg-stone-100", primary: "#db2777", font: "Playfair Display", desc: "Editorial luxury aesthetic tailored for apparel, accessories & boutique items." },
  { id: "electronics", name: "Cyber Tech & Gadgets", category: "Tech & Services", color: "blue", bg: "bg-zinc-950 text-zinc-100", primary: "#2563eb", font: "JetBrains Mono", desc: "Futuristic dark aesthetic designed for hardware, devices, and software services." },
  { id: "beauty", name: "Organic Beauty & Spa", category: "Health & Beauty", color: "emerald", bg: "bg-emerald-50/20", primary: "#059669", font: "Playfair Display", desc: "Serene natural tone for cosmetics, wellness, skincare, and beauty salons." },
  { id: "medical", name: "Hygienic Medical Clinic", category: "Health & Beauty", color: "teal", bg: "bg-sky-50/30", primary: "#0d9488", font: "Inter", desc: "Trustworthy clinical design for medical centers, dental, and health services." },
  { id: "bakery", name: "Sweet Artisanal Bakery", category: "Food & Dining", color: "rose", bg: "bg-pink-50/50", primary: "#e11d48", font: "Outfit", desc: "Charming pastel look ideal for patisseries, custom cakes, and sweets." },
  { id: "grocery", name: "Fresh Harvest Market", category: "Food & Dining", color: "green", bg: "bg-green-50/40", primary: "#16a34a", font: "Inter", desc: "Vibrant fresh market design for organic produce, groceries, and superfoods." },
  { id: "furniture", name: "Nordic Wood & Living", category: "Retail", color: "stone", bg: "bg-stone-50", primary: "#78716c", font: "Inter", desc: "Minimalist Scandinavian design for interior decor, furniture, and crafts." },
  { id: "fitness", name: "High-Octane Fitness Studio", category: "Tech & Services", color: "red", bg: "bg-zinc-900 text-white", primary: "#dc2626", font: "Outfit", desc: "Bold energetic look for gyms, personal trainers, and athletic gear." },
  { id: "coffee", name: "Artisanal Roastery", category: "Food & Dining", color: "amber", bg: "bg-amber-950/10", primary: "#b45309", font: "Playfair Display", desc: "Rich espresso-toned layout for specialty roasters, beans, and coffee shops." },
  { id: "advisory", name: "Legal & Executive Advisory", category: "Tech & Services", color: "slate", bg: "bg-slate-900 text-slate-100", primary: "#3b82f6", font: "Playfair Display", desc: "Executive corporate style for law firms, accounting, and consulting." },
  { id: "jewelry", name: "Opulent Gold & Fine Jewelry", category: "Luxury & Fashion", color: "amber", bg: "bg-stone-900 text-amber-100", primary: "#d97706", font: "Playfair Display", desc: "Luxurious gold aesthetic crafted for fine jewelry, watches, and precious gems." },
  { id: "streetwear", name: "Urban Edge & Apparel", category: "Luxury & Fashion", color: "zinc", bg: "bg-black text-white", primary: "#e11d48", font: "Outfit", desc: "High-contrast urban aesthetic tailored for streetwear, sneakers, and graphic apparel." },
  { id: "florist", name: "Botanical Blossom & Flora", category: "Retail", color: "emerald", bg: "bg-emerald-50/40", primary: "#10b981", font: "Playfair Display", desc: "Elegant floral aesthetic designed for bouquet deliveries, nurseries, and plant shops." },
  { id: "handicrafts", name: "Heritage Craft & Handloom", category: "Retail", color: "orange", bg: "bg-amber-50/60", primary: "#c2410c", font: "Outfit", desc: "Earthy artisan template ideal for handmade pottery, folk art, and handwoven textiles." },
  { id: "automotive", name: "Apex Auto & Detailing", category: "Automotive & Tools", color: "red", bg: "bg-slate-950 text-slate-100", primary: "#ef4444", font: "Outfit", desc: "Aggressive sleek theme for auto parts, detailing garages, and vehicle accessories." },
  { id: "realestate", name: "Horizon Estates & Interiors", category: "Services & Property", color: "indigo", bg: "bg-slate-900 text-slate-100", primary: "#3b82f6", font: "Inter", desc: "Architectural modern layout for real estate listings, decor, and property management." },
  { id: "pharmacy", name: "MedCare Health & Pharma", category: "Health & Beauty", color: "sky", bg: "bg-sky-50/50", primary: "#0284c7", font: "Inter", desc: "Clean trustworthy medical template for pharmacies, diagnostic labs, and supplements." },
  { id: "petcare", name: "Paws & Whiskers Pet Hub", category: "Retail", color: "amber", bg: "bg-amber-50/40", primary: "#ea580c", font: "Outfit", desc: "Vibrant cheerful theme tailored for pet supplies, veterinary care, and grooming." },
  { id: "minimalist", name: "Pure Monolith Studio", category: "Minimalist", color: "zinc", bg: "bg-white text-slate-900", primary: "#18181b", font: "Inter", desc: "Monochrome gallery minimalism placing maximum focus on high-impact product photos." },
  { id: "wedding", name: "Eternal Events & Celebrations", category: "Services & Property", color: "purple", bg: "bg-purple-50/30", primary: "#9333ea", font: "Playfair Display", desc: "Sophisticated romantic design for event organizers, wedding planners, and rentals." },
  { id: "barber", name: "Vintage Grooming & Barber", category: "Health & Beauty", color: "stone", bg: "bg-stone-900 text-stone-100", primary: "#b45309", font: "Playfair Display", desc: "Classic gentleman's salon and barber aesthetic with rich dark tones." },
  { id: "bookstore", name: "Literary Corner & Press", category: "Retail", color: "stone", bg: "bg-amber-50/30", primary: "#854d0e", font: "Playfair Display", desc: "Cozy editorial template designed for bookshops, stationery, and indie publishers." }
];

export default function WebsiteBuilder({ tenant, onRefresh }: WebsiteBuilderProps) {
  const settings = tenant.websiteSettings || {};
  
  // Settings Form States
  const [storeName, setStoreName] = useState(settings.storeName || tenant.name);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl || tenant.logoUrl || "");
  const [bannerUrl, setBannerUrl] = useState(settings.bannerUrl || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80");
  const [themeId, setThemeId] = useState(settings.themeId || "modern");
  const [fontFamily, setFontFamily] = useState(settings.fontFamily || "Inter");
  const [homepageBanner, setHomepageBanner] = useState(settings.homepageBanner || "Discover our premium quality and crafted selections. Shop now!");
  const [aboutUs, setAboutUs] = useState(settings.aboutUs || `Welcome to ${tenant.name}! We have been proudly serving local residents with high quality offerings in the ${tenant.type} sector. Our focus is absolute customer trust, competitive pricing, and sustainable local business support.`);
  const [contactEmail, setContactEmail] = useState(settings.contactEmail || tenant.email || "support@localstore.com");
  const [contactPhone, setContactPhone] = useState(settings.contactPhone || tenant.phone || "+1 (555) 019-2831");
  const [facebook, setFacebook] = useState(settings.socialLinks?.facebook || "");
  const [instagram, setInstagram] = useState(settings.socialLinks?.instagram || "");
  const [twitter, setTwitter] = useState(settings.socialLinks?.twitter || "");
  const [businessHours, setBusinessHours] = useState(settings.businessHours || "Monday - Saturday: 9:00 AM - 8:00 PM | Sunday: Closed");
  const [locationMap, setLocationMap] = useState(settings.locationMap || tenant.address || "Main Street Plaza, Suite 400, NY");
  const [returnPolicy, setReturnPolicy] = useState(settings.returnPolicy || "Items can be returned within 14 days of purchase in original unused condition. Fresh food is non-returnable.");
  const [privacyPolicy, setPrivacyPolicy] = useState(settings.privacyPolicy || "We value your privacy. Your payment and shipping details are encrypted and will never be shared with third parties.");
  const [termsConditions, setTermsConditions] = useState(settings.termsConditions || "By purchasing from our e-commerce store, you agree to local courier shipping terms, standard warranties, and sales tax regulations.");

  const [activeTab, setActiveTab] = useState<"appearance" | "about" | "policies" | "cart">("appearance");
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const selectedTheme = THEMES.find((t) => t.id === themeId) || THEMES[0];

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      const payload = {
        logoUrl: logoUrl || undefined,
        websiteSettings: {
          storeName,
          logoUrl,
          bannerUrl,
          themeId,
          fontFamily,
          homepageBanner,
          aboutUs,
          contactEmail,
          contactPhone,
          socialLinks: { facebook, instagram, twitter },
          businessHours,
          locationMap,
          returnPolicy,
          privacyPolicy,
          termsConditions,
        }
      };

      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": tenant.id,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        onRefresh();
      } else {
        alert("Failed to save website customization settings.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error while syncing settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const [templateCategory, setTemplateCategory] = useState<string>("All");

  const filteredThemes = THEMES.filter(
    (t) => templateCategory === "All" || t.category === templateCategory
  );

  // Preset themes selector handler
  const handleThemeChange = (tid: string) => {
    setThemeId(tid);
    const matched = THEMES.find((t) => t.id === tid);
    if (matched) {
      setFontFamily(matched.font);
      if (tid === "restaurant") {
        setHomepageBanner("Savor handcrafted culinary delicacies prepared fresh daily with artisanal local ingredients.");
      } else if (tid === "fashion") {
        setHomepageBanner("Discover our new seasonal collection of bespoke apparel and haute couture items.");
      } else if (tid === "electronics") {
        setHomepageBanner("Next-gen gadgets, smart hardware, and high-performance developer peripherals.");
      } else if (tid === "beauty") {
        setHomepageBanner("Nurture your soul with organic botanical skincare and rejuvenating spa rituals.");
      } else if (tid === "coffee") {
        setHomepageBanner("Single-origin micro-lot coffee beans roasted fresh to perfection every morning.");
      } else if (tid === "grocery") {
        setHomepageBanner("Farm-fresh organic fruits, vegetables, and whole foods delivered directly to your doorstep.");
      } else if (tid === "fitness") {
        setHomepageBanner("Elevate your physical performance with expert training programs and high-grade athletic gear.");
      } else if (tid === "jewelry") {
        setHomepageBanner("Timeless elegance crafted in 24k gold, natural diamonds, and rare gemstones.");
      } else if (tid === "streetwear") {
        setHomepageBanner("Exclusive limited-edition drops, urban outerwear, and signature streetwear culture.");
      } else if (tid === "florist") {
        setHomepageBanner("Fresh artisanal floral arrangements, handpicked roses, and indoor botanical plants.");
      } else if (tid === "handicrafts") {
        setHomepageBanner("Authentic handcrafted heritage pottery, handloom sarees, and traditional folk crafts.");
      } else if (tid === "automotive") {
        setHomepageBanner("High-performance automotive parts, ceramic coating, and precision detailing services.");
      } else if (tid === "realestate") {
        setHomepageBanner("Explore luxury living spaces, architectural residences, and premium commercial listings.");
      } else if (tid === "pharmacy") {
        setHomepageBanner("Authentic prescription medications, wellness vitamins, and trusted health care essentials.");
      } else if (tid === "petcare") {
        setHomepageBanner("Nutritious organic pet food, interactive toys, and compassionate grooming care.");
      } else if (tid === "minimalist") {
        setHomepageBanner("Essential minimalist design. Thoughtfully engineered for timeless form and function.");
      } else if (tid === "wedding") {
        setHomepageBanner("Unforgettable weddings and bespoke event design crafted to perfection.");
      } else if (tid === "barber") {
        setHomepageBanner("Classic hot towel shaves, precision hair craft, and premium beard grooming.");
      } else if (tid === "bookstore") {
        setHomepageBanner("Rare vintage prints, bestselling novels, and thoughtful literature for curious minds.");
      }
    }
  };

  return (
    <div id="website-builder-view" className="space-y-6">
      
      {/* Upper Banner info */}
      <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
            <Store className="h-5 w-5 text-indigo-600" />
            <span>E-Commerce Website Builder</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-2xl">
            Design and configure your fully custom web store. Changes are immediately updated live on your customer e-store. 
            No coding needed. Your store is published at: <code className="bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-mono text-[10px]">localbiz360.com/store/{tenant.id}</code>
          </p>
        </div>
        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white text-xs font-bold rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            {isSaving ? (
              <span>Saving...</span>
            ) : saveSuccess ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Published!</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save & Publish Live</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Tab Navigation Bar */}
      <div className="flex border-b border-slate-200 bg-white px-4 rounded-xl shadow-2xs space-x-2">
        <button
          onClick={() => setActiveTab("appearance")}
          className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
            activeTab === "appearance" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Palette className="h-4 w-4" />
          <span>Theme & Appearance</span>
        </button>

        <button
          onClick={() => setActiveTab("about")}
          className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
            activeTab === "about" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Globe className="h-4 w-4" />
          <span>Store Details & Hours</span>
        </button>

        <button
          onClick={() => setActiveTab("policies")}
          className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
            activeTab === "policies" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>Store Policies</span>
        </button>

        <button
          onClick={() => setActiveTab("cart")}
          className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center space-x-2 ${
            activeTab === "cart" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Cart & Checkout Suite</span>
        </button>
      </div>

      {activeTab === "cart" ? (
        <WebsiteCartManager tenant={tenant} onRefresh={onRefresh} />
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Editor Controls Section (5 Columns) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">

          <div className="p-5 space-y-4 max-h-[580px] overflow-y-auto">
            
            {/* APPEARANCE TAB */}
            {activeTab === "appearance" && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Store Branding Name</label>
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="Branded Storefront Name"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Select Responsive Website Template ({THEMES.length} Available)</label>
                  </div>

                  {/* Category Filter Pills */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {["All", ...Array.from(new Set(THEMES.map((t) => t.category)))].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setTemplateCategory(cat)}
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-full transition-colors cursor-pointer ${
                          templateCategory === cat
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Template Cards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                    {filteredThemes.map((theme) => {
                      const isSelected = themeId === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => handleThemeChange(theme.id)}
                          className={`p-3 border rounded-xl text-left transition-all hover:border-indigo-400 cursor-pointer flex flex-col justify-between space-y-2 ${
                            isSelected
                              ? "border-indigo-600 ring-2 ring-indigo-100 bg-indigo-50/20 shadow-xs"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center space-x-2">
                                <span className="w-3.5 h-3.5 rounded-full shrink-0 shadow-xs" style={{ backgroundColor: theme.primary }}></span>
                                <span className="text-xs font-extrabold text-slate-800">{theme.name}</span>
                              </div>
                              <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">
                                {theme.category}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-500 leading-tight line-clamp-2">{theme.desc}</p>
                          </div>
                          <div className="flex items-center justify-between text-[9px] text-slate-400 border-t border-slate-100/80 pt-1.5 font-mono">
                            <span>Font: {theme.font}</span>
                            {isSelected && <span className="text-indigo-600 font-bold">Active Template</span>}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Logo URL</label>
                    <div className="relative rounded-md">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <ImageIcon className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        value={logoUrl}
                        onChange={(e) => setLogoUrl(e.target.value)}
                        className="block w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Banner Image URL</label>
                    <div className="relative rounded-md">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <ImageIcon className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        value={bannerUrl}
                        onChange={(e) => setBannerUrl(e.target.value)}
                        className="block w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Typography Font</label>
                  <div className="relative rounded-md">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                      <Type className="h-4 w-4 text-slate-400" />
                    </div>
                    <select
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value)}
                      className="block w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none"
                    >
                      <option value="Inter">Inter (Sans-Serif Swiss Modern)</option>
                      <option value="Playfair Display">Playfair Display (Elegant Editorial)</option>
                      <option value="JetBrains Mono">JetBrains Mono (Sleek Hacker Code)</option>
                      <option value="Outfit">Outfit (Tech Geometric)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Hero Headline Banner Text</label>
                  <textarea
                    rows={2}
                    value={homepageBanner}
                    onChange={(e) => setHomepageBanner(e.target.value)}
                    className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                    placeholder="Welcome statement on homepage..."
                  />
                </div>
              </div>
            )}

            {/* STORE INFO TAB */}
            {activeTab === "about" && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">About Us / Store Story</label>
                  <textarea
                    rows={4}
                    value={aboutUs}
                    onChange={(e) => setAboutUs(e.target.value)}
                    className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                    placeholder="We have been proudly serving..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Contact Email</label>
                    <div className="relative rounded-md">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <Mail className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="block w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Contact Phone</label>
                    <div className="relative rounded-md">
                      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                        <Phone className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        className="block w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Facebook</label>
                    <input
                      type="text"
                      value={facebook}
                      onChange={(e) => setFacebook(e.target.value)}
                      placeholder="username"
                      className="block w-full px-2.5 py-1 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Instagram</label>
                    <input
                      type="text"
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                      placeholder="username"
                      className="block w-full px-2.5 py-1 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Twitter (X)</label>
                    <input
                      type="text"
                      value={twitter}
                      onChange={(e) => setTwitter(e.target.value)}
                      placeholder="username"
                      className="block w-full px-2.5 py-1 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Business Opening Hours</label>
                  <div className="relative rounded-md">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                      <Clock className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      value={businessHours}
                      onChange={(e) => setBusinessHours(e.target.value)}
                      className="block w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Store Location Address Map</label>
                  <div className="relative rounded-md">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                      <MapPin className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      value={locationMap}
                      onChange={(e) => setLocationMap(e.target.value)}
                      className="block w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* POLICIES TAB */}
            {activeTab === "policies" && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Return & Refund Policy</label>
                  <textarea
                    rows={3}
                    value={returnPolicy}
                    onChange={(e) => setReturnPolicy(e.target.value)}
                    className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Privacy Policy</label>
                  <textarea
                    rows={3}
                    value={privacyPolicy}
                    onChange={(e) => setPrivacyPolicy(e.target.value)}
                    className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Terms & Conditions</label>
                  <textarea
                    rows={3}
                    value={termsConditions}
                    onChange={(e) => setTermsConditions(e.target.value)}
                    className="block w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>
            )}

          </div>

          {/* Footer Action */}
          <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
            <span className="text-[10px] text-slate-400 flex items-center">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500 mr-1 animate-pulse" />
              <span>Saves update instantly on checkout</span>
            </span>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded text-xs cursor-pointer"
            >
              {isSaving ? "Publishing..." : "Save Configs"}
            </button>
          </div>
        </div>

        {/* Live Mock Website Preview (7 Columns) */}
        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center">
              <Eye className="h-4 w-4 mr-1.5 text-indigo-500 animate-pulse" />
              <span>Real-Time Storefront Mockup Preview</span>
            </span>
            <span className="text-[10px] font-mono text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full">
              Theme: {selectedTheme.name}
            </span>
          </div>

          <div 
            id="builder-iframe-mockup" 
            className={`border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden h-[600px] flex flex-col bg-white transition-all duration-300 ${
              selectedTheme.bg
            } ${
              fontFamily === "Playfair Display" ? "font-serif" : fontFamily === "JetBrains Mono" ? "font-mono" : "font-sans"
            }`}
          >
            {/* Store Browser Top bar */}
            <div className="bg-slate-900 text-slate-400 px-4 py-2 flex items-center space-x-1.5 text-xs select-none border-b border-slate-800">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
              <div className="flex-1 max-w-sm mx-auto bg-slate-800 text-[10px] py-0.5 rounded px-2 text-slate-300 truncate font-mono text-center">
                https://localbiz360.com/store/{tenant.id}
              </div>
            </div>

            {/* Store Header bar */}
            <div className="bg-white/80 backdrop-blur border-b border-slate-100 px-6 py-3 flex items-center justify-between shrink-0 shadow-xs">
              <div className="flex items-center space-x-2.5">
                {logoUrl ? (
                  <img referrerPolicy="no-referrer" src={logoUrl} alt="Logo" className="h-7 w-7 rounded object-cover" />
                ) : (
                  <div className="h-7 w-7 rounded bg-indigo-500 text-white flex items-center justify-center font-bold text-xs" style={{ backgroundColor: selectedTheme.primary }}>
                    {storeName.charAt(0)}
                  </div>
                )}
                <span className="text-sm font-black tracking-tight text-slate-900">{storeName}</span>
              </div>
              <div className="flex items-center space-x-4 text-xs font-semibold text-slate-600">
                <span className="cursor-pointer hover:opacity-80" style={{ color: selectedTheme.primary }}>Home</span>
                <span className="cursor-pointer hover:opacity-80">Catalog</span>
                <span className="cursor-pointer hover:opacity-80">About</span>
                <span className="cursor-pointer hover:opacity-80">Contact</span>
                <div className="relative text-slate-700 bg-slate-100 p-1.5 rounded-full">
                  <Eye className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* Preview Frame Body */}
            <div className="flex-1 overflow-y-auto">
              
              {/* Hero Banner */}
              <div className="relative h-44 bg-slate-100 overflow-hidden">
                <img 
                  referrerPolicy="no-referrer"
                  src={bannerUrl} 
                  alt="Store banner" 
                  className="w-full h-full object-cover" 
                />
                <div className="absolute inset-0 bg-black/40 flex flex-col justify-center px-8 text-white space-y-1">
                  <h3 className="text-lg font-black tracking-tight drop-shadow-md">{storeName}</h3>
                  <p className="text-xs text-slate-200 drop-shadow-sm max-w-md">{homepageBanner}</p>
                </div>
              </div>

              {/* Products Section */}
              <div className="p-6">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Featured Products</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {tenant.inventory.slice(0, 3).map((item) => (
                    <div key={item.id} className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-xs flex flex-col justify-between">
                      <div className="h-24 bg-slate-100 relative flex items-center justify-center">
                        <ImageIcon className="h-6 w-6 text-slate-300" />
                        <span className="absolute top-2 right-2 bg-emerald-100 text-emerald-800 text-[8px] font-bold px-1.5 py-0.5 rounded-full font-mono">
                          In Stock
                        </span>
                      </div>
                      <div className="p-3">
                        <h5 className="text-xs font-bold text-slate-800 truncate">{item.name}</h5>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Supplier: {item.supplier}</p>
                        <div className="flex items-center justify-between mt-2.5">
                          <span className="text-sm font-extrabold text-slate-900 font-mono">${item.price.toFixed(2)}</span>
                          <button 
                            type="button"
                            className="text-[9px] font-bold px-2 py-1 text-white rounded cursor-default" 
                            style={{ backgroundColor: selectedTheme.primary }}
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Story Section */}
              <div className="bg-white/40 p-6 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Our Story</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">{aboutUs}</p>
              </div>

              {/* Hours and Address */}
              <div className="p-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
                <div className="space-y-1.5">
                  <h5 className="font-bold text-slate-800">Business Hours</h5>
                  <p className="text-[11px] leading-relaxed text-slate-500">{businessHours}</p>
                </div>
                <div className="space-y-1.5">
                  <h5 className="font-bold text-slate-800">Store Location</h5>
                  <p className="text-[11px] leading-relaxed text-slate-500">{locationMap}</p>
                </div>
              </div>

            </div>

            {/* Store Footer */}
            <div className="bg-slate-900 text-slate-400 text-center py-4 text-[10px] border-t border-slate-800 shrink-0">
              <div className="flex justify-center space-x-3 mb-2 font-semibold">
                {facebook && <span className="hover:text-white">Facebook: @{facebook}</span>}
                {instagram && <span className="hover:text-white">Instagram: @{instagram}</span>}
                {twitter && <span className="hover:text-white">X: @{twitter}</span>}
              </div>
              <p>© {new Date().getFullYear()} {storeName}. Powered by LocalBiz360 SaaS.</p>
            </div>

          </div>
        </div>

      </div>
      )}

    </div>
  );
}
