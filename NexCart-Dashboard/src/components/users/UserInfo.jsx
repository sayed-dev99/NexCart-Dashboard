import UserActions from "../common/UserActions";
import { useTheme } from "../../context/ThemeContext";

function UserInfo({ user, onEdit, onUsersChange, variant = "table" }) {
  const { isDark } = useTheme();

  // Support both API and local ID formats.
  const userId = user._id ?? user.id;

  const username = user.username || user.name || "Unknown User";

  const isVerified = Boolean(user.verified ?? user.isVerified);

  const initials = username
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const isAdmin = user.role?.toLowerCase() === "admin";

  const nameColor = isDark ? "text-white" : "text-(--nc-text)";

  const mutedColor = isDark
    ? "text-(--nc-dark-muted)"
    : "text-(--nc-text-muted)";

  const secondaryColor = isDark ? "text-slate-300" : "text-slate-600";

  const roleBadge = isAdmin
    ? "bg-violet-500/10 text-violet-500"
    : "bg-blue-500/10 text-blue-500";

  const verificationBadge = isVerified ? "text-emerald-500" : "text-amber-500";

  // =========================================
  // USER IDENTITY
  // =========================================

  const userIdentity = (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--nc-primary)/10 text-sm font-bold text-(--nc-primary)">
        {initials || "U"}
      </div>

      <div className="min-w-0">
        <p className={`truncate text-sm font-bold ${nameColor}`}>{username}</p>

        <p className={`mt-1 text-xs ${mutedColor}`}>ID: #{userId || "N/A"}</p>
      </div>
    </div>
  );

  // =========================================
  // ROLE BADGE
  // =========================================

  const roleBadgeContent = (
    <span
      className={`
        inline-flex w-fit items-center gap-1.5
        rounded-full px-3 py-1.5 text-xs font-bold
        ${roleBadge}
      `}
    >
      <i className={`fa-solid ${isAdmin ? "fa-shield-halved" : "fa-user"}`} />

      {isAdmin ? "Admin" : "Customer"}
    </span>
  );

  // =========================================
  // VERIFICATION STATUS
  // =========================================

  const verificationStatus = (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${verificationBadge}`}
    >
      <i
        className={`fa-solid ${isVerified ? "fa-circle-check" : "fa-clock"}`}
      />

      {isVerified ? "Verified" : "Pending"}
    </span>
  );

  // =========================================
  // USER ACTIONS
  // =========================================

  const actions = (
    <UserActions
      user={{ ...user, id: userId }}
      onEdit={onEdit}
      onUsersChange={onUsersChange}
    />
  );

  // =========================================
  // DESKTOP TABLE ROW
  // =========================================

  if (variant === "table") {
    return (
      <tr
        className={`
          border-b transition-colors duration-200
          ${
            isDark
              ? "border-(--nc-dark-border) hover:bg-white/[0.025]"
              : "border-(--nc-border) hover:bg-slate-50"
          }
        `}
      >
        {/* User */}

        <td className="px-5 py-4">
          {userIdentity}
        </td>

        {/* Email */}

        <td className="px-5 py-4">
          <p className={`min-w-48 text-sm ${secondaryColor}`}>
            {user.email || "Not provided"}
          </p>
        </td>

        {/* Phone */}

        <td className="px-5 py-4">
          <p className={`min-w-32 text-sm ${secondaryColor}`}>
            {user.phone || "Not provided"}
          </p>
        </td>

        {/* Role */}

        <td className="px-5 py-4">
          {roleBadgeContent}
        </td>

        {/* Verification */}

        <td className="px-5 py-4">
          {verificationStatus}
        </td>

        {/* Actions */}

        <td className="px-5 py-4">
          {actions}
        </td>
      </tr>
    );
  }

  // =========================================
  // RESPONSIVE MOBILE / TABLET CARD
  // =========================================

  return (
    <div
      className={`
        min-w-0 overflow-hidden rounded-xl border p-4
        transition-all duration-200
        hover:-translate-y-0.5
        ${
          isDark
            ? "border-(--nc-dark-border) bg-(--nc-dark-page)/50 hover:border-(--nc-primary)/40"
            : "border-(--nc-border) bg-slate-50 hover:border-(--nc-primary)/50"
        }
      `}
    >
      {/* User identity and role */}

      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        {userIdentity}
        {roleBadgeContent}
      </div>

      {/* User information */}

      <div
        className={`
          mt-4 grid grid-cols-1 gap-3 border-t pt-4
          sm:grid-cols-2
          ${
            isDark
              ? "border-(--nc-dark-border)"
              : "border-(--nc-border)"
          }
        `}
      >
        {/* Email */}

        <div className="min-w-0">
          <p
            className={`mb-1 text-[10px] font-bold uppercase tracking-wider ${mutedColor}`}
          >
            Email Address
          </p>

          <p className={`break-all text-sm ${secondaryColor}`}>
            {user.email || "Not provided"}
          </p>
        </div>

        {/* Phone */}

        <div className="min-w-0">
          <p
            className={`mb-1 text-[10px] font-bold uppercase tracking-wider ${mutedColor}`}
          >
            Phone
          </p>

          <p className={`break-words text-sm ${secondaryColor}`}>
            {user.phone || "Not provided"}
          </p>
        </div>
      </div>

      {/* Verification and actions */}

      <div
        className={`
          mt-4 flex flex-col gap-4 border-t pt-4
          sm:flex-row sm:items-center sm:justify-between
          ${
            isDark
              ? "border-(--nc-dark-border)"
              : "border-(--nc-border)"
          }
        `}
      >
        {verificationStatus}

        <div className="flex justify-end">
          <Actions />
        </div>
      </div>
    </div>
  );
}

export default UserInfo;
