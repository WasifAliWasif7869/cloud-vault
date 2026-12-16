import { cn } from "@/lib/utils";
import { cva, VariantProps } from "class-variance-authority";
import { LinkProps as BaseProps, default as NextLink } from "next/link";
import type { Route } from "next";
import { buttonVariants } from "@cloudvault/ui/components/button";

interface LinkProps<T extends Route = Route> extends BaseProps<T> {
  children: React.ReactNode;
  variant?: VariantProps<typeof linkVariants>["variant"];
  size?: VariantProps<typeof linkVariants>["size"];
  className?: string;
}

const linkVariants = cva("text-foreground hover:underline", {
  variants: {
    variant: {
      link: "hover:text-foreground-strong",
      icon: `${buttonVariants({ variant: "ghost", size: "icon-lg" })} [&_svg]:size-5`,
      "hover-underline": "text-foreground-strong",
      none: "hover:no-underline",
    },
    size: {
      lg: "h1",
      md: "h2",
      sm: "h3",
      none: "none",
    },
  },
  defaultVariants: {
    variant: "link",
    size: "none",
  },
});

export default function Link<T extends Route = Route>({
  href,
  children,
  variant = "link",
  className,
  size = "none",
  ...props
}: LinkProps<T>) {
  return (
    <NextLink
      href={href}
      className={cn(linkVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </NextLink>
  );
}
