import {
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import {
  PLAN_FILTER_VALUES,
  ROLE_FILTER_VALUES,
  STATUS_FILTER_VALUES,
} from "../lib/users";

export const useUsersFilters = () => {
  const [filters, setFilters] = useQueryStates({
    q: parseAsString.withDefault(""),
    plan: parseAsStringLiteral(PLAN_FILTER_VALUES).withDefault("all"),
    status: parseAsStringLiteral(STATUS_FILTER_VALUES).withDefault("all"),
    role: parseAsStringLiteral(ROLE_FILTER_VALUES).withDefault("all"),
    page: parseAsInteger.withDefault(1),
  });

  return { filters, setFilters };
};
