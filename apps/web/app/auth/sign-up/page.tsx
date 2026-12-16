import type { Metadata } from "next";
import Link from "@/components/shared/link";
import AuthPageFooter from "@/features/auth/components/auth-page-footer";
import AuthPageHeader from "@/features/auth/components/auth-page-header";
import GoogleSignInSection from "@/features/auth/components/google-sign-in-section";
import SignUpForm from "@/features/auth/components/sign-up-form";
import SignUpsClosedNotice from "@/features/auth/components/sign-ups-closed-notice";
import { getPublicSettings } from "@/lib/public-settings";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Create your account",
  description:
    "Create a free CloudVault account and bring your uploads and Google Drive into one workspace.",
  robots: { index: false, follow: false },
};

export default async function SignUpPage() {
  const { features } = await getPublicSettings();

  return (
    <>
      <AuthPageHeader title="Create your account">
        Get started with CloudVault today — free, no card required.
      </AuthPageHeader>

      {features.signups ? (
        <>
          <GoogleSignInSection>or sign up with email</GoogleSignInSection>
          <SignUpForm />
        </>
      ) : (
        <SignUpsClosedNotice />
      )}

      <AuthPageFooter prompt="Already have an account?">
        <Link href={ROUTES.AUTH_SIGN_IN} variant="hover-underline">
          Sign in
        </Link>
      </AuthPageFooter>
    </>
  );
}
