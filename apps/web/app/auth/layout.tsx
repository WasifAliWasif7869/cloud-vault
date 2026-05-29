import React from "react";
import AuthLeftDetails from "../../features/auth/components/auth-left-details";
import Link from "@/components/shared/link";
import { ROUTES } from "@/lib/routes";
import { ArrowLeft } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex grow">
      <AuthLeftDetails />
      <div className="grow flex flex-col p-10 pb-20">
        <div className="basis-1/3">
          <Link href={ROUTES.HOME} variant="icon" size="lg">
            <ArrowLeft />
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
