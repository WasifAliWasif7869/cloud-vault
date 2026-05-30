"use client";

import {
  SidebarContent as Content,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { sidebarItems } from "./sidebar-items";

export default function SidebarContent() {
  const pathname = usePathname();

  const groups = new Map<string | undefined, typeof sidebarItems>();
  for (const item of sidebarItems) {
    const bucket = groups.get(item.groupName) ?? [];
    bucket.push(item);
    groups.set(item.groupName, bucket);
  }

  return (
    <Content className="*:p-0 p-2">
      {Array.from(groups.entries()).map(([groupName, items]) => (
        <SidebarGroup key={groupName ?? "__default"}>
          {groupName && <SidebarGroupLabel>{groupName}</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.activeLink ?? item.title}>
                  <SidebarMenuButton
                    isActive={pathname === item.activeLink}
                    tooltip={item.title}
                    render={<NextLink href={item.href} />}
                  >
                    {item.icon}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </Content>
  );
}
