import React from "react";
import AuthLeftDetails from "../features/auth/components/auth-left-details";
import Link from "@/components/shared/link";
import { ArrowLeft } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex grow">
      <AuthLeftDetails />
      <div className="basis-1/2 flex flex-col p-10 pb-20">
        <div className="basis-1/5">
          <Link href="/" variant="button-ghost" size="lg">
            <ArrowLeft className="size-5" />
          </Link>
        </div>
        <div className="max-w-[70%] w-[70%] mx-auto grow">{children}</div>
      </div>
    </div>
  );
}
