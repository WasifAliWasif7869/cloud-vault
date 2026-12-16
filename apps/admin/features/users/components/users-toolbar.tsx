import UserFilterMenus from "./user-filter-menus";
import UserSearch from "./user-search";

export default function UsersToolbar() {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
      <UserSearch />
      <UserFilterMenus />
    </div>
  );
}
