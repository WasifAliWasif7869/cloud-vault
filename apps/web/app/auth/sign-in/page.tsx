import type { Metadata } from "next";
import AuthPageHeader from "@/features/auth/components/auth-page-header";
import GoogleSignInSection from "@/features/auth/components/google-sign-in-section";
import SignInForm from "@/features/auth/components/sign-in-form";
import SignUpPrompt from "@/features/auth/components/sign-up-prompt";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to your CloudVault account to reach your files, uploads, and connected Google Drive.",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return (
    <>
      <AuthPageHeader title="Welcome back">
        Sign in to your CloudVault account to pick up where you left off.
      </AuthPageHeader>

      <GoogleSignInSection>or continue with email</GoogleSignInSection>
      <SignInForm />

      <SignUpPrompt />
    </>
  );
}
