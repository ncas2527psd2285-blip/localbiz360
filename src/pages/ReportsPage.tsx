import React from "react";
import ReportsGenerator from "../components/ReportsGenerator";
import { TenantBusiness } from "../types";

interface ReportsPageProps {
  tenant: TenantBusiness;
}

export const ReportsPage: React.FC<ReportsPageProps> = (props) => {
  return <ReportsGenerator {...props} />;
};

export default ReportsPage;
