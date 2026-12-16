import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all duration-(--duration-fast) ease-out-quad outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        brand:
          "disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer",
        secondary:
          "disabled:pointer-events-none disabled:text-muted-foreground bg-secondary text-secondary-foreground hover:bg-accent hover:text-foreground-strong cursor-pointer",
        outline:
          "disabled:pointer-events-none disabled:text-muted-foreground border-border bg-transparent text-foreground hover:bg-accent hover:text-foreground-strong cursor-pointer",
        ghost:
          "disabled:pointer-events-none disabled:text-muted-foreground text-foreground hover:text-foreground-strong hover:bg-accent cursor-pointer",
        link: "disabled:pointer-events-none disabled:text-muted-foreground text-primary-text underline-offset-4 hover:underline cursor-pointer",
        destructive:
          "disabled:pointer-events-none disabled:opacity-50 bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer",
        "hover-destructive":
          "disabled:pointer-events-none disabled:text-muted-foreground text-foreground hover:text-foreground-strong hover:bg-destructive cursor-pointer",
        "active-primary":
          "border-border bg-muted text-foreground not-data-active:hover:bg-accent not-data-active:hover:text-foreground-strong data-active:border-transparent data-active:bg-primary data-active:text-primary-foreground data-active:font-medium",
        sidebar:
          "not-data-active:hover:bg-accent not-data-active:hover:text-foreground-strong [&>svg]:size-4 flex gap-2 justify-start data-active:border-primary/30 data-active:bg-primary/20 data-active:text-primary-text data-active:[&>svg]:text-primary-text",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xl: "h-11 gap-2 rounded-xl px-5 text-base has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4 [&_svg:not([class*='size-'])]:size-5",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
        "icon-xl": "size-11 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants>;

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
