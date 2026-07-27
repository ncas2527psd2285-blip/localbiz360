import React, { useState, useEffect } from "react";
import { AuthUser, BusinessSummary } from "../types";
import { Building2, ShieldCheck, UserCheck, KeyRound, Building, PlusCircle } from "lucide-react";

interface WorkspaceSelectorProps {
  onLoginSuccess: (user: AuthUser, token: string) => void;
  activeBusinessId: string | null;
  onBusinessSwitch: (businessId: string) => void;
}

export default function WorkspaceSelector({
  onLoginSuccess,
  activeBusinessId,
  onBusinessSwitch,
}: WorkspaceSelectorProps) {
  const [businesses, setBusinesses] = useState<BusinessSummary[]>([]);
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState("owner");
  const [password, setPassword] = useState("password");
  const [error, setError] = useState<string | null>(null);

  // Business registration states
  const [regBizName, setRegBizName] = useState("");
  const [regBizType, setRegBizType] = useState<"Beauty Salon" | "Medical Clinic" | "Grocery Store" | "Custom Retail">("Beauty Salon");
  const [regOwnerName, setRegOwnerName] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regSuccess, setRegSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/businesses")
      .then((res) => res.json())
      .then((data) => setBusinesses(data))
      .catch((err) => console.error("Error fetching businesses:", err));
  }, [regSuccess]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) {
        onLoginSuccess(data.user, data.token);
      } else {
        setError(data.message || "Invalid credentials");
      }
    } catch (err) {
      setError("Server connection failed. Please try again.");
    }
  };

  const handleRegisterBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRegSuccess(null);
    try {
      const res = await fetch("/api/auth/register-business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: regBizName,
          businessType: regBizType,
          ownerName: regOwnerName,
          username: regUsername,
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setRegSuccess("Business workspace successfully provisioned! Please log in.");
        setIsRegistering(false);
        // Autofill credentials
        setUsername(regUsername);
        setPassword(regPassword);
        // Reset states
        setRegBizName("");
        setRegOwnerName("");
        setRegUsername("");
        setRegPassword("");
      } else {
        setError(data.message || "Registration failed");
      }
    } catch (err) {
      setError("Server connection failed. Please try again.");
    }
  };

  return (
    <div id="workspace-selector-container" className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center items-center space-x-2 text-indigo-600">
          <Building2 className="h-10 w-10" />
          <span className="text-3xl font-bold tracking-tight font-sans text-slate-950">LocalBiz360</span>
        </div>
        <h2 className="mt-6 text-center text-xl font-medium text-slate-600">
          Cloud-Based Multi-Tenant SaaS Platform
        </h2>
        <p className="mt-1 text-center text-xs text-slate-400 font-mono">
          One Infrastructure • Isolated Data Segments
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm border border-slate-200/80 rounded-xl sm:px-10">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-sans">
              {error}
            </div>
          )}
          {regSuccess && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm font-sans">
              {regSuccess}
            </div>
          )}

          {!isRegistering ? (
            <form className="space-y-6" onSubmit={handleLogin}>
              <div>
                <label className="block text-sm font-medium text-slate-700">Username</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserCheck className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                    placeholder="e.g. owner, clinic_owner"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Password</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <KeyRound className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors cursor-pointer"
                >
                  Sign In to Workspace
                </button>
              </div>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-white text-slate-400 font-mono">OR SIMULATE MULTI-TENANCY</span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Quick Sandbox Credentials</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => { setUsername("admin"); setPassword("password"); }}
                    className="p-2 border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/60 rounded-lg text-left cursor-pointer col-span-2 flex items-center space-x-2"
                  >
                    <div className="h-2 w-2 rounded-full bg-indigo-600 animate-ping"></div>
                    <div>
                      <span className="font-bold block text-indigo-800">Platform Admin Control Panel</span>
                      <span className="text-slate-500 text-[10px]">User: admin / pass: password</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setUsername("owner"); setPassword("password"); }}
                    className="p-2 border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 text-left cursor-pointer"
                  >
                    <span className="font-semibold block text-slate-700">ABC Salon (Beauty)</span>
                    <span className="text-slate-500 text-[10px]">User: owner / pass: password</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setUsername("clinic_owner"); setPassword("password"); }}
                    className="p-2 border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 text-left cursor-pointer"
                  >
                    <span className="font-semibold block text-slate-700">XYZ Clinic (Medical)</span>
                    <span className="text-slate-500 text-[10px]">User: clinic_owner / pass: password</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setUsername("grocery_owner"); setPassword("password"); }}
                    className="p-2 border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 text-left cursor-pointer"
                  >
                    <span className="font-semibold block text-slate-700">Fresh Grocery (Store)</span>
                    <span className="text-slate-500 text-[10px]">User: grocery_owner / pass: password</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setUsername("manager"); setPassword("password"); }}
                    className="p-2 border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 text-left cursor-pointer"
                  >
                    <span className="font-semibold block text-slate-700">Salon Manager</span>
                    <span className="text-slate-500 text-[10px]">User: manager / pass: password</span>
                  </button>
                </div>
              </div>

              <div className="text-center mt-4">
                <button
                  type="button"
                  onClick={() => setIsRegistering(true)}
                  className="inline-flex items-center space-x-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Register a New Business Workspace</span>
                </button>
              </div>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleRegisterBusiness}>
              <h3 className="text-md font-bold text-slate-800 border-b border-slate-100 pb-2">
                Launch Business Segment
              </h3>
              
              <div>
                <label className="block text-xs font-medium text-slate-600">Business Name</label>
                <input
                  type="text"
                  required
                  value={regBizName}
                  onChange={(e) => setRegBizName(e.target.value)}
                  placeholder="e.g. Bella Vita Spa"
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Business Sector</label>
                <select
                  value={regBizType}
                  onChange={(e) => setRegBizType(e.target.value as any)}
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                >
                  <option value="Beauty Salon">Beauty Salon (Shampoo, haircut, manicures)</option>
                  <option value="Medical Clinic">Medical Clinic (Syringes, consultation)</option>
                  <option value="Grocery Store">Grocery Store (Milk, apples, pick-up delivery)</option>
                  <option value="Custom Retail">Custom Retail Store (General products)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Owner Full Name</label>
                <input
                  type="text"
                  required
                  value={regOwnerName}
                  onChange={(e) => setRegOwnerName(e.target.value)}
                  placeholder="e.g. Charles Darwin"
                  className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Desired Username</label>
                  <input
                    type="text"
                    required
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="e.g. darwin"
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Password</label>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between space-x-2">
                <button
                  type="button"
                  onClick={() => setIsRegistering(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  Back to Login
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  Create & Provision Tenant
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="mt-8 text-center text-xs text-slate-500">
        <div className="max-w-md mx-auto p-4 bg-white/60 border border-slate-200 rounded-lg shadow-sm">
          <span className="font-bold text-slate-700 block mb-1">💡 SaaS Multi-Tenancy Explanation</span>
          Each registered business gets a fully isolated workspace sandbox. Data, Customers, Inventory, Salaries, Invoices and AI analysis remain completely private and unreachable from other tenants, while sharing a single unified infrastructure.
        </div>
      </div>
    </div>
  );
}
