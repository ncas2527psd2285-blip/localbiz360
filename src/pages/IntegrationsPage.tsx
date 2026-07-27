import React from "react";
import IntegrationsManager from "../components/IntegrationsManager";
import { TenantBusiness } from "../types";

export const IntegrationsPage: React.FC<{ tenant: TenantBusiness; onRefresh: () => void }> = (props) => (
  <IntegrationsManager {...props} />
);

export default IntegrationsPage;
