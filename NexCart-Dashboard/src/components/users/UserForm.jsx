import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { createUser, updateUser as updateUserApi } from "../../api/users";
import { useTheme } from "../../context/ThemeContext";

const emptyForm = {
  username: "",
  email: "",
  password: "",
  phone: "",
  role: "customer",
};

function UserForm({ user, onSaved, onCancel }) {
  const { isDark } = useTheme();

  const [formData, setFormData] = useState(emptyForm);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = Boolean(user);

  useEffect(() => {
    if (user) {
    setFormData({
      username: user.username || user.name || "",
      email: user.email || "",
      password: "",
      phone: user.phone || "",
      role: user.role || "customer",
    });
    } else {
      setFormData({ ...emptyForm });
    }

    setError("");
    setShowPassword(false);
    setIsSubmitting(false);
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");

    const username = formData.username.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const password = formData.password;

    if (!username || !email) {
      setError("Username and email are required.");
      return;
    }

    if (!isEditing && !password.trim()) {
      setError("Please enter a password for the new user.");
      return;
    }

    const userId = user?._id ?? user?.id;

    if (isEditing && !userId) {
      setError("Cannot update this user: user ID is missing.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditing) {
        await updateUserApi(userId, {
          username,
          phone,
        });

        toast.success("User information updated successfully!");
      } else {
      const response = await createUser({
        username,
        email,
        password,
        phone,
        role: formData.role,
      });

      const createdUser =
        response?.user ??
        response?.data?.user ??
        response?.data ??
        response;

      if (formData.role === "admin") {
        if (createdUser?.role === "admin") {
          toast.success("New administrator created successfully!");
        } else {
          toast.warning(
            "User created, but administrator access could not be confirmed."
          );
        }
      } else {
        toast.success("New user created successfully!");
      }
      }

      // Refresh the parent list after the API operation succeeds.
      await onSaved?.();
    } catch (err) {
      console.error("User form submission failed:", err);

      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Something went wrong. Please try again.";

      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-200 focus:border-(--nc-primary) focus:ring-2 focus:ring-(--nc-primary)/10 ${
    isDark
      ? "border-(--nc-dark-border) bg-(--nc-dark-page) text-white placeholder:text-slate-500"
      : "border-(--nc-border) bg-white text-(--nc-text) placeholder:text-slate-400"
  }`;

  const labelClass = `mb-2 block text-sm font-semibold ${
    isDark ? "text-slate-200" : "text-(--nc-text)"
  }`;

  const disabledInputClass = `w-full cursor-not-allowed rounded-xl border px-4 py-3 text-sm opacity-60 ${
    isDark
      ? "border-(--nc-dark-border) bg-(--nc-dark-page) text-slate-400"
      : "border-(--nc-border) bg-slate-100 text-slate-500"
  }`;

  return (
    <form
      onSubmit={handleSubmit}
      className={`overflow-hidden rounded-2xl border shadow-sm ${
        isDark
          ? "border-(--nc-dark-border) bg-(--nc-dark-card)"
          : "border-(--nc-border) bg-white"
      }`}
    >
      {/* Form heading */}
      <div
        className={`flex items-center justify-between gap-3 border-b px-5 py-4 sm:px-6 ${
          isDark
            ? "border-(--nc-dark-border)"
            : "border-(--nc-border)"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--nc-primary)/10 text-(--nc-primary)">
            <i
              className={`fa-solid ${
                isEditing ? "fa-user-pen" : "fa-user-plus"
              }`}
            />
          </div>

          <div>
            <h3
              className={`font-bold ${
                isDark ? "text-white" : "text-(--nc-text)"
              }`}
            >
              {isEditing ? "Edit User" : "Create New User"}
            </h3>

            <p
              className={`text-xs ${
                isDark
                  ? "text-(--nc-dark-muted)"
                  : "text-(--nc-text-muted)"
              }`}
            >
              {isEditing
                ? "Update this user's account information."
                : "Fill in the details to add a new account."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          aria-label="Close form"
          className={`flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-rose-500/10 hover:text-rose-500 disabled:opacity-40 ${
            isDark ? "text-slate-400" : "text-slate-500"
          }`}
        >
          <i className="fa-solid fa-xmark" />
        </button>
      </div>

      {/* Form fields */}
      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <label className={labelClass}>Username *</label>
          <input
            required
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Enter full name"
            disabled={isSubmitting}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Email Address *</label>
          <input
            required
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="example@nexcart.com"
            disabled={isEditing || isSubmitting}
            className={isEditing ? disabledInputClass : inputClass}
          />

          {isEditing && (
            <p
              className={`mt-1.5 text-xs ${
                isDark
                  ? "text-(--nc-dark-muted)"
                  : "text-(--nc-text-muted)"
              }`}
            >
              Email editing is not included in the documented update API.
            </p>
          )}
        </div>

        {!isEditing && (
          <div>
            <label className={labelClass}>Password *</label>

            <div className="relative">
              <input
                required
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
                disabled={isSubmitting}
                className={`${inputClass} pr-12`}
              />

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className={`absolute right-4 top-1/2 -translate-y-1/2 ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                <i
                  className={`fa-solid ${
                    showPassword ? "fa-eye-slash" : "fa-eye"
                  }`}
                />
              </button>
            </div>
          </div>
        )}

        <div>
          <label className={labelClass}>Phone Number</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+20 100 000 0000"
            disabled={isSubmitting}
            className={inputClass}
          />
        </div>



        {/* User Role */}
        {!isEditing && (
          <div className="sm:col-span-2">

            <label
              htmlFor="user-role"
              className={labelClass}
            >
              User Role *
            </label>

            <select
              id="user-role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              disabled={isSubmitting}
              className={`${inputClass} cursor-pointer`}
              required
            >
              <option value="customer">
                Customer
              </option>

              <option value="admin">
                Administrator
              </option>
            </select>

            {formData.role === "admin" && (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-(--nc-primary)/20 bg-(--nc-primary)/10 p-4">

                <i className="fa-solid fa-shield-halved text-xl text-(--nc-primary)" />

                <div>
                  <p className="text-sm font-semibold text-(--nc-text-primary)">
                    Administrator Access
                  </p>

                  <p className="mt-1 text-xs text-(--nc-text-secondary)">
                    This user will have access to the
                    admin dashboard and store management.
                  </p>
                </div>

              </div>
            )}

          </div>
        )}




      </div>

      {/* API information */}
      <div className="mx-5 mb-4 rounded-xl border border-(--nc-primary)/20 bg-(--nc-primary)/5 px-4 py-3 text-xs text-(--nc-text-secondary) sm:mx-6">
        <i className="fa-solid fa-circle-info mr-2 text-(--nc-primary)" />
        {isEditing
          ? "Only username and phone are submitted when updating a user."
          : "User information will be submitted directly to your store API."}
      </div>

      {/* Error message */}
      {error && (
        <div className="mx-5 mb-4 flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-500 sm:mx-6">
          <i className="fa-solid fa-circle-exclamation" />
          {error}
        </div>
      )}

      {/* Form actions */}
      <div
        className={`flex flex-col-reverse justify-end gap-3 border-t px-5 py-4 sm:flex-row sm:px-6 ${
          isDark
            ? "border-(--nc-dark-border)"
            : "border-(--nc-border)"
        }`}
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className={`rounded-xl border px-5 py-2.5 text-sm font-semibold transition hover:bg-slate-500/10 disabled:cursor-not-allowed disabled:opacity-50 ${
            isDark
              ? "border-(--nc-dark-border) text-slate-300"
              : "border-(--nc-border) text-slate-600"
          }`}
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-(--nc-primary) px-6 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-(--nc-primary-hover) hover:shadow-lg hover:shadow-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <i className="fa-solid fa-spinner fa-spin mr-2" />
              Saving...
            </>
          ) : (
            <>
              <i
                className={`fa-solid ${
                  isEditing ? "fa-floppy-disk" : "fa-user-plus"
                } mr-2`}
              />
            {isEditing
              ? "Save Changes"
              : formData.role === "admin"
                ? "Create Admin"
                : "Create User"}            </>
              )}
        </button>
      </div>
    </form>
  );
}

export default UserForm;
