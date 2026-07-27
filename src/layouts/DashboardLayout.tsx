import React from "react";
import { Cpu, LogOut, Building, RefreshCw, Info } from "lucide-react";
import { AuthUser, TenantBusiness } from "../types";

interface DashboardLayoutProps {
  user: AuthUser;
  tenantData: TenantBusiness | null;
  currentView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  onRefresh: () => void;
  isLoading: boolean;
  errorMsg: string | null;
  navItems: { id: string; label: string; icon: React.ComponentType<any> }[];
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  user,
  tenantData,
  currentView,
  onNavigate,
  onLogout,
  onRefresh,
  isLoading,
  errorMsg,
  navItems,
  children,
}) => {
  return (
    <div id="localbiz360-dashboard-root" className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
      {/* Sidebar Navigation */}
      <aside id="sidebar-navigation" className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Cpu className="h-6 w-6 text-indigo-400" />
            <span className="text-xl font-bold tracking-tight text-white font-sans">LocalBiz360</span>
          </div>
          <span className="text-[9px] bg-indigo-900/60 text-indigo-200 border border-indigo-700/50 px-1.5 py-0.5 rounded font-mono">
            SaaS v1.0
          </span>
        </div>

        {/* User Workspace Info Box */}
        <div className="p-4 mx-3 my-4 bg-slate-850 border border-slate-800 rounded-xl">
          <div className="flex items-center space-x-2.5">
            <div className="h-8 w-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm">
              {tenantData?.name.charAt(0) || "B"}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-white truncate">{tenantData?.name || "Loading Workspace..."}</h4>
              <p className="text-[10px] text-slate-400 truncate">{tenantData?.type || "Operational Sector"}</p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center px-3.5 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                }`}
              >
                <IconComponent className={`mr-2.5 h-4.5 w-4.5 ${isActive ? "text-white" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400 px-2 font-mono">
            <span>Isolated Tenant ID:</span>
            <span className="text-slate-300 font-bold max-w-[100px] truncate">{user.businessId}</span>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center px-4 py-2 text-xs font-bold text-red-400 hover:text-white bg-red-950/20 hover:bg-red-900/40 border border-red-900/30 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 mr-2" />
            <span>Switch Business / Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main id="main-content-area" className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header id="top-navigation-bar" className="bg-white border-b border-slate-200/80 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-mono">WORKSPACE:</span>
            <span className="text-sm font-bold text-slate-800 flex items-center space-x-1.5">
              <Building className="h-4 w-4 text-slate-500" />
              <span>{tenantData?.name || "LocalBiz360 Sandbox"}</span>
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <span className="text-xs font-bold text-slate-700 block">{user.name}</span>
              <span className="text-[10px] text-indigo-600 font-bold block">{user.role} Account</span>
            </div>

            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="p-1.5 text-slate-400 hover:text-indigo-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
              title="Synchronize Data Segments"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin text-indigo-600" : ""}`} />
            </button>
          </div>
        </header>

        <div id="workspace-view-content" className="p-6 max-w-7xl w-full mx-auto flex-1">
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm flex items-start space-x-2.5">
              <Info className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Backend Connection Issue</p>
                <p className="text-xs text-red-600 mt-1">{errorMsg}</p>
              </div>
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
