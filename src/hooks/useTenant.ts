import { useState, useEffect, useCallback } from "react";
import { TenantBusiness } from "../types";
import { apiRequest } from "../api/client";

export function useTenant(initialBusinessId: string) {
  const [businessId, setBusinessId] = useState<string>(initialBusinessId);
  const [tenant, setTenant] = useState<TenantBusiness | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTenant = useCallback(async () => {
    if (!businessId) return;
    setLoading(true);
    try {
      const data = await apiRequest<TenantBusiness>("/api/business", {}, businessId);
      setTenant(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Failed to load business tenant details");
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    fetchTenant();
  }, [fetchTenant]);

  return { businessId, setBusinessId, tenant, setTenant, loading, error, refreshTenant: fetchTenant };
}

export default useTenant;
