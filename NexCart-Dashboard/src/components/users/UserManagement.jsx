import { useTheme } from "../../context/useTheme";

function UserManagement({
  searchTerm,
  onSearchChange,
  onAddClick,
  isFormOpen,
  isEditing,
}) {
  const { isDark } = useTheme();

  return (
    <section
      className={`
        flex flex-col gap-5 rounded-2xl border p-5
        transition-colors duration-200
        sm:p-6 xl:flex-row xl:items-center xl:justify-between
        ${
          isDark
            ? "border-(--nc-dark-border) bg-(--nc-dark-card)"
            : "border-(--nc-border) bg-white"
        }
      `}
    >
      {/* LEFT: PAGE INFORMATION */}
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-(--nc-primary)" />

          <span className="text-xs font-bold uppercase tracking-[0.18em] text-(--nc-primary)">
            Store Management
          </span>
        </div>

        <h1
          className={`text-2xl font-bold tracking-tight sm:text-3xl ${
            isDark ? "text-white" : "text-(--nc-text)"
          }`}
        >
          Users Management
        </h1>

        <p
          className={`mt-1 text-sm ${
            isDark
              ? "text-(--nc-dark-muted)"
              : "text-(--nc-text-muted)"
          }`}
        >
          Manage your administrators and customers in one place.
        </p>
      </div>

      {/* RIGHT: SEARCH AND ADD USER */}
      <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">
        {/* Search */}
        <div
          className={`
            flex min-h-11 min-w-0 flex-1 items-center gap-3
            rounded-xl border px-4 transition
            focus-within:border-(--nc-primary)
            focus-within:ring-2 focus-within:ring-cyan-400/10
            xl:w-72
            ${
              isDark
                ? "border-(--nc-dark-border) bg-(--nc-dark-page)"
                : "border-(--nc-border) bg-slate-50"
            }
          `}
        >
          <i className="fa-solid fa-magnifying-glass text-sm text-(--nc-text-secondary)" />

          <input
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search users..."
            aria-label="Search users"
            className={`min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400 ${
              isDark ? "text-white" : "text-(--nc-text)"
            }`}
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="text-slate-400 transition hover:text-(--nc-primary)"
            >
              <i className="fa-solid fa-xmark" />
            </button>
          )}
        </div>

        {/* Add User */}
        <button
          type="button"
          onClick={onAddClick}
          className="
            inline-flex min-h-11 shrink-0 items-center
            justify-center gap-2 rounded-xl
            bg-(--nc-primary) px-5
            text-sm font-bold text-slate-950
            shadow-sm shadow-cyan-500/10
            transition-all duration-200
            hover:-translate-y-0.5
            hover:bg-(--nc-primary-hover)
            hover:shadow-lg hover:shadow-cyan-500/20
            active:translate-y-0
          "
        >
          <i className={`fa-solid ${isFormOpen ? "fa-minus" : "fa-plus"}`} />

          {isFormOpen ? "Close Form" : isEditing ? "Add New User" : "Add User"}
        </button>
      </div>
    </section>
  );
}

export default UserManagement;
