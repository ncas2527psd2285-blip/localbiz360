import React from "react";
import SmartAssistant from "../components/SmartAssistant";
import { TenantBusiness } from "../types";

export const SmartAssistantPage: React.FC<{ tenant: TenantBusiness; onRefresh: () => void }> = (props) => (
  <SmartAssistant {...props} />
);

export default SmartAssistantPage;
