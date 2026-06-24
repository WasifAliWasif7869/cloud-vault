import { Button } from "@/components/ui/button";
import { useNavigationStack } from "@/stores/use-navigation-stack";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function NavigationButtons() {
  const router = useRouter();
  const { stack, currentIndex, goBack, goForward } = useNavigationStack();
  const canGoBack = currentIndex > 0;
  const canGoForward = currentIndex < stack?.length - 1;

  return (
    <div className="flex shrink-0">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => {
          goBack();
          router.push(stack[currentIndex - 1]);
        }}
        disabled={!canGoBack}
      >
        <ArrowLeft />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => {
          goForward();
          router.push(stack[currentIndex + 1]);
        }}
        disabled={!canGoForward}
      >
        <ArrowRight />
      </Button>
    </div>
  );
}
