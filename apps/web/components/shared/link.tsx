import { cn } from "@/lib/utils";
import { cva, VariantProps } from "class-variance-authority";
import { LinkProps as BaseProps, default as NextLink } from "next/link";
import { HTMLProps } from "react";
import { buttonVariants } from "../ui/button";

interface LinkProps
  extends
    BaseProps,
    Omit<HTMLProps<HTMLAnchorElement>, "as" | "href" | "size"> {
  children: React.ReactNode;
  variant?: VariantProps<typeof linkVariants>["variant"];
  size?: VariantProps<typeof linkVariants>["size"];
}

const linkVariants = cva("text-foreground hover:underline", {
  variants: {
    variant: {
      link: "hover:text-accent-hover",
      icon: `${buttonVariants({ variant: "ghost", size: "icon-lg" })} [&_svg]:size-5`,
      none: "",
    },
    size: {
      lg: "h1",
      md: "h2",
      sm: "h3",
    },
  },
  defaultVariants: {
    variant: "link",
    size: "md",
  },
});

export default function Link({
  href,
  children,
  variant = "link",
  className,
  size = "md",
}: LinkProps) {
  return (
    <NextLink
      href={href}
      className={cn(linkVariants({ variant, size }), className)}
    >
      {children}
    </NextLink>
  );
}
