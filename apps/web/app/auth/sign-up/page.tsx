import Link from "@/components/shared/link";
import ContinueWithGoogleButton from "@/features/auth/components/continue-with-google";
import SignUpForm from "@/features/auth/components/sign-up-form";
import { ROUTES } from "@/lib/routes";

export default function SignUpPage() {
  return (
    <div className="space-y-4 w-[75%] lg:w-[70%] mx-auto">
      <div className="space-y-1">
        <h2 className="h2">Create your account</h2>
        <span className="description">
          Get started with{" "}
          <span className="font-semibold text-foreground">Couldvault</span>{" "}
          today.
        </span>
      </div>
      <ContinueWithGoogleButton />
      <div className="flex items-center gap-4 text-muted-foreground">
        <hr className="grow" /> or <hr className="grow" />
      </div>
      <SignUpForm />
      <div className="flex gap-1 text-sm justify-center">
        <span className="text-muted-foreground">Already have an account?</span>
        <Link href={ROUTES.AUTH_SIGN_IN} variant="hover-underline">
          Sign in
        </Link>
      </div>
    </div>
  );
}
