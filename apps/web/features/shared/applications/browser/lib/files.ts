import mime from "mime-types";

export type PickedFile =
  | { kind: "home"; key: string; path: string; name: string }
  | { kind: "cloudvault"; key: string; documentId: string; name: string };

export const HOME_ROOT_LABEL = "Home";

const acceptTokens = (accept: string) =>
  accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);

export const matchesAccept = (
  accept: string,
  name: string,
  mimeType?: string,
) => {
  const tokens = acceptTokens(accept);
  if (!tokens.length) return true;

  const lowerName = name.toLowerCase();
  const type = (mimeType || mime.lookup(name) || "").toLowerCase();

  return tokens.some((token) => {
    if (token.startsWith(".")) return lowerName.endsWith(token);
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
};

export const homeBreadcrumbs = (path: string) => {
  const parts = path.split("/").filter(Boolean);
  return [
    { label: HOME_ROOT_LABEL, path: "" },
    ...parts.map((part, index) => ({
      label: part,
      path: parts.slice(0, index + 1).join("/"),
    })),
  ];
};
