import { NuqsAdapter } from "nuqs/adapters/next";

export default function NuqsProvider({ children }: { children: React.ReactNode }) {
  return <NuqsAdapter>{children}</NuqsAdapter>;
}
