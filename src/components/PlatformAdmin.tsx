import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, 
  Users, 
  CheckCircle, 
  AlertCircle, 
  XOctagon, 
  BarChart3, 
  Briefcase, 
  RefreshCw, 
  Search, 
  CreditCard,
  Layers,
  FileText,
  UserCheck,
  HardDrive,
  Trash2,
  Clock,
  Database,
  Filter,
  Zap,
  AlertTriangle,
  Server,
  ArrowDownUp,
  Sparkles,
  Info
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie } from "recharts";

export default function PlatformAdmin() {
  const [data, setData] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"merchants" | "storage" | "logs">("storage");

  // Filters & Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [inactivityFilter, setInactivityFilter] = useState("All");
  const [storageFilter, setStorageFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"storage" | "inactivity" | "name">("storage");

  // Modal & Action States
  const [businessToDelete, setBusinessToDelete] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPurging, setIsPurging] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [spaceFreedSessionMB, setSpaceFreedSessionMB] = useState<number>(0);

  // Load platform analytics and registered tenants
  const loadPlatformData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/platform");
      if (res.ok) {
        const result = await res.json();
        setData(result);
      }
    } catch (err) {
      console.error("Failed to load platform admin data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlatformData();
  }, []);

  // Show temporary feedback toast
  const triggerNotification = (type: "success" | "error", text: string) => {
    setActionMessage({ type, text });
    setTimeout(() => {
      setActionMessage(null);
    }, 4000);
  };

  // Update business verification status or subscription plan
  const handleUpdateStatus = async (bizId: string, payload: { verificationStatus?: string; subscriptionPlan?: string }) => {
    try {
      const res = await fetch(`/api/admin/businesses/${bizId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        triggerNotification("success", "Merchant status updated successfully.");
        await loadPlatformData();
      } else {
        triggerNotification("error", "Failed to update status on server.");
      }
    } catch (err) {
      console.error(err);
      triggerNotification("error", "Network error updating status.");
    }
  };

  // Purge website storage / cache
  const handlePurgeStorage = async (biz: any) => {
    setIsPurging(biz.id);
    try {
      const res = await fetch(`/api/admin/businesses/${biz.id}/purge-storage`, {
        method: "POST",
      });

      if (res.ok) {
        const data = await res.json();
        triggerNotification("success", data.message || `Purged storage cache for ${biz.name}`);
        await loadPlatformData();
      } else {
        triggerNotification("error", "Failed to purge website storage.");
      }
    } catch (err) {
      console.error(err);
      triggerNotification("error", "Error purging storage.");
    } finally {
      setIsPurging(null);
    }
  };

  // Delete Website and Merchant permanently
  const handleConfirmDelete = async () => {
    if (!businessToDelete) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/admin/businesses/${businessToDelete.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        const data = await res.json();
        const freedMB = businessToDelete.storage?.totalMB || 0;
        setSpaceFreedSessionMB(prev => Number((prev + freedMB).toFixed(2)));
        triggerNotification("success", `Website '${businessToDelete.name}' deleted successfully. Freed ${freedMB} MB.`);
        setBusinessToDelete(null);
        await loadPlatformData();
      } else {
        triggerNotification("error", "Failed to delete website from server.");
      }
    } catch (err) {
      console.error(err);
      triggerNotification("error", "Network error deleting website.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3">
        <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
        <p className="text-xs text-slate-500 font-mono">Synthesizing platform administrative ledger...</p>
      </div>
    );
  }

  const { metrics, sectorBreakdown, businesses, users } = data;

  // Filter & Sort businesses list
  const filteredBusinesses = businesses.filter((b: any) => {
    const nameMatch = b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      b.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      b.email.toLowerCase().includes(searchQuery.toLowerCase());
    const typeMatch = filterType === "All" || b.type === filterType;
    const statusMatch = filterStatus === "All" || b.verificationStatus === filterStatus;
    
    // Inactivity Filter
    let inactivityMatch = true;
    if (inactivityFilter === "Active") inactivityMatch = b.activity.status === "Active";
    else if (inactivityFilter === "Idle") inactivityMatch = b.activity.status === "Idle";
    else if (inactivityFilter === "Inactive") inactivityMatch = b.activity.daysInactive >= 30;
    else if (inactivityFilter === "Dormant") inactivityMatch = b.activity.status === "Dormant";

    // Storage Filter
    let storageMatch = true;
    if (storageFilter === "High") storageMatch = b.storage.usagePercent >= 50 || b.storage.totalMB >= 5;
    else if (storageFilter === "Low") storageMatch = b.storage.usagePercent < 50;

    return nameMatch && typeMatch && statusMatch && inactivityMatch && storageMatch;
  }).sort((a: any, b: any) => {
    if (sortBy === "storage") return b.storage.totalMB - a.storage.totalMB;
    if (sortBy === "inactivity") return b.activity.daysInactive - a.activity.daysInactive;
    if (sortBy === "name") return a.name.localeCompare(b.name);
    return 0;
  });

  // Recharts Data
  const sectorChartData = Object.entries(sectorBreakdown).map(([name, value]) => ({ name, value }));
  const planChartData = [
    { name: "Starter", value: metrics.starterPlansCount },
    { name: "Professional", value: metrics.professionalPlansCount },
    { name: "Enterprise", value: metrics.enterprisePlansCount },
  ];

  const SECTOR_COLORS = ["#6366f1", "#14b8a6", "#22c55e", "#ec4899", "#f59e0b"];
  const PLAN_COLORS = ["#cbd5e1", "#6366f1", "#d97706"];

  return (
    <div id="platform-admin-panel" className="space-y-6 animate-fade-in pb-12">
      
      {/* Toast Notification Banner */}
      {actionMessage && (
        <div className={`p-4 rounded-xl border flex items-center justify-between shadow-sm animate-slide-down ${
          actionMessage.type === "success" 
            ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
            : "bg-rose-50 border-rose-200 text-rose-800"
        }`}>
          <div className="flex items-center space-x-2 text-xs font-bold">
            {actionMessage.type === "success" ? <CheckCircle className="h-4 w-4 text-emerald-600" /> : <AlertTriangle className="h-4 w-4 text-rose-600" />}
            <span>{actionMessage.text}</span>
          </div>
          <button onClick={() => setActionMessage(null)} className="text-xs font-bold underline cursor-pointer">Dismiss</button>
        </div>
      )}

      {/* Admin header */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 rounded-full text-[10px] font-black uppercase tracking-wider">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Root System Administrator Control Context</span>
          </div>
          <h2 className="text-xl font-black tracking-tight flex items-center">
            <span>LocalBiz360 SaaS Administration Portal</span>
          </h2>
          <p className="text-xs text-slate-400">
            Monitor website storage consumption, track merchant inactivity, reclaim server space, and manage tenant accounts.
          </p>
        </div>
        <div>
          <button
            onClick={loadPlatformData}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer border border-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Resync Platform Ledger</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-4 rounded-xl shadow-xs overflow-x-auto">
        <button
          onClick={() => setActiveTab("storage")}
          className={`py-3.5 px-5 text-xs font-extrabold border-b-2 flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "storage"
              ? "border-indigo-600 text-indigo-600 bg-indigo-50/40"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <HardDrive className="h-4 w-4" />
          <span>Website Space & Inactivity Monitor</span>
          {metrics.inactiveStoresCount > 0 && (
            <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 text-[10px] rounded-full font-black">
              {metrics.inactiveStoresCount} Inactive
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("merchants")}
          className={`py-3.5 px-5 text-xs font-extrabold border-b-2 flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "merchants"
              ? "border-indigo-600 text-indigo-600 bg-indigo-50/40"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <Briefcase className="h-4 w-4" />
          <span>Merchant Directory & Compliance</span>
          <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[10px] rounded-full font-bold">
            {metrics.totalStoresCount}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("logs")}
          className={`py-3.5 px-5 text-xs font-extrabold border-b-2 flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "logs"
              ? "border-indigo-600 text-indigo-600 bg-indigo-50/40"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>System Accounts & Operations Journal</span>
        </button>
      </div>

      {/* TAB 1: WEBSITE SPACE & INACTIVITY MONITOR */}
      {activeTab === "storage" && (
        <div className="space-y-6">
          
          {/* Storage Metric Cards Bento */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            
            <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Storage Used</span>
                <span className="text-xl font-black text-slate-900 block">{metrics.totalPlatformStorageMB || 0} MB</span>
                <span className="text-[10px] text-slate-400">Across all websites</span>
              </div>
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                <Database className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Avg Space / Site</span>
                <span className="text-xl font-black text-slate-900 block">{metrics.avgStoragePerMerchantMB || 0} MB</span>
                <span className="text-[10px] text-slate-400">Mean website footprint</span>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                <Server className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Inactive Websites</span>
                <span className="text-xl font-black text-amber-600 block">{metrics.inactiveStoresCount || 0}</span>
                <span className="text-[10px] text-slate-400">Unused for &gt; 30 days</span>
              </div>
              <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                <Clock className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dormant Websites</span>
                <span className="text-xl font-black text-rose-600 block">{metrics.dormantStoresCount || 0}</span>
                <span className="text-[10px] text-slate-400">Unused for &gt; 60 days</span>
              </div>
              <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Space Freed Session</span>
                <span className="text-xl font-black text-indigo-600 block">{spaceFreedSessionMB} MB</span>
                <span className="text-[10px] text-slate-400">Reclaimed storage</span>
              </div>
              <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
                <Sparkles className="h-5 w-5" />
              </div>
            </div>

          </div>

          {/* Storage & Inactivity Table Workspace */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            
            {/* Filters Header */}
            <div className="p-4 border-b border-slate-100 bg-slate-50/70 flex flex-col lg:flex-row gap-3 justify-between items-center">
              
              {/* Search Bar */}
              <div className="relative w-full lg:w-72">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                  placeholder="Search website name or ID..."
                />
              </div>

              {/* Filter Controls */}
              <div className="flex flex-wrap gap-2 w-full lg:w-auto shrink-0 items-center">
                
                <div className="flex items-center space-x-1 text-[11px] font-bold text-slate-500">
                  <Filter className="h-3.5 w-3.5 text-slate-400" />
                  <span>Inactivity:</span>
                </div>
                <select
                  value={inactivityFilter}
                  onChange={(e) => setInactivityFilter(e.target.value)}
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white cursor-pointer"
                >
                  <option value="All">All Activity Levels</option>
                  <option value="Active">Active (&lt; 14 days)</option>
                  <option value="Idle">Idle (14-30 days)</option>
                  <option value="Inactive">Inactive (&gt; 30 days)</option>
                  <option value="Dormant">Dormant (&gt; 60 days)</option>
                </select>

                <div className="flex items-center space-x-1 text-[11px] font-bold text-slate-500 ml-2">
                  <HardDrive className="h-3.5 w-3.5 text-slate-400" />
                  <span>Space:</span>
                </div>
                <select
                  value={storageFilter}
                  onChange={(e) => setStorageFilter(e.target.value)}
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white cursor-pointer"
                >
                  <option value="All">All Storage Usage</option>
                  <option value="High">High Usage (&gt; 50% / 5MB)</option>
                  <option value="Low">Low Usage (&lt; 50%)</option>
                </select>

                <div className="flex items-center space-x-1 text-[11px] font-bold text-slate-500 ml-2">
                  <ArrowDownUp className="h-3.5 w-3.5 text-slate-400" />
                  <span>Sort:</span>
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white cursor-pointer"
                >
                  <option value="storage">Highest Storage First</option>
                  <option value="inactivity">Most Inactive First</option>
                  <option value="name">Website Name (A-Z)</option>
                </select>

              </div>
            </div>

            {/* Websites Storage Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Website & Merchant</th>
                    <th className="p-4">Storage Usage & Meter</th>
                    <th className="p-4">Data Breakdown</th>
                    <th className="p-4">Inactivity Tracker</th>
                    <th className="p-4 text-center">Admin Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBusinesses.map((b: any) => {
                    const usage = b.storage || {};
                    const activity = b.activity || {};
                    const breakdown = usage.breakdown || {};

                    return (
                      <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                        
                        {/* Website identity */}
                        <td className="p-4">
                          <div className="flex items-center space-x-3">
                            {b.logoUrl ? (
                              <img referrerPolicy="no-referrer" src={b.logoUrl} alt="Logo" className="h-9 w-9 rounded-lg object-cover border border-slate-100" />
                            ) : (
                              <div className="h-9 w-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-black">
                                {b.name.charAt(0)}
                              </div>
                            )}
                            <div>
                              <span className="font-extrabold text-slate-900 block text-sm">{b.name}</span>
                              <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-mono">
                                <span>ID: {b.id}</span>
                                <span>&bull;</span>
                                <span className="text-indigo-600 font-semibold">{b.subscriptionPlan} Tier</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Storage meter */}
                        <td className="p-4 max-w-[220px]">
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center text-[10px] font-mono">
                              <span className="font-bold text-slate-700">{usage.totalMB} MB</span>
                              <span className="text-slate-400">Limit: {usage.quotaMB} MB ({usage.usagePercent}%)</span>
                            </div>
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-500 rounded-full ${
                                  usage.usagePercent > 70 ? "bg-rose-500" :
                                  usage.usagePercent > 40 ? "bg-amber-500" : "bg-emerald-500"
                                }`}
                                style={{ width: `${Math.min(100, Math.max(5, usage.usagePercent))}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* Space breakdown */}
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1">
                            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[9px] rounded font-mono" title="Products stock data">
                              Catalog: {breakdown.productsKB} KB
                            </span>
                            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[9px] rounded font-mono" title="Orders history">
                              Orders: {breakdown.ordersKB} KB
                            </span>
                            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[9px] rounded font-mono" title="Theme and settings">
                              Assets: {breakdown.websiteKB} KB
                            </span>
                          </div>
                        </td>

                        {/* Inactivity status */}
                        <td className="p-4">
                          <div className="space-y-1">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-mono text-[10px] font-black uppercase ${
                              activity.status === "Active" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                              activity.status === "Idle" ? "bg-indigo-50 text-indigo-700 border border-indigo-200" :
                              activity.status === "Inactive" ? "bg-amber-50 text-amber-800 border border-amber-200" :
                              "bg-rose-50 text-rose-800 border border-rose-200"
                            }`}>
                              {activity.status === "Dormant" && <AlertTriangle className="h-3 w-3 mr-1" />}
                              {activity.status} ({activity.daysInactive}d ago)
                            </span>
                            <span className="block text-[10px] text-slate-400 font-mono">
                              Last Active: {new Date(activity.lastActiveDate).toLocaleDateString()}
                            </span>
                          </div>
                        </td>

                        {/* Admin actions */}
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            
                            <button
                              onClick={() => handlePurgeStorage(b)}
                              disabled={isPurging === b.id}
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer text-[10px] font-bold flex items-center space-x-1 border border-slate-200"
                              title="Purge cached media and log history to free storage"
                            >
                              <RefreshCw className={`h-3.5 w-3.5 ${isPurging === b.id ? "animate-spin" : ""}`} />
                              <span className="hidden sm:inline">Purge</span>
                            </button>

                            <button
                              onClick={() => setBusinessToDelete(b)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer text-[10px] font-bold flex items-center space-x-1 border border-rose-200"
                              title="Delete inactive website permanently"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete Website</span>
                            </button>

                          </div>
                        </td>

                      </tr>
                    );
                  })}

                  {filteredBusinesses.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-12 text-center text-slate-400">
                        <HardDrive className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                        <p className="text-xs font-semibold">No website stores match your storage or inactivity search filters.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {/* TAB 2: MERCHANTS & COMPLIANCE */}
      {activeTab === "merchants" && (
        <div className="space-y-6">
          
          {/* Analytics Graphs Bento */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            <div className="lg:col-span-7 bg-white p-5 border border-slate-200/80 rounded-xl shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                <BarChart3 className="h-4 w-4 mr-1.5 text-indigo-500" />
                <span>Tenant Sector Breakdown ({metrics.totalStoresCount} Stores)</span>
              </h3>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sectorChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 9, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: 10, borderRadius: 8 }} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {sectorChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={SECTOR_COLORS[index % SECTOR_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white p-5 border border-slate-200/80 rounded-xl shadow-xs space-y-4 flex flex-col justify-between">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center border-b border-slate-100 pb-2">
                <Layers className="h-4 w-4 mr-1.5 text-indigo-500" />
                <span>Subscription Tiers Allocation</span>
              </h3>
              <div className="grid grid-cols-2 gap-4 items-center">
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={planChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={30}
                        outerRadius={45}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {planChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PLAN_COLORS[index % PLAN_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: 10 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="space-y-2 text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
                    <span className="text-slate-600 font-medium">Starter ({metrics.starterPlansCount})</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                    <span className="text-slate-600 font-medium">Professional ({metrics.professionalPlansCount})</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-600"></span>
                    <span className="text-slate-600 font-medium">Enterprise ({metrics.enterprisePlansCount})</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Merchants Table */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            
            <div className="p-4 border-b border-slate-100 bg-slate-50/60 flex flex-col md:flex-row gap-3 justify-between items-center shrink-0">
              <div className="relative flex-1 max-w-sm">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                  placeholder="Search merchant name, ID, email..."
                />
              </div>

              <div className="flex gap-2 w-full md:w-auto shrink-0">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="All">All Sectors</option>
                  <option value="Beauty Salon">Beauty Salon</option>
                  <option value="Medical Clinic">Medical Clinic</option>
                  <option value="Grocery Store">Grocery Store</option>
                  <option value="Custom Retail">Custom Retail</option>
                </select>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="All">All Statuses</option>
                  <option value="Verified">Verified</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Store Identity</th>
                    <th className="p-4">SaaS Sector</th>
                    <th className="p-4">Contact Info</th>
                    <th className="p-4">Billing Tier</th>
                    <th className="p-4">Compliance Status</th>
                    <th className="p-4 text-center">Manage Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBusinesses.map((b: any) => (
                    <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          {b.logoUrl ? (
                            <img referrerPolicy="no-referrer" src={b.logoUrl} alt="Logo" className="h-8 w-8 rounded-lg object-cover border border-slate-100" />
                          ) : (
                            <div className="h-8 w-8 rounded-lg bg-indigo-500 text-white flex items-center justify-center font-bold">
                              {b.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <span className="font-extrabold text-slate-800 block text-sm">{b.name}</span>
                            <span className="text-[10px] font-mono text-slate-400">ID: {b.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-slate-600 font-semibold">{b.type}</td>
                      <td className="p-4">
                        <span className="block font-medium text-slate-700">{b.email}</span>
                        <span className="text-[10px] text-slate-400">{b.phone}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-1">
                          <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                          <select
                            value={b.subscriptionPlan || "Starter"}
                            onChange={(e) => handleUpdateStatus(b.id, { subscriptionPlan: e.target.value as any })}
                            className="bg-transparent border-0 font-bold text-slate-700 focus:ring-0 p-0 cursor-pointer hover:underline text-xs"
                          >
                            <option value="Starter">Starter (Free)</option>
                            <option value="Professional">Professional ($49)</option>
                            <option value="Enterprise">Enterprise ($199)</option>
                          </select>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-mono text-[9px] font-black uppercase ${
                          b.verificationStatus === "Verified" ? "bg-emerald-50 text-emerald-700" :
                          b.verificationStatus === "Rejected" ? "bg-red-50 text-red-700" :
                          "bg-amber-50 text-amber-700"
                        }`}>
                          {b.verificationStatus || "Pending"}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="inline-flex rounded-lg shadow-2xs border border-slate-200 overflow-hidden">
                          <button
                            onClick={() => handleUpdateStatus(b.id, { verificationStatus: "Verified" })}
                            className="px-2 py-1 bg-white hover:bg-slate-50 text-emerald-600 border-r border-slate-200 transition-colors cursor-pointer text-[10px] font-bold"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(b.id, { verificationStatus: "Rejected" })}
                            className="px-2 py-1 bg-white hover:bg-slate-50 text-red-500 transition-colors cursor-pointer text-[10px] font-bold"
                          >
                            Suspend
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {/* TAB 3: USERS & SYSTEM LOGS */}
      {activeTab === "logs" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <div className="lg:col-span-7 bg-white border border-slate-200/80 p-5 rounded-xl shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center border-b border-slate-100 pb-2">
              <UserCheck className="h-4 w-4 mr-1.5 text-indigo-500" />
              <span>Registered Accounts Directory ({users.length} Users)</span>
            </h3>
            <div className="overflow-y-auto max-h-[320px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="p-2.5">User Identity</th>
                    <th className="p-2.5">Portal Role</th>
                    <th className="p-2.5">Tenant Tenant ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50/40">
                      <td className="p-2.5 font-bold text-slate-700">{u.name} <span className="text-slate-400 font-mono font-normal">(@{u.username})</span></td>
                      <td className="p-2.5 text-slate-500 font-medium">{u.role}</td>
                      <td className="p-2.5 font-mono text-slate-400">{u.businessId}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200/80 p-5 rounded-xl shadow-xs space-y-4 flex flex-col justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center border-b border-slate-100 pb-2">
              <FileText className="h-4 w-4 mr-1.5 text-indigo-500" />
              <span>Platform Operations Journal</span>
            </h3>
            <div className="space-y-3 flex-1 overflow-y-auto max-h-[320px] text-[11px] text-slate-500 leading-normal pr-1">
              <div className="p-2 bg-slate-50 rounded border-l-2 border-indigo-500 space-y-0.5">
                <span className="font-mono text-[9px] text-slate-400">10:45 AM | STORAGE AUDITOR</span>
                <p className="font-semibold text-slate-700">Storage calculations completed for {businesses.length} websites.</p>
              </div>
              <div className="p-2 bg-slate-50 rounded border-l-2 border-emerald-500 space-y-0.5">
                <span className="font-mono text-[9px] text-slate-400">09:12 AM | SUBSCRIPTION MGMT</span>
                <p className="font-semibold text-slate-700">Verified and compliant on Professional tier.</p>
              </div>
              <div className="p-2 bg-slate-50 rounded border-l-2 border-amber-500 space-y-0.5">
                <span className="font-mono text-[9px] text-slate-400">08:00 AM | TENANT ROUTER</span>
                <p className="font-semibold text-slate-700">Multi-tenant ingress routing isolated perfectly on all nodes.</p>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* CONFIRMATION DELETION MODAL */}
      {businessToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scale-up">
            
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="p-3 bg-rose-100 rounded-xl">
                <Trash2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">Delete Inactive Website?</h3>
                <p className="text-xs text-slate-500">Platform Administrator Action</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500">Website Name:</span>
                <span className="font-bold text-slate-800">{businessToDelete.name}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500">Website Tenant ID:</span>
                <span className="font-mono font-semibold text-slate-700">{businessToDelete.id}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500">Storage Reclaimed:</span>
                <span className="font-mono font-bold text-emerald-600">{businessToDelete.storage?.totalMB || 0} MB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Inactivity Period:</span>
                <span className="font-mono font-bold text-rose-600">{businessToDelete.activity?.daysInactive || 0} days inactive</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to permanently delete <strong>{businessToDelete.name}</strong>? This will remove all associated database records, catalog items, customer histories, and user accounts.
            </p>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setBusinessToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center space-x-1.5"
              >
                {isDeleting ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    <span>Deleting Website...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Confirm Delete Website</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
