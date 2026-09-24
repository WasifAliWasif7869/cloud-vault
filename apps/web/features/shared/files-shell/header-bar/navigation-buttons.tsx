import { Button } from "@/components/ui/button";
import { useNavigationStack } from "@/stores/use-navigation-stack";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function NavigationButtons() {
  const router = useRouter();
  const { stack, currentIndex, setCurrentIndex } = useNavigationStack();
  const previousPath = stack[currentIndex - 1];
  const nextPath = stack[currentIndex + 1];

  return (
    <div className="flex shrink-0">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => {
          if (!previousPath) return;
          setCurrentIndex(currentIndex - 1);
          router.push(previousPath);
        }}
        disabled={!previousPath}
      >
        <ArrowLeft />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => {
          if (!nextPath) return;
          setCurrentIndex(currentIndex + 1);
          router.push(nextPath);
        }}
        disabled={!nextPath}
      >
        <ArrowRight />
      </Button>
    </div>
  );
}
