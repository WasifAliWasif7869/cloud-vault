import type { Metadata } from "next";
import Link from "@/components/shared/link";
import AuthPageFooter from "@/features/auth/components/auth-page-footer";
import AuthPageHeader from "@/features/auth/components/auth-page-header";
import ContinueWithGoogleButton from "@/features/auth/components/continue-with-google";
import OrDivider from "@/features/auth/components/or-divider";
import SignInForm from "@/features/auth/components/sign-in-form";
import { ROUTES } from "@/lib/routes";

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

      <ContinueWithGoogleButton />
      <OrDivider>or continue with email</OrDivider>
      <SignInForm />

      <AuthPageFooter prompt="New to CloudVault?">
        <Link href={ROUTES.AUTH_SIGN_UP} variant="hover-underline">
          Create an account
        </Link>
      </AuthPageFooter>
    </>
  );
}
