import React from "react";
import WorkspaceSelector from "../components/WorkspaceSelector";
import { AuthUser } from "../types";

interface LoginPageProps {
  onSelectBusiness: (bizId: string) => void;
  onLoginSuccess: (user: AuthUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = (props) => {
  return <WorkspaceSelector {...props} />;
};

export default LoginPage;
