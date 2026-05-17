import GoogleIcon from "@/components/icons/google-icon";
import { Button } from "@/components/ui/button";

export default function ContinueWithGoogleButton() {
  return (
    <Button variant="outline" size="lg" className="w-full">
      <GoogleIcon /> Continue With Google
    </Button>
  );
}
