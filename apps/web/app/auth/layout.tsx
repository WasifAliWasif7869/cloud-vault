import React from "react";
import AuthLeftDetails from "../features/auth/components/auth-left-details";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex grow">
      <AuthLeftDetails />
      {children}
    </div>
  );
}
