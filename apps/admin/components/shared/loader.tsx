import { Loader2 } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const loaderVariants = cva("animate-spin", {
  variants: {
    size: {
      sm: "size-3",
      md: "size-4",
      lg: "size-6",
      xl: "size-8",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

interface LoaderProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof loaderVariants> {
  className?: string;
}

export default function Loader({ className, size, ...props }: LoaderProps) {
  return (
    <div
      className={cn("flex items-center justify-center grow", className)}
      {...props}
    >
      <Loader2
        className={cn(loaderVariants({ size }))}
        aria-label="Loading"
        role="status"
      />
    </div>
  );
}

export { loaderVariants };
