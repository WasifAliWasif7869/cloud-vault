import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Search } from "lucide-react";
import { parseAsString, useQueryState } from "nuqs";

export default function GlobalNavbarSearch() {
  const [search, setSearch] = useQueryState(
    "search",
    parseAsString.withDefault(""),
  );
  return (
    <InputGroup className="group shrink-0 max-w-fit h-auto border-0. ring-1 ring-border">
      <InputGroupInput
        className="w-22 pr-1 group-focus-within:w-40 transition-[width] duration-300 text-xs h-auto text-foreground-lighter placeholder:text-muted-foreground"
        value={search}
        placeholder="Search Files"
        onChange={(e) => setSearch(e.target.value)}
      />
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
    </InputGroup>
  );
}
