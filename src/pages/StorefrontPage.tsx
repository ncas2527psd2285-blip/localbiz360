import React from "react";
import CustomerStorefront from "../components/CustomerStorefront";
import { TenantBusiness } from "../types";

export const StorefrontPage: React.FC<{ tenant: TenantBusiness; onRefresh: () => void }> = (props) => (
  <CustomerStorefront {...props} />
);

export default StorefrontPage;
