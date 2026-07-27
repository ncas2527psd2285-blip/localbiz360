import React from "react";

export const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans text-slate-800">
      <div className="w-full max-w-4xl">{children}</div>
    </div>
  );
};

export default AuthLayout;
