import React, { useState } from "react";
import { TenantBusiness } from "../types";
import {
  Target,
  Check,
  UserPlus,
  Sparkles,
  Phone,
  Mail,
  Tag,
  Search
} from "lucide-react";

interface CRMManagerProps {
  tenant: TenantBusiness;
  onRefresh: () => void;
}

export default function CRMManager({ tenant, onRefresh }: CRMManagerProps) {
  const [activeSubTab, setActiveSubTab] = useState<"leads" | "groups">("leads");
  const [leadSearch, setLeadSearch] = useState("");
  const [leadStatusFilter, setLeadStatusFilter] = useState("all");

  // Lead Form state
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadSource, setLeadSource] = useState("Google Map");
  const [leadNotes, setLeadNotes] = useState("");

  // Local helper alerts
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const triggerSuccessMsg = (msg: string) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(null), 4000);
  };

  // Safe Fallbacks
  const leads = tenant.leads || [];
  const customers = tenant.customers || [];

  // Filtered Leads
  const filteredLeads = leads.filter((l) => {
    const matchesSearch = l.name.toLowerCase().includes(leadSearch.toLowerCase()) || 
                          l.phone.includes(leadSearch) ||
                          (l.email && l.email.toLowerCase().includes(leadSearch.toLowerCase()));
    const matchesFilter = leadStatusFilter === "all" || l.status === leadStatusFilter;
    return matchesSearch && matchesFilter;
  });

  // Action: Add Lead
  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName || !leadPhone) return;

    try {
      const res = await fetch("/api/crm/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": tenant.id,
        },
        body: JSON.stringify({
          name: leadName,
          phone: leadPhone,
          email: leadEmail || undefined,
          source: leadSource,
          notes: leadNotes || undefined,
        }),
      });

      if (res.ok) {
        setLeadName("");
        setLeadPhone("");
        setLeadEmail("");
        setLeadNotes("");
        setShowLeadForm(false);
        triggerSuccessMsg("New sales lead logged successfully!");
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Action: Update Lead Status
  const handleUpdateLeadStatus = async (leadId: string, status: string) => {
    try {
      const res = await fetch(`/api/crm/leads/${leadId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-business-id": tenant.id,
        },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        triggerSuccessMsg(`Lead status updated to ${status}`);
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // CRM Analytics
  const wonLeadsCount = leads.filter(l => l.status === "Won").length;
  const leadConversionRate = leads.length ? Math.round((wonLeadsCount / leads.length) * 100) : 0;

  return (
    <div id="crm-manager-root" className="space-y-6">
      
      {/* CRM Dashboard Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-1 z-10">
          <div className="flex items-center space-x-2 text-indigo-400">
            <Target className="h-4.5 w-4.5" />
            <span className="text-xs font-bold uppercase tracking-widest font-mono">Customer Relationship Management</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Leads & Customer Pipeline Center</h1>
          <p className="text-slate-400 text-xs max-w-2xl">
            Acquire leads, manage pipeline stages, categorize target customer segments, track conversion progress, and monitor relationship lifetime value patterns.
          </p>
        </div>

        {/* Quick KPI stats block */}
        <div className="flex items-center gap-4 shrink-0 z-10">
          <div className="bg-slate-850 border border-slate-850 rounded-xl px-4 py-3 text-center">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Leads Active</span>
            <span className="text-xl font-black text-indigo-400 font-mono">{leads.length}</span>
          </div>
          <div className="bg-slate-850 border border-slate-850 rounded-xl px-4 py-3 text-center">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Conversion</span>
            <span className="text-xl font-black text-emerald-400 font-mono">{leadConversionRate}%</span>
          </div>
          <div className="bg-slate-850 border border-slate-850 rounded-xl px-4 py-3 text-center">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Won Deals</span>
            <span className="text-xl font-black text-amber-400 font-mono">{wonLeadsCount}</span>
          </div>
        </div>
      </div>

      {actionSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs font-bold flex items-center space-x-2 animate-bounce">
          <Check className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* CRM Navigation Sub-tabs */}
      <div className="flex space-x-1 border-b border-slate-200 pb-px">
        <button
          onClick={() => setActiveSubTab("leads")}
          className={`pb-2.5 px-4 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeSubTab === "leads"
              ? "border-indigo-600 text-indigo-600 font-black"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Lead Pipeline Funnel ({leads.length})
        </button>
        <button
          onClick={() => setActiveSubTab("groups")}
          className={`pb-2.5 px-4 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeSubTab === "groups"
              ? "border-indigo-600 text-indigo-600 font-black"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Customer Segments ({customers.length})
        </button>
      </div>

      {/* SUB-TAB VIEW 1: LEAD PIPELINE FUNNEL */}
      {activeSubTab === "leads" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            
            {/* Search and Filters */}
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search leads by name/phone..."
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  className="pl-9 pr-3 py-1.5 w-full text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <select
                value={leadStatusFilter}
                onChange={(e) => setLeadStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-600 font-bold focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Qualified">Qualified</option>
                <option value="Proposal">Proposal</option>
                <option value="Won">Won</option>
                <option value="Lost">Lost</option>
              </select>
            </div>

            <button
              onClick={() => setShowLeadForm(!showLeadForm)}
              className="w-full sm:w-auto px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <UserPlus className="h-4 w-4" />
              <span>Acquire New Lead</span>
            </button>
          </div>

          {/* New Lead Creation Form */}
          {showLeadForm && (
            <form onSubmit={handleAddLead} className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4 animate-fade-in">
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center">
                <Sparkles className="h-4 w-4 text-indigo-500 mr-1.5" />
                Log Incoming Business Lead Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Contact Name *</label>
                  <input
                    type="text"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="e.g. Richard Hendricks"
                    className="w-full p-2 mt-1 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Phone Contact *</label>
                  <input
                    type="text"
                    required
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    placeholder="e.g. 555-0199"
                    className="w-full p-2 mt-1 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Email Address (Optional)</label>
                  <input
                    type="email"
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="richard@piedpiper.com"
                    className="w-full p-2 mt-1 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Lead Acquisition Source</label>
                  <select
                    value={leadSource}
                    onChange={(e) => setLeadSource(e.target.value)}
                    className="w-full p-2 mt-1 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Google Map">Google Maps Business Listing</option>
                    <option value="Website Contact Form">Website Inquiry</option>
                    <option value="Cold Call">Direct Walk-in/Call</option>
                    <option value="Referral">Client Recommendation</option>
                    <option value="Social Media">Social Media Inquiry</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block">Lead Notes / Requirements</label>
                <textarea
                  rows={2}
                  value={leadNotes}
                  onChange={(e) => setLeadNotes(e.target.value)}
                  placeholder="What is this lead interested in? (e.g., Service query, bulk package consultation, wholesale pricing)"
                  className="w-full p-2 mt-1 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowLeadForm(false)}
                  className="px-4 py-2 text-xs bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer"
                >
                  Log & Assign Lead
                </button>
              </div>
            </form>
          )}

          {/* Lead Pipeline Board Grid */}
          {filteredLeads.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-xl border border-slate-200/80 text-slate-400 text-xs">
              No leads currently matches your filter criterion.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between space-y-3 hover:shadow transition-shadow"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">{lead.name}</h4>
                        <span className="text-[10px] text-slate-400 font-mono">Captured: {lead.dateCreated}</span>
                      </div>
                      
                      <select
                        value={lead.status}
                        onChange={(e) => handleUpdateLeadStatus(lead.id, e.target.value)}
                        className={`text-[10px] font-bold rounded px-2 py-0.5 border focus:outline-none ${
                          lead.status === "New" ? "bg-blue-50 text-blue-700 border-blue-200" :
                          lead.status === "Contacted" ? "bg-amber-50 text-amber-700 border-amber-200" :
                          lead.status === "Qualified" ? "bg-indigo-50 text-indigo-700 border-indigo-200" :
                          lead.status === "Proposal" ? "bg-purple-50 text-purple-700 border-purple-200" :
                          lead.status === "Won" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                          "bg-red-50 text-red-700 border-red-200"
                        }`}
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Qualified">Qualified</option>
                        <option value="Proposal">Proposal</option>
                        <option value="Won">Won</option>
                        <option value="Lost">Lost</option>
                      </select>
                    </div>

                    <div className="space-y-1 text-xs text-slate-600 font-medium">
                      <div className="flex items-center space-x-1.5">
                        <Phone className="h-3 w-3 text-slate-400" />
                        <span className="font-mono">{lead.phone}</span>
                      </div>
                      {lead.email && (
                        <div className="flex items-center space-x-1.5">
                          <Mail className="h-3 w-3 text-slate-400" />
                          <span>{lead.email}</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-1.5 text-[10px] text-slate-400">
                        <Tag className="h-3 w-3" />
                        <span>Source: <strong className="text-slate-500">{lead.source}</strong></span>
                      </div>
                    </div>

                    {lead.notes && (
                      <div className="bg-slate-50 p-2.5 rounded-lg text-slate-500 text-xs italic border border-slate-100">
                        "{lead.notes}"
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Lead Funnel Stage:</span>
                    <span className="font-extrabold text-slate-700 uppercase tracking-wider">{lead.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB VIEW 2: CUSTOMER SEGMENTS */}
      {activeSubTab === "groups" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-5">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Automated Smart Groups Segment Analysis</h3>
            <p className="text-xs text-slate-500 mt-1">
              Your registered customers are dynamically classified by loyalty tier & visit histories to optimize targeted engagement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* VIP Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <span className="h-8 w-8 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center font-bold">VIP</span>
              <h4 className="text-xs font-bold text-slate-800">VIP Buyers (Tier-1)</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">Customers with high loyalty points who purchase regularly.</p>
              <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-[10px] font-mono">
                <span className="text-slate-400">Total Count:</span>
                <span className="font-extrabold text-slate-700">{customers.filter(c => c.loyaltyPoints > 20).length} customers</span>
              </div>
            </div>

            {/* Regulars */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <span className="h-8 w-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold">REG</span>
              <h4 className="text-xs font-bold text-slate-800">Regular Core Client</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">Customers with steady transaction history & active visits.</p>
              <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-[10px] font-mono">
                <span className="text-slate-400">Total Count:</span>
                <span className="font-extrabold text-slate-700">{customers.filter(c => c.loyaltyPoints >= 5 && c.loyaltyPoints <= 20).length} customers</span>
              </div>
            </div>

            {/* New Lead Convert */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <span className="h-8 w-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center font-bold">NEW</span>
              <h4 className="text-xs font-bold text-slate-800">Newly Onboarded</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">Recently added users who are yet to grow loyalty tiers.</p>
              <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-[10px] font-mono">
                <span className="text-slate-400">Total Count:</span>
                <span className="font-extrabold text-slate-700">{customers.filter(c => c.loyaltyPoints < 5).length} customers</span>
              </div>
            </div>

            {/* Dormant Leads */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <span className="h-8 w-8 bg-slate-100 text-slate-600 rounded-lg flex items-center justify-center font-bold">SLP</span>
              <h4 className="text-xs font-bold text-slate-800">Dormant / At Risk</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">Cold opportunities who haven't updated logs recently.</p>
              <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-[10px] font-mono">
                <span className="text-slate-400">Total Count:</span>
                <span className="font-extrabold text-slate-700">{leads.filter(l => l.status === "Lost").length} users</span>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
