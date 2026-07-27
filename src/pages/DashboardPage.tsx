import React from "react";
import DashboardHome from "../components/DashboardHome";
import { TenantBusiness } from "../types";

interface DashboardPageProps {
  tenant: TenantBusiness;
  onNavigate: (tab: string) => void;
  onRefresh: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = (props) => {
  return <DashboardHome {...props} />;
};

export default DashboardPage;
