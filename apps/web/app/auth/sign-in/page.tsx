import ContinueWithGoogleButton from "@/app/features/auth/components/continue-with-google";
import SignInForm from "@/app/features/auth/sign-in/sign-in-form";
import React from "react";

export default function SignInPage() {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="h2">Welcome back</h2>
        <span className="description">
          Sign in to your{" "}
          <span className="font-semibold text-foreground">DataNest</span>{" "}
          account.
        </span>
      </div>
      <ContinueWithGoogleButton />
      <div className="flex items-center gap-4 text-muted-foreground">
        <hr className="grow" /> or <hr className="grow" />
      </div>
      <SignInForm />
    </div>
  );
}
