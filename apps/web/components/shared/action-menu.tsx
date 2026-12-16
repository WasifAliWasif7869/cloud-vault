"use client";

import { Button, ButtonProps } from "@cloudvault/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@cloudvault/ui/components/dropdown-menu";
import { cn } from "@/lib/utils";
import { LinkProps as NextLinkProps } from "next/link";
import { ComponentProps, MouseEventHandler, ReactNode } from "react";
import Link from "./link";

export function ActionMenu(props: ComponentProps<typeof DropdownMenu>) {
  return <DropdownMenu {...props} />;
}

export function ActionMenuTrigger(
  props: ComponentProps<typeof DropdownMenuTrigger>,
) {
  return <DropdownMenuTrigger {...props} />;
}

export function ActionMenuContent(
  props: ComponentProps<typeof DropdownMenuContent>,
) {
  return <DropdownMenuContent {...props} />;
}

export function ActionMenuSeparator(
  props: ComponentProps<typeof DropdownMenuSeparator>,
) {
  return <DropdownMenuSeparator {...props} />;
}

const ITEM_INNER_CLASS = "flex w-full items-center gap-2 [&>svg]:size-5";

type ActionMenuButtonItemProps = Omit<ButtonProps, "onClick" | "children"> & {
  component?: "button";
  onClick: MouseEventHandler<HTMLButtonElement>;
  href?: never;
  children: ReactNode;
};

type ActionMenuLinkItemProps = Omit<
  ComponentProps<typeof Link>,
  "href" | "children"
> & {
  component: "link";
  href: NextLinkProps<string>["href"];
  onClick?: never;
  children: ReactNode;
};

export type ActionMenuItemProps =
  | ActionMenuButtonItemProps
  | ActionMenuLinkItemProps;

export function ActionMenuItem(props: ActionMenuItemProps) {
  if (props.component === "link") {
    const {
      component: _component,
      onClick: _onClick,
      href,
      className,
      children,
      ...linkProps
    } = props;
    return (
      <DropdownMenuItem className="p-0">
        <Link
          href={href}
          variant="none"
          className={cn(
            ITEM_INNER_CLASS,
            "rounded-md px-2 py-1.5 transition-colors duration-(--duration-fast) ease-out-quad hover:bg-muted hover:text-foreground hover:no-underline dark:hover:bg-muted/50",
            className,
          )}
          {...linkProps}
        >
          {children}
        </Link>
      </DropdownMenuItem>
    );
  }

  const {
    component: _component,
    href: _href,
    onClick,
    className,
    children,
    ...buttonProps
  } = props;
  return (
    <DropdownMenuItem className="p-0">
      <Button
        onClick={onClick}
        variant="ghost"
        className={cn(ITEM_INNER_CLASS, "justify-start", className)}
        {...buttonProps}
      >
        {children}
      </Button>
    </DropdownMenuItem>
  );
}
