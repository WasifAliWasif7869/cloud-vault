import type { ReactNode } from "react";
import { getPublicSettings } from "@/lib/public-settings";
import ContinueWithGoogleButton from "./continue-with-google";
import OrDivider from "./or-divider";

export default async function GoogleSignInSection({
  children,
}: {
  children: ReactNode;
}) {
  const { features } = await getPublicSettings();
  if (!features.googleSignIn) return null;

  return (
    <>
      <ContinueWithGoogleButton />
      <OrDivider>{children}</OrDivider>
    </>
  );
}
