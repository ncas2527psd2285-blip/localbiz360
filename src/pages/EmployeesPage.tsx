import React from "react";
import EmployeeProfiles from "../components/EmployeeProfiles";
import { TenantBusiness } from "../types";

export const EmployeesPage: React.FC<{ tenant: TenantBusiness; onRefresh: () => void }> = (props) => (
  <EmployeeProfiles {...props} />
);

export default EmployeesPage;
