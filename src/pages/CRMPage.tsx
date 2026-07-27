import React from "react";
import CRMManager from "../components/CRMManager";
import { TenantBusiness } from "../types";

export const CRMPage: React.FC<{ tenant: TenantBusiness; onRefresh: () => void }> = (props) => (
  <CRMManager {...props} />
);

export default CRMPage;
