/* =========================================
   NEXCART - USER ACTIONS
   Real API Integration + Notifications
========================================= */

import { useState } from "react";
import { toast } from "react-toastify";
import {
  deleteUser as deleteUserApi,
  getUsers as getUsersApi,
} from "../../api/users";

import UserDetailsModal from "../users/UserDetailsModal";
import { changeUserRole } from "../../api/auth";
import { createPortal } from "react-dom";

function UserActions({ user, onEdit, onUsersChange }) {
const [isDeleting, setIsDeleting] = useState(false);
const [showUserDetails, setShowUserDetails] = useState(false);
const [isChangingRole, setIsChangingRole] = useState(false);
const [showRoleModal, setShowRoleModal] = useState(false);
const [showDeleteModal, setShowDeleteModal] = useState(false);


  const userId = user?._id ?? user?.id;
  const username = user?.username || user?.name || "this user";
  const isAdmin = user?.role?.toLowerCase() === "admin";

  // =========================================
  // REFRESH USERS FROM API
  // =========================================

  const refreshUsers = async () => {
    if (!onUsersChange) return;

    const response = await getUsersApi();

    const updatedUsers = Array.isArray(response)
      ? response
      : (response?.users ?? response?.data?.users ?? response?.data);

    if (!Array.isArray(updatedUsers)) {
      throw new Error("Unable to refresh the users list.");
    }

    onUsersChange(updatedUsers);
  };

  // =========================================
  // EDIT USER
  // =========================================

  const handleEdit = () => {
    if (!onEdit) return;

    onEdit(user);
  };

  // =========================================
  // TOGGLE USER ROLE
  // =========================================


  // Open Role Confirmation Modal
  const handleToggleRole = () => {
    if (!userId || isChangingRole || isDeleting) return;

    const currentUser = JSON.parse(
      sessionStorage.getItem("nexcart-auth-user") || "null"
    );

    const currentUserId = currentUser?._id ?? currentUser?.id;

    if (
      currentUserId &&
      String(currentUserId) === String(userId)
    ) {
      toast.error("You cannot change your own role.");
      return;
    }

    setShowRoleModal(true);
  };

  // Confirm Role Change
  const confirmRoleChange = async () => {
    if (!userId || isChangingRole) return;

    const newRole = isAdmin ? "customer" : "admin";

    setIsChangingRole(true);

    try {
      await changeUserRole({
        userId: userId,
        role: newRole,
      });

      toast.success(
        `${username}'s role changed to ${newRole} successfully.`
      );

      setShowRoleModal(false);

      try {
        await refreshUsers();
      } catch {
        toast.warning(
          "Role changed, but the list could not be refreshed."
        );
      }

      } catch (error) {
        console.error("Role change failed:", error);

        toast.error(
          "Unable to confirm the role change. Please refresh and try again later."
        );

          } finally {
            setIsChangingRole(false);
          }
        };



  
// =========================================
// DELETE USER
// =========================================

const handleDelete = () => {
  if (!userId) {
    toast.error("Unable to delete user: User ID is missing.");
    return;
  }

  if (isDeleting || isChangingRole) return;

  setShowDeleteModal(true);
};

const confirmDelete = async () => {
  if (!userId || isDeleting || isChangingRole) return;

  setIsDeleting(true);

  const loadingToast = toast.loading(
    `Deleting ${username}...`,
    {
      position: "top-right",
    }
  );

  try {
    await deleteUserApi(userId);

    setShowDeleteModal(false);

    toast.update(loadingToast, {
      render: `${username} has been deleted successfully!`,
      type: "success",
      isLoading: false,
      autoClose: 3500,
      closeButton: true,
    });

    try {
      await refreshUsers();
    } catch {
      toast.warning(
        "User deleted successfully, but the list could not be refreshed. Please refresh the page."
      );
    }

  } catch (error) {
    console.error("Delete user failed:", error);

    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      "Something went wrong while deleting this user.";

    toast.update(loadingToast, {
      render: `Failed to delete ${username}: ${message}`,
      type: "error",
      isLoading: false,
      autoClose: 5000,
      closeButton: true,
    });

  } finally {
    setIsDeleting(false);
  }
};





  // =========================================
  // ACTION BUTTONS
  // =========================================

  const actionButtons = [
    {
    name: "View Details",
    icon: "fa-solid fa-eye",
    onClick: () => setShowUserDetails(true),
    disabled: !userId,

    color: `
      bg-cyan-500/10
      text-cyan-500
      border-cyan-500/20
      hover:bg-cyan-500
      hover:text-white
      hover:border-cyan-500
      hover:shadow-cyan-500/25
    `,
  },
    {
      name: "Edit user",
      icon: "fa-solid fa-pen",
      onClick: handleEdit,

      color: `
        bg-blue-500/10
        text-blue-500
        border-blue-500/20
        hover:bg-blue-500
        hover:text-white
        hover:border-blue-500
        hover:shadow-blue-500/25
      `,
    },

    {
      name: isAdmin ? "Change to customer" : "Promote to admin",

      icon: isAdmin ? "fa-solid fa-user" : "fa-solid fa-shield-halved",

      onClick: handleToggleRole,
      disabled: isChangingRole || isDeleting,

      color: `
        bg-emerald-500/10
        text-emerald-500
        border-emerald-500/20
        hover:bg-emerald-500
        hover:text-white
        hover:border-emerald-500
        hover:shadow-emerald-500/25
      `,
    },

    {
      name: "Delete user",
      icon: isDeleting
        ? "fa-solid fa-spinner fa-spin"
        : "fa-regular fa-trash-can",
      onClick: handleDelete,
      disabled: isDeleting || isChangingRole,

      color: `
        bg-rose-500/10
        text-rose-500
        border-rose-500/20
        hover:bg-rose-500
        hover:text-white
        hover:border-rose-500
        hover:shadow-rose-500/25
      `,
    },
  ];

  // =========================================
  // COMPONENT UI
  // =========================================

  return (
    <div className="flex items-center justify-center gap-2">
      {actionButtons.map((action) => (
        <button
          key={action.name}
          type="button"
          onClick={action.onClick}
          disabled={action.disabled}
          title={action.name}
          aria-label={action.name}
          className={`
            group relative
            flex h-10 w-10 shrink-0
            items-center justify-center
            rounded-xl border
            text-sm
            transition-all duration-200 ease-out
            hover:-translate-y-1 hover:shadow-lg
            active:translate-y-0 active:scale-95
            focus:outline-none
            focus-visible:ring-2
            focus-visible:ring-(--nc-primary)
            focus-visible:ring-offset-2
            disabled:cursor-not-allowed
            disabled:opacity-50
            disabled:hover:translate-y-0
            ${action.color}
          `}
        >
          <i
            className={`
              ${action.icon}
              transition-transform duration-200
              group-hover:scale-110
            `}
          />
        </button>

      ))}

      {/* Change User Role Confirmation Modal */}

      {showRoleModal && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">

          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`role-title-${userId}`}
            className="relative w-full max-w-md rounded-3xl border border-(--nc-border-color) bg-(--nc-surface) p-8 text-(--nc-text-primary) shadow-2xl"
          >

            {/* Close Button */}

            <button
              type="button"
              disabled={isChangingRole}
              onClick={() => setShowRoleModal(false)}
              aria-label="Close"
              className="absolute right-5 top-5 text-xl text-(--nc-text-secondary) hover:text-(--nc-primary) disabled:opacity-50"
            >
              <i className="fa-solid fa-xmark" />
            </button>

            {/* Icon */}

            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-(--nc-primary)/10 text-(--nc-primary)">
              <i className="fa-solid fa-shield-halved text-4xl" />
            </div>

            {/* Title */}

            <h2
              id={`role-title-${userId}`}
              className="text-center text-2xl font-bold"
            >
              Change User Role?
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-(--nc-text-secondary)">
              Are you sure you want to change this user's permissions?
            </p>

            {/* User Information */}

            <div className="mt-5 rounded-xl border border-(--nc-border-color) bg-(--nc-hover-bg) p-4">

              <p className="text-center font-semibold">
                {username}
              </p>

              <p className="mt-1 break-all text-center text-xs text-(--nc-text-secondary)">
                {user.email}
              </p>

              <div className="mt-4 flex items-center justify-center gap-4">

                <span className="rounded-full bg-slate-500/10 px-4 py-2 text-xs font-semibold text-(--nc-text-secondary)">
                  {isAdmin ? "Admin" : "Customer"}
                </span>

                <i className="fa-solid fa-arrow-right text-(--nc-text-secondary)" />

                <span className="rounded-full bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-500">
                  {isAdmin ? "Customer" : "Admin"}
                </span>

              </div>
            </div>

            {/* Security Warning */}

            <p className="mt-4 text-center text-xs text-(--nc-text-secondary)">
              {isAdmin
                ? "This user will lose administrator access."
                : "This user will gain administrator access."}
            </p>

            {/* Action Buttons */}

            <div className="mt-7 grid grid-cols-2 gap-3">

              <button
                type="button"
                autoFocus
                disabled={isChangingRole}
                onClick={() => setShowRoleModal(false)}
                className="rounded-xl border border-[#BDD0DD] bg-(--nc-input-bg) px-4 py-3 text-sm font-semibold transition hover:bg-(--nc-hover-bg) disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isChangingRole}
                onClick={confirmRoleChange}
                className="flex items-center justify-center gap-2 rounded-xl bg-(--nc-primary) px-4 py-3 text-sm font-semibold text-(--nc-button-text) transition hover:bg-(--nc-primary-light) disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isChangingRole ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin" />
                    Updating...
                  </>
                ) : (
                  "Confirm"
                )}
              </button>

            </div>
          </div>
        </div>,
        document.body
      )}




{/* Delete User Confirmation Modal */}

{showDeleteModal && createPortal(
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
  >
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={`delete-title-${userId}`}
      aria-describedby={`delete-description-${userId}`}
      className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-(--nc-border-color) bg-(--nc-surface) p-6 text-(--nc-text-primary) shadow-2xl sm:p-8"
    >

      {/* Close Button */}

      <button
        type="button"
        disabled={isDeleting}
        onClick={() => setShowDeleteModal(false)}
        aria-label="Close"
        className="absolute right-5 top-5 text-xl text-(--nc-text-secondary) transition hover:text-rose-500 disabled:opacity-50"
      >
        <i className="fa-solid fa-xmark" />
      </button>

      {/* Delete Icon */}

      <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-rose-500/10 text-rose-500">
        <i className="fa-solid fa-trash-can text-4xl" />
      </div>

      {/* Title */}

      <h2
        id={`delete-title-${userId}`}
        className="text-center text-2xl font-bold"
      >
        Delete User?
      </h2>

      <p
        id={`delete-description-${userId}`}
        className="mt-3 text-center text-sm leading-6 text-(--nc-text-secondary)"
      >
        Are you sure you want to permanently delete this user?
      </p>

      {/* User Information */}

      <div className="mt-5 rounded-xl border border-(--nc-border-color) bg-(--nc-hover-bg) p-4">

        <p className="break-words text-center font-semibold">
          {username}
        </p>

        <p className="mt-1 break-all text-center text-xs text-(--nc-text-secondary)">
          {user.email || "No email provided"}
        </p>

      </div>

      {/* Warning */}

      <div className="mt-4 flex items-center justify-center gap-2 text-rose-500">

        <i className="fa-solid fa-triangle-exclamation text-xs" />

        <p className="text-xs font-medium">
          This action cannot be undone.
        </p>

      </div>

      {/* Action Buttons */}

      <div className="mt-7 grid grid-cols-2 gap-3">

        <button
          type="button"
          autoFocus
          disabled={isDeleting}
          onClick={() => setShowDeleteModal(false)}
          className="rounded-xl border border-(--nc-input-border) bg-(--nc-input-bg) px-4 py-3 text-sm font-semibold transition hover:bg-(--nc-hover-bg) disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={isDeleting}
          onClick={confirmDelete}
          className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isDeleting ? (
            <>
              <i className="fa-solid fa-spinner fa-spin" />
              Deleting...
            </>
          ) : (
            "Delete User"
          )}
        </button>

      </div>
    </div>
  </div>,
  document.body
)}


      {/* User Details Modal */}

      {showUserDetails && (
        <UserDetailsModal
          userId={userId}
          onClose={() => setShowUserDetails(false)}
        />
      )}

    </div>
  );
}

export default UserActions;