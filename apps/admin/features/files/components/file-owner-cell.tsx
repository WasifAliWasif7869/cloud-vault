import type { Route } from "next";
import NextLink from "next/link";
import type { FileOwner } from "../lib/files";

export default function FileOwnerCell({ owner }: { owner: FileOwner | null }) {
  if (!owner) return <span className="text-muted-foreground">Deleted user</span>;

  return (
    <NextLink
      href={`/users/${owner.id}` as Route}
      className="flex min-w-0 flex-col leading-tight hover:underline"
    >
      <span className="truncate text-foreground">{owner.name}</span>
      <span className="truncate text-xs text-muted-foreground">
        {owner.email}
      </span>
    </NextLink>
  );
}
