import type { Metadata } from "next";
import Link from "@/components/shared/link";
import AuthPageFooter from "@/features/auth/components/auth-page-footer";
import AuthPageHeader from "@/features/auth/components/auth-page-header";
import ContinueWithGoogleButton from "@/features/auth/components/continue-with-google";
import OrDivider from "@/features/auth/components/or-divider";
import SignUpForm from "@/features/auth/components/sign-up-form";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Create your account",
  description:
    "Create a free CloudVault account and bring your uploads and Google Drive into one workspace.",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <>
      <AuthPageHeader title="Create your account">
        Get started with CloudVault today — free, no card required.
      </AuthPageHeader>

      <ContinueWithGoogleButton />
      <OrDivider>or sign up with email</OrDivider>
      <SignUpForm />

      <AuthPageFooter prompt="Already have an account?">
        <Link href={ROUTES.AUTH_SIGN_IN} variant="hover-underline">
          Sign in
        </Link>
      </AuthPageFooter>
    </>
  );
}
