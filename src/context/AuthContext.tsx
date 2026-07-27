import React, { createContext, useContext, useState, useEffect } from "react";
import { AuthUser, TenantBusiness } from "../types";
import { apiRequest } from "../api/client";

interface AuthContextType {
  currentUser: AuthUser | null;
  currentBusinessId: string;
  tenant: TenantBusiness | null;
  loading: boolean;
  setCurrentUser: (user: AuthUser | null) => void;
  setCurrentBusinessId: (id: string) => void;
  refreshTenant: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem("localbiz_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [currentBusinessId, setCurrentBusinessId] = useState<string>(() => {
    return localStorage.getItem("localbiz_active_business") || "abc-salon";
  });

  const [tenant, setTenant] = useState<TenantBusiness | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchTenant = async () => {
    if (!currentBusinessId) return;
    setLoading(true);
    try {
      const data = await apiRequest<TenantBusiness>("/api/business", {}, currentBusinessId);
      setTenant(data);
    } catch (err) {
      console.error("AuthContext fetchTenant error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("localbiz_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("localbiz_user");
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentBusinessId) {
      localStorage.setItem("localbiz_active_business", currentBusinessId);
      fetchTenant();
    }
  }, [currentBusinessId]);

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem("localbiz_user");
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentBusinessId,
        tenant,
        loading,
        setCurrentUser,
        setCurrentBusinessId,
        refreshTenant: fetchTenant,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
