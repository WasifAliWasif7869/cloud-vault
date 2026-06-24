import Link from "@/components/shared/link";
import ContinueWithGoogleButton from "@/features/auth/components/continue-with-google";
import SignInForm from "@/features/auth/components/sign-in-form";
import { ROUTES } from "@/lib/routes";

export default function SignInPage() {
  return (
    <div className="space-y-4 w-[75%] lg:w-[70%] mx-auto">
      <div className="space-y-1">
        <h2 className="h2">Welcome back</h2>
        <span className="description">
          Sign in to your{" "}
          <span className="font-semibold text-foreground">Couldvault</span>{" "}
          account.
        </span>
      </div>
      <ContinueWithGoogleButton />
      <div className="flex items-center gap-4 text-muted-foreground">
        <hr className="grow" /> or <hr className="grow" />
      </div>
      <SignInForm />
      <div className="flex gap-1 text-sm justify-center">
        <span className="text-muted-foreground">New to Couldvault?</span>
        <Link href={ROUTES.AUTH_SIGN_UP} variant="hover-underline">
          Create an account
        </Link>
      </div>
    </div>
  );
}
