import { Button } from "@cloudvault/ui/components/button";
import Hint from "@/components/shared/hint";
import { FILE_HOTKEYS } from "@/features/my-files/lib/file-hotkeys";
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
      <Hint label="Back" shortcut={FILE_HOTKEYS.back[0]}>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Back"
          onClick={() => {
            if (!previousPath) return;
            setCurrentIndex(currentIndex - 1);
            router.push(previousPath);
          }}
          disabled={!previousPath}
        >
          <ArrowLeft />
        </Button>
      </Hint>
      <Hint label="Forward" shortcut={FILE_HOTKEYS.forward[0]}>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Forward"
          onClick={() => {
            if (!nextPath) return;
            setCurrentIndex(currentIndex + 1);
            router.push(nextPath);
          }}
          disabled={!nextPath}
        >
          <ArrowRight />
        </Button>
      </Hint>
    </div>
  );
}
