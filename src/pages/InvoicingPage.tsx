import React from "react";
import InvoicingCreator from "../components/InvoicingCreator";
import { TenantBusiness } from "../types";

export const InvoicingPage: React.FC<{ tenant: TenantBusiness; onRefresh: () => void }> = (props) => (
  <InvoicingCreator {...props} />
);

export default InvoicingPage;
