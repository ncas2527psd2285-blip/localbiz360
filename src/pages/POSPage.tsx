import React from "react";
import POSManager from "../components/POSManager";
import { TenantBusiness } from "../types";

export const POSPage: React.FC<{ tenant: TenantBusiness; onRefresh: () => void }> = (props) => (
  <POSManager {...props} />
);

export default POSPage;
