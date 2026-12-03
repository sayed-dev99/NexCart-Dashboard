
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";

import {
  X,
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShoppingBag,
  CalendarDays,
} from "lucide-react";

import { getUserById } from "../../api/users";
import { getAdminOrders } from "../../api/orders";
import OrderStatusBadge from "../orders/OrderStatusBadge";

function UserDetailsModal({ userId, onClose }) {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDetails() {
      setLoading(true);
      setError("");
      setOrdersError("");
      setUser(null);
      setOrders([]);

      try {
        // Load user details
        const response = await getUserById(userId);

        const data = response?.data ?? response;
        const userData = data?.user ?? data;

        if (!userData?._id && !userData?.id) {
          throw new Error("User details not found.");
        }

        if (!active) return;

        setUser(userData);

        // Load order history
        try {
          let allOrders = [];
          let page = 1;
          let totalPages = 1;

          do {
            if (!active) return;

            const ordersResponse = await getAdminOrders({
              page,
              limit: 50,
            });

            const result =
              ordersResponse?.data ?? ordersResponse;

            if (!Array.isArray(result?.orders)) {
              throw new Error("Invalid orders response.");
            }

            allOrders.push(...result.orders);

            totalPages = Math.max(
              1,
              Number(result.totalPages) || 1
            );

            page++;
          } while (page <= totalPages);

          const userOrders = allOrders.filter((order) => {
            const owner =
              order.user ??
              order.userId ??
              order.customer;

            const ownerId =
              typeof owner === "object" && owner !== null
                ? owner._id ?? owner.id
                : owner;

            return (
              ownerId != null &&
              String(ownerId) === String(userId)
            );
          });

          if (active) {
            setOrders(userOrders);
          }
        } catch (err) {
          if (active) {
            setOrdersError("Unable to load order history.");
          }
        }

      } catch (err) {
        if (active) {
          setError("Unable to load user details.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (userId) {
      loadDetails();
    }

    return () => {
      active = false;
    };
  }, [userId]);

  const addresses = Array.isArray(user?.addresses)
    ? user.addresses
    : [];

  const formatDate = (value) => {
    if (!value) return "Not available";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Not available"
      : date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });
  };

  const formatMoney = (value) => {
    if (value == null || !Number.isFinite(Number(value))) {
      return "—";
    }

    return `${Number(value).toLocaleString("en-EG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} EGP`;
  };

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-(--nc-surface) text-(--nc-text-primary) shadow-2xl"
      >

        {/* Header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-(--nc-border-color) bg-(--nc-surface) px-6 py-5">

          <h2
            id="user-details-title"
            className="text-xl font-bold"
          >
            User Details
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="text-(--nc-text-secondary) hover:text-(--nc-primary)"
          >
            <X size={24} />
          </button>

        </div>

        <div className="space-y-6 p-6">

          {/* Loading */}

          {loading && (
            <div className="flex flex-col items-center justify-center py-16">
              <i className="fa-solid fa-spinner fa-spin text-3xl text-(--nc-primary)" />

              <p className="mt-4 text-sm text-(--nc-text-secondary)">
                Loading user details...
              </p>
            </div>
          )}

          {/* Error */}

          {!loading && error && (
            <div
              role="alert"
              className="rounded-xl bg-red-500/10 p-4 text-center text-sm text-red-500"
            >
              {error}
            </div>
          )}

          {/* User Details */}

          {!loading && !error && user && (
            <>

              {/* User Profile */}

              <div className="flex flex-wrap items-center gap-4">

                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-(--nc-primary)/10 text-(--nc-primary)">

                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt="User avatar"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound size={36} />
                  )}

                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="break-words text-xl font-bold">
                    {user.username || user.name || "Unknown User"}
                  </h3>

                  <p className="mt-1 break-all text-sm text-(--nc-text-secondary)">
                    {user.email}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">

                    <span className="rounded-full bg-(--nc-primary)/10 px-3 py-1.5 text-xs font-bold capitalize text-(--nc-primary)">
                      {user.role || "Unknown role"}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        (user.verified ?? user.isVerified)
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-amber-500/10 text-amber-500"
                      }`}
                    >
                      {(user.verified ?? user.isVerified)
                        ? "Verified"
                        : "Not verified"}
                    </span>

                  </div>
                </div>
              </div>

              {/* Personal Information */}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                {[
                  {
                    label: "Email Address",
                    value: user.email,
                    icon: Mail,
                  },
                  {
                    label: "Phone Number",
                    value: user.phone,
                    icon: Phone,
                  },
                  {
                    label: "Member Since",
                    value: formatDate(user.createdAt),
                    icon: CalendarDays,
                  },
                  {
                    label: "User ID",
                    value: user._id ?? user.id,
                    icon: UserRound,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-(--nc-border-strong) bg-(--nc-input-bg) p-4"
                    >
                      <div className="flex items-center gap-2 text-xs text-(--nc-text-secondary)">
                        <Icon size={16} />
                        {item.label}
                      </div>

                      <p className="mt-2 break-all text-sm font-semibold">
                        {item.value || "Not provided"}
                      </p>
                    </div>
                  );
                })}

              </div>

              {/* Saved Addresses */}

              <section>

                <div className="mb-3 flex items-center gap-2">

                  <MapPin
                    size={21}
                    className="text-(--nc-primary)"
                  />

                  <h3 className="font-bold">
                    Saved Addresses
                  </h3>

                  <span className="ml-auto rounded-full bg-(--nc-hover-bg) px-3 py-1 text-xs">
                    {addresses.length}
                  </span>

                </div>

                {addresses.length > 0 ? (
                  <div className="space-y-3">

                    {addresses.map((address, index) => (
                      <div
                        key={address._id || index}
                        className="rounded-xl border border-(--nc-border-strong) bg-(--nc-input-bg) p-4"
                      >

                        <p className="font-semibold">
                          {address.label ||
                            address.fullName ||
                            `Address ${index + 1}`}
                        </p>

                        <p className="mt-2 text-sm text-(--nc-text-secondary)">
                          {[
                            address.address || address.street,
                            address.city,
                            address.state,
                            address.country,
                            address.postalCode,
                          ].filter(Boolean).join(", ") ||
                            "Address details not provided"}
                        </p>

                        {address.phone && (
                          <p className="mt-2 text-xs text-(--nc-text-secondary)">
                            {address.phone}
                          </p>
                        )}

                      </div>
                    ))}

                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-(--nc-border-strong) p-6 text-center">

                    <MapPin
                      size={30}
                      className="mx-auto mb-3 text-(--nc-text-muted)"
                    />

                    <p className="text-sm text-(--nc-text-secondary)">
                      {Array.isArray(user.addresses)
                        ? "No saved addresses."
                        : "Saved addresses are not available."}
                    </p>

                  </div>
                )}

              </section>

              {/* Order History */}

              <section>

                <div className="mb-3 flex items-center gap-2">

                  <ShoppingBag
                    size={21}
                    className="text-(--nc-primary)"
                  />

                  <h3 className="font-bold">
                    Order History
                  </h3>

                  {!ordersError && (
                    <span className="ml-auto rounded-full bg-(--nc-hover-bg) px-3 py-1 text-xs">
                      {orders.length}
                    </span>
                  )}

                </div>

                {ordersError ? (
                  <p role="alert" className="rounded-xl bg-red-500/10 p-4 text-sm text-red-500">
                    {ordersError}
                  </p>
                ) : orders.length > 0 ? (
                  <div className="space-y-3">

                    {orders.map((order, index) => {
                      const id = order._id ?? order.id;

                      return (
                        <div
                          key={id ?? index}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-(--nc-border-strong) bg-(--nc-input-bg) p-4"
                        >

                          <div>

                            <p className="text-sm font-bold">
                              Order #{order.orderNumber ||
                                String(id ?? "").slice(-8).toUpperCase()}
                            </p>

                            <p className="mt-1 text-xs text-(--nc-text-secondary)">
                              {formatDate(order.createdAt)}
                            </p>

                            <p className="mt-2 text-sm font-semibold">
                              {formatMoney(
                                order.totalPrice ??
                                order.totalAmount ??
                                order.total
                              )}
                            </p>

                          </div>

                          <div className="flex items-center gap-3">

                            <OrderStatusBadge
                              status={order.status}
                            />

                            {id && (
                              <Link
                                to={`/dashboard/orders/${id}`}
                                onClick={onClose}
                                title="View order"
                                aria-label="View order"
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-(--nc-primary)/10 text-(--nc-primary) hover:bg-(--nc-primary) hover:text-white"
                              >
                                <i className="fa-solid fa-arrow-right" />
                              </Link>
                            )}

                          </div>

                        </div>
                      );
                    })}

                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-(--nc-border-strong) p-6 text-center">

                    <ShoppingBag
                      size={30}
                      className="mx-auto mb-3 text-(--nc-text-muted)"
                    />

                    <p className="text-sm text-(--nc-text-secondary)">
                      No matching orders found.
                    </p>

                  </div>
                )}

              </section>

            </>
          )}

          {/* Close Button */}

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-(--nc-primary) py-3 font-semibold text-(--nc-button-text) transition hover:bg-(--nc-primary-light)"
          >
            Close Details
          </button>

        </div>
      </div>
    </div>,
    document.body
  );
}

export default UserDetailsModal;
