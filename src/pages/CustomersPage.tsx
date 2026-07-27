import React from "react";
import CustomerManager from "../components/CustomerManager";
import { TenantBusiness } from "../types";

interface CustomersPageProps {
  tenant: TenantBusiness;
  onRefresh: () => void;
}

export const CustomersPage: React.FC<CustomersPageProps> = (props) => {
  return <CustomerManager {...props} />;
};

export default CustomersPage;
