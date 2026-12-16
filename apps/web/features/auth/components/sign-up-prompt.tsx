import Link from "@/components/shared/link";
import { getPublicSettings } from "@/lib/public-settings";
import { ROUTES } from "@/lib/routes";
import AuthPageFooter from "./auth-page-footer";

export default async function SignUpPrompt() {
  const { features } = await getPublicSettings();
  if (!features.signups) return null;

  return (
    <AuthPageFooter prompt="New to CloudVault?">
      <Link href={ROUTES.AUTH_SIGN_UP} variant="hover-underline">
        Create an account
      </Link>
    </AuthPageFooter>
  );
}
