import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { debounce } from "@/lib/helpers";
import { Search } from "lucide-react";
import { parseAsString, useQueryState } from "nuqs";

export default function GlobalNavbarSearch() {
  const [, setSearchQuery] = useQueryState(
    "search",
    parseAsString.withDefault(""),
  );
  const setSearch = debounce((search: string) => {
    setSearchQuery(search);
  }, 300);
  return (
    <InputGroup className="group shrink-0 max-w-fit h-auto border-0. ring-1 ring-border">
      <InputGroupInput
        className="w-22 pr-1 group-focus-within:w-40 transition-[width] duration-300 text-xs h-auto text-foreground-strong placeholder:text-muted-foreground"
        placeholder="Search Files"
        onChange={(e) => setSearch(e.target.value)}
      />
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
    </InputGroup>
  );
}
