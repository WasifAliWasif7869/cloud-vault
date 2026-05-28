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
  extends React.SVGAttributes<SVGSVGElement>,
    VariantProps<typeof loaderVariants> {
  className?: string;
}

export default function Loader({ className, size, ...props }: LoaderProps) {
  return (
    <Loader2
      className={cn(loaderVariants({ size, className }))}
      aria-label="Loading"
      role="status"
      {...props}
    />
  );
}

export { loaderVariants };
