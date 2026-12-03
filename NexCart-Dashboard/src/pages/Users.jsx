import { useCallback, useEffect, useMemo, useState } from "react";

import { getUsers } from "../api/users";

import UserManagement from "../components/users/UserManagement";
import UserStats from "../components/users/UserStats";
import UserForm from "../components/users/UserForm";
import UserTable from "../components/users/UserTable";

const USERS_PER_PAGE = 5;

// Supports the documented { count, users } response
// and common nested API response structures.
const extractUsers = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.users)) return response.users;
  if (Array.isArray(response?.data?.users)) return response.data.users;
  if (Array.isArray(response?.data)) return response.data;

  throw new Error("Unexpected users API response format.");
};

function Users() {
  // =========================================
  // STATE
  // =========================================

  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================
  // FETCH REAL USERS FROM API
  // =========================================

  const refreshUsers = useCallback(async () => {
    try {
      setError("");

      const response = await getUsers();
      const fetchedUsers = extractUsers(response);

      setUsers(fetchedUsers);
      return fetchedUsers;
    } catch (err) {
      console.error("Failed to fetch users:", err);

      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        (err.response?.status === 401
          ? "Unauthorized. Please log in with a valid API account."
          : err.response?.status === 403
            ? "You don't have permission to view users."
            : "Failed to load users. Please try again.");

      setError(message);
      return null;
    }
  }, []);

  // =========================================
  // INITIAL API REQUEST
  // =========================================

  useEffect(() => {
    let isMounted = true;

    const loadUsers = async () => {
      setIsLoading(true);

      try {
        const response = await getUsers();
        const fetchedUsers = extractUsers(response);

        if (isMounted) {
          setUsers(fetchedUsers);
          setError("");
        }
      } catch (err) {
        console.error("Failed to fetch users:", err);

        if (isMounted) {
          const message =
            err.response?.data?.message ||
            err.response?.data?.error ||
            (err.response?.status === 401
              ? "Unauthorized. Please log in with a valid API account."
              : err.response?.status === 403
                ? "You don't have permission to view users."
                : "Failed to load users. Please try again.");

          setError(message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  // =========================================
  // ADD USER
  // =========================================

  const handleAddUser = () => {
    if (isFormOpen && !editingUser) {
      setIsFormOpen(false);
      return;
    }

    setEditingUser(null);
    setIsFormOpen(true);
  };

  // =========================================
  // EDIT USER
  // =========================================

  const handleEditUser = (user) => {
    setEditingUser(user);
    setIsFormOpen(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================================
  // CLOSE FORM
  // =========================================

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingUser(null);
  };

  // =========================================
  // SAVE USER
  // =========================================

  const handleUserSaved = async () => {
    await refreshUsers();

    setCurrentPage(1);
    handleCloseForm();
  };

  // =========================================
  // SEARCH USERS
  // =========================================

  const filteredUsers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return users;

    return users.filter((user) => {
      return (
        user.username?.toLowerCase().includes(search) ||
        user.name?.toLowerCase().includes(search) ||
        user.email?.toLowerCase().includes(search) ||
        user.phone?.toLowerCase().includes(search) ||
        user.role?.toLowerCase().includes(search) ||
        String(user.id ?? user._id ?? "").includes(search)
      );
    });
  }, [users, searchTerm]);

  // =========================================
  // PAGINATION
  // =========================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / USERS_PER_PAGE),
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * USERS_PER_PAGE;

  const currentUsers = filteredUsers.slice(
    startIndex,
    startIndex + USERS_PER_PAGE,
  );

  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1,
  );

  // =========================================
  // SEARCH HANDLER
  // =========================================

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  // =========================================
  // USERS UPDATE HANDLER
  // =========================================

  const handleUsersChange = (updatedUsers) => {
    // Temporary UI state update.
    // Persistent API operations will be connected
    // through UserTable and UserForm.
    setUsers(updatedUsers);

    const search = searchTerm.trim().toLowerCase();

    const updatedFilteredUsers = updatedUsers.filter((user) => {
      return (
        !search ||
        user.username?.toLowerCase().includes(search) ||
        user.name?.toLowerCase().includes(search) ||
        user.email?.toLowerCase().includes(search) ||
        user.phone?.toLowerCase().includes(search) ||
        user.role?.toLowerCase().includes(search) ||
        String(user.id ?? user._id ?? "").includes(search)
      );
    });

    const updatedTotalPages = Math.max(
      1,
      Math.ceil(updatedFilteredUsers.length / USERS_PER_PAGE),
    );

    setCurrentPage((page) => Math.min(page, updatedTotalPages));
  };

  // =========================================
  // PAGE UI
  // =========================================

  return (
    <div
      className="
        w-full min-w-0 min-h-full
        space-y-6
        pt-6
        bg-transparent
        text-(--nc-text-primary)
        transition-colors duration-200
      "
    >
      {/* ROW 1: USER MANAGEMENT */}

      <UserManagement
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onAddClick={handleAddUser}
        isFormOpen={isFormOpen}
        isEditing={Boolean(editingUser)}
      />

      {/* ADD / EDIT USER FORM */}

      {isFormOpen && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
          <UserForm
            key={editingUser?._id ?? editingUser?.id ?? "new-user"}
            user={editingUser}
            onSaved={handleUserSaved}
            onCancel={handleCloseForm}
          />
        </div>
      )}

      {/* LOADING STATE */}

      {isLoading && (
        <div
          className="
            flex min-h-48 flex-col items-center justify-center gap-3
            rounded-2xl border
            border-(--nc-border-color)
            bg-(--nc-surface)
          "
        >
          <i className="fa-solid fa-spinner fa-spin text-2xl text-(--nc-primary)" />
          <p className="text-sm text-(--nc-text-secondary)">
            Loading users from the server...
          </p>
        </div>
      )}

      {/* ERROR STATE */}

      {!isLoading && error && (
        <div
          className="
            flex flex-col items-center justify-center gap-3
            rounded-2xl border border-red-500/30
            bg-red-500/5 p-8 text-center
          "
        >
          <i className="fa-solid fa-circle-exclamation text-3xl text-red-500" />

          <p className="font-semibold text-red-500">{error}</p>

          <button
            type="button"
            onClick={refreshUsers}
            className="
              rounded-lg px-5 py-2.5
              bg-(--nc-primary)
              font-semibold text-slate-950
              transition-opacity hover:opacity-80
            "
          >
            <i className="fa-solid fa-rotate-right mr-2" />
            Try Again
          </button>
        </div>
      )}

      {/* USER CONTENT */}

      {!isLoading && !error && (
        <>
          {/* ROW 2: USER STATISTICS */}

          <UserStats users={users} />

          {/* USERS TABLE */}

          <UserTable
            users={currentUsers}
            onEdit={handleEditUser}
            onUsersChange={handleUsersChange}
          />

          {/* PAGINATION */}

          <div
            className="
              flex flex-col gap-4
              rounded-2xl border p-4
              border-(--nc-border-color)
              bg-(--nc-surface)
              text-(--nc-text-primary)
              shadow-(--nc-card-shadow)
              transition-colors duration-200
              sm:flex-row sm:items-center sm:justify-between
            "
          >
            <p className="text-sm text-(--nc-text-secondary)">
              Showing{" "}
              <span className="font-bold text-(--nc-primary)">
                {filteredUsers.length === 0 ? 0 : startIndex + 1}
              </span>{" "}
              to{" "}
              <span className="font-bold text-(--nc-primary)">
                {Math.min(startIndex + USERS_PER_PAGE, filteredUsers.length)}
              </span>{" "}
              of{" "}
              <span className="font-bold text-(--nc-text-primary)">
                {filteredUsers.length}
              </span>{" "}
              users
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="
                  flex h-9 items-center gap-2
                  rounded-lg border px-3
                  border-(--nc-border-color)
                  text-sm font-semibold
                  text-(--nc-text-secondary)
                  transition-all duration-200
                  hover:bg-(--nc-hover-bg)
                  hover:text-(--nc-primary)
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
              >
                <i className="fa-solid fa-chevron-left text-xs" />
                <span className="hidden sm:inline">Previous</span>
              </button>

              {pageNumbers.map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  aria-current={currentPage === page ? "page" : undefined}
                  className={`
                    h-9 min-w-9 rounded-lg px-3
                    text-sm font-bold
                    transition-all duration-200
                    ${
                      currentPage === page
                        ? "bg-(--nc-primary) text-slate-950 shadow-md shadow-cyan-500/20"
                        : "text-(--nc-text-secondary) hover:bg-(--nc-hover-bg) hover:text-(--nc-primary)"
                    }
                  `}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                className="
                  flex h-9 items-center gap-2
                  rounded-lg border px-3
                  border-(--nc-border-color)
                  text-sm font-semibold
                  text-(--nc-text-secondary)
                  transition-all duration-200
                  hover:bg-(--nc-hover-bg)
                  hover:text-(--nc-primary)
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
              >
                <span className="hidden sm:inline">Next</span>
                <i className="fa-solid fa-chevron-right text-xs" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Users;
