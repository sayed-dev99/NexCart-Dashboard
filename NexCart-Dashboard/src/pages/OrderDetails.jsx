import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { getAdminOrderById, updateAdminOrderStatus } from "../api/orders";
import { RefreshCw, X, ArrowRight } from "lucide-react";
import { toast } from "react-toastify";

import OrderStatusBadge from "../components/orders/OrderStatusBadge";
import OrderDetailsSkeleton from "../components/common/skeletons/OrderDetailsSkeleton";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

function formatMoney(value) {
  return `${(Number(value) || 0).toLocaleString("en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-EG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-(--nc-border-color) py-3 last:border-0">
      <span className="text-xs text-(--nc-text-secondary)">{label}</span>
      <span className="max-w-[65%] break-words text-right text-sm font-semibold text-(--nc-text-primary)">
        {value || "—"}
      </span>
    </div>
  );
}

function SectionCard({ title, icon, children, action }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--nc-border-color) px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--nc-primary)/10 text-(--nc-primary)">
            <i className={icon} />
          </div>
          <h2 className="font-bold text-(--nc-text-primary)">{title}</h2>
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function OrderDetails() {
  const params = useParams();
  const orderId = params.orderId || params.id;
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
const [showStatusModal, setShowStatusModal] = useState(false);

  const fetchOrder = useCallback(async () => {
    if (!orderId) {
      setError("Order ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getAdminOrderById(orderId);
      const data = response?.data ?? response;
      const orderData = data?.order ?? data;

      if (!orderData || !orderData._id) {
        throw new Error("The requested order could not be found.");
      }

      setOrder(orderData);
      setNewStatus(orderData.status || "pending");
      setAdminNote(orderData.adminNote || "");
    } catch (err) {
      console.error("Fetch order details error:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load order details.",
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

    useEffect(() => {
      const timeoutId = setTimeout(() => {
        fetchOrder();
      }, 0);

      return () => clearTimeout(timeoutId);
    }, [fetchOrder]);





  // Open order status confirmation
  const handleStatusUpdate = (event) => {
    event.preventDefault();

    if (!order || saving) return;

    setShowStatusModal(true);
  };


  // Confirm order status update
  const confirmStatusUpdate = async () => {
    if (!order || saving) return;

    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      const response = await updateAdminOrderStatus(order._id, {
        status: newStatus,
        adminNote: adminNote.trim(),
      });

      const data = response?.data ?? response;
      const updatedOrder = data?.order ?? data;

      if (updatedOrder && updatedOrder._id) {
        setOrder(updatedOrder);
        setNewStatus(updatedOrder.status || newStatus);
        setAdminNote(updatedOrder.adminNote ?? adminNote);
      } else {
        await fetchOrder();
      }

      setSuccessMessage("Order updated successfully.");
      toast.success("Order updated successfully.");

      setShowStatusModal(false);

    } catch (err) {
      console.error("Update order status error:", err);

      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Unable to update this order.";

      setError(message);
      toast.error(message);

    } finally {
      setSaving(false);
    }
  };





  if (loading) return <OrderDetailsSkeleton />;

  if (error && !order) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
          <i className="fa-solid fa-triangle-exclamation text-2xl" />
        </div>
        <h2 className="mt-5 text-xl font-bold text-(--nc-text-primary)">
          Unable to load order
        </h2>
        <p className="mt-2 max-w-md text-sm text-(--nc-text-secondary)">
          {error}
        </p>
        <div className="mt-6 flex gap-3">
          <button onClick={fetchOrder} className="nc-button-primary">
            <i className="fa-solid fa-rotate-right" />
            Try again
          </button>
          <button
            onClick={() => navigate("/dashboard/orders")}
            className="rounded-xl border border-(--nc-border-color) px-4 py-2 text-sm font-semibold text-(--nc-text-primary)"
          >
            Back to orders
          </button>
        </div>
      </div>
    );
  }

  if (!order) return null;

  const items = Array.isArray(order.items) ? order.items : [];
  const address = order.shippingAddress || {};
  const customerName = address.fullName || "Customer";
  const totalQuantity = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0,
  );

  const isTerminal = ["cancelled", "returned"].includes(
    String(order.status).toLowerCase(),
  );

  const timeline = [
    { label: "Order placed", date: order.createdAt },
    {
      label: "Payment received",
      date: order.paidAt,
      hidden: order.paymentStatus !== "paid" || !order.paidAt,
    },
    {
      label: "Delivered",
      date: order.deliveredAt,
      hidden: !order.deliveredAt,
    },
    {
      label: "Cancelled",
      date: order.cancelledAt,
      hidden: !order.cancelledAt,
    },
  ].filter((step) => !step.hidden);

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <Link
            to="/dashboard/orders"
            className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-(--nc-text-secondary) transition hover:text-(--nc-primary)"
          >
            <i className="fa-solid fa-arrow-left" />
            Back to orders
          </Link>

          <p className="text-xs font-bold uppercase tracking-[0.18em] text-(--nc-text-secondary)">
            Admin / Orders / Details
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-(--nc-text-primary) sm:text-3xl">
              Order #{String(order._id).slice(-8).toUpperCase()}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>

          <p className="mt-2 text-sm text-(--nc-text-secondary)">
            Placed {formatDate(order.createdAt)}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrder}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-(--nc-border-color) bg-(--nc-surface) px-4 text-sm font-semibold text-(--nc-text-primary) transition hover:border-(--nc-primary) hover:text-(--nc-primary)"
        >
          <i className="fa-solid fa-rotate-right" />
          Refresh order
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-500">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-600">
          <i className="fa-solid fa-circle-check mr-2" />
          {successMessage}
        </div>
      )}

      {/* Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Order Total",
            value: formatMoney(order.totalPrice),
            icon: "fa-solid fa-wallet",
            color: "text-(--nc-primary)",
          },
          {
            label: "Items",
            value: totalQuantity,
            icon: "fa-solid fa-box",
            color: "text-sky-500",
          },
          {
            label: "Payment",
            value: order.paymentStatus || "Unknown",
            icon: "fa-solid fa-credit-card",
            color: "text-emerald-500",
            capitalize: true,
          },
          {
            label: "Method",
            value: order.paymentMethod || "—",
            icon: "fa-solid fa-money-bill-wave",
            color: "text-amber-500",
            capitalize: true,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-(--nc-text-secondary)">
                {stat.label}
              </p>
              <i className={`${stat.icon} ${stat.color}`} />
            </div>
            <p
              className={`mt-4 text-xl font-extrabold text-(--nc-text-primary) ${
                stat.capitalize ? "capitalize" : ""
              }`}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* Items */}
          <SectionCard
            title="Ordered Products"
            icon="fa-solid fa-box-open"
            action={
              <span className="text-xs text-(--nc-text-secondary)">
                {items.length} product types
              </span>
            }
          >
            {items.length ? (
              <div className="divide-y divide-(--nc-border-color)">
                {items.map((item, index) => (
                  <div
                    key={item._id || item.product || index}
                    className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-(--nc-border-color) bg-(--nc-hover-bg)">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name || "Product"}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-(--nc-text-secondary)">
                          <i className="fa-regular fa-image text-xl" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-(--nc-text-primary)">
                        {item.name || "Unnamed product"}
                      </p>
                      <p className="mt-1 text-xs text-(--nc-text-secondary)">
                        {formatMoney(item.price)} each
                      </p>
                    </div>

                    <div className="text-center">
                      <p className="text-xs text-(--nc-text-secondary)">
                        Quantity
                      </p>
                      <p className="mt-1 text-sm font-bold text-(--nc-text-primary)">
                        × {item.quantity || 0}
                      </p>
                    </div>

                    <div className="min-w-24 text-right">
                      <p className="text-xs text-(--nc-text-secondary)">
                        Subtotal
                      </p>
                      <p className="mt-1 text-sm font-extrabold text-(--nc-text-primary)">
                        {formatMoney(
                          Number(item.price) * Number(item.quantity),
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-(--nc-text-secondary)">
                No products were included in this order.
              </p>
            )}
          </SectionCard>

          {/* Timeline */}
          <SectionCard
            title="Order Activity"
            icon="fa-solid fa-clock-rotate-left"
          >
            <div className="space-y-5">
              {timeline.map((step, index) => (
                <div key={step.label} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-(--nc-primary)/10 text-(--nc-primary)">
                      <i className="fa-solid fa-check text-xs" />
                    </div>
                    {index !== timeline.length - 1 && (
                      <div className="mt-2 min-h-6 w-px flex-1 bg-(--nc-border-color)" />
                    )}
                  </div>
                  <div className="pb-3">
                    <p className="text-sm font-bold text-(--nc-text-primary)">
                      {step.label}
                    </p>
                    <p className="mt-1 text-xs text-(--nc-text-secondary)">
                      {formatDate(step.date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {isTerminal && (
              <p className="mt-2 rounded-xl bg-(--nc-hover-bg) p-3 text-xs text-(--nc-text-secondary)">
                This order has a terminal status: {order.status}.
              </p>
            )}
          </SectionCard>

          {/* Notes */}
          <SectionCard title="Order Notes" icon="fa-regular fa-note-sticky">
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-bold text-(--nc-text-secondary)">
                  CUSTOMER NOTE
                </p>
                <p className="rounded-xl bg-(--nc-page-bg) p-4 text-sm leading-6 text-(--nc-text-primary)">
                  {order.customerNote || "No note provided by the customer."}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold text-(--nc-text-secondary)">
                  ADMIN NOTE
                </p>
                <p className="rounded-xl bg-(--nc-page-bg) p-4 text-sm leading-6 text-(--nc-text-primary)">
                  {order.adminNote || "No admin note added yet."}
                </p>
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Update status */}
          <SectionCard title="Manage Order" icon="fa-solid fa-sliders">
            <form onSubmit={handleStatusUpdate} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-bold text-(--nc-text-secondary)">
                  ORDER STATUS
                </label>
                <select
                  value={newStatus}
                  onChange={(event) => setNewStatus(event.target.value)}
                  className="nc-input"
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-(--nc-text-secondary)">
                  ADMIN NOTE
                </label>
                <textarea
                  value={adminNote}
                  onChange={(event) => setAdminNote(event.target.value)}
                  rows={4}
                  maxLength={1000}
                  placeholder="Add an internal note about this order..."
                  className="nc-input resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={
                  saving ||
                  (newStatus === order.status &&
                    adminNote === (order.adminNote || ""))
                }
                className="nc-button-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <i className="fa-solid fa-circle-notch animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-floppy-disk" />
                    Save changes
                  </>
                )}
              </button>
            </form>
          </SectionCard>

          {/* Customer and shipping */}
          <SectionCard title="Shipping Details" icon="fa-solid fa-truck-fast">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--nc-primary)/10 font-bold text-(--nc-primary)">
                {customerName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-(--nc-text-primary)">
                  {customerName}
                </p>
                <p className="text-xs text-(--nc-text-secondary)">Customer</p>
              </div>
            </div>

            <InfoRow label="Phone" value={address.phone} />
            <InfoRow label="Country" value={address.country} />
            <InfoRow label="City" value={address.city} />
            <InfoRow label="Address" value={address.address} />
            <InfoRow label="Postal code" value={address.postalCode} />
          </SectionCard>

          {/* Payment and totals */}
          <SectionCard title="Payment Summary" icon="fa-solid fa-receipt">
            <div className="mb-4">
              <p className="mb-2 text-xs font-bold text-(--nc-text-secondary)">
                PAYMENT STATUS
              </p>
              <OrderStatusBadge status={order.paymentStatus} type="payment" />
            </div>

            <InfoRow label="Method" value={order.paymentMethod} />
            <InfoRow label="Transaction ID" value={order.transactionId} />
            <InfoRow label="Paid at" value={formatDate(order.paidAt)} />

            <div className="mt-4 border-t border-(--nc-border-color) pt-3">
              <InfoRow label="Subtotal" value={formatMoney(order.subtotal)} />
              <InfoRow
                label="Shipping"
                value={formatMoney(order.shippingFee)}
              />
              <InfoRow label="Tax" value={formatMoney(order.tax)} />
              <InfoRow
                label="Discount"
                value={`− ${formatMoney(order.discount)}`}
              />

              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-(--nc-primary)/10 p-4">
                <span className="text-sm font-bold text-(--nc-text-primary)">
                  Total
                </span>
                <span className="text-lg font-extrabold text-(--nc-primary)">
                  {formatMoney(order.totalPrice)}
                </span>
              </div>
            </div>
          </SectionCard>



        </aside>
      </div>

      {/* Order Status Confirmation Modal */}

      {showStatusModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">

          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="update-status-title"
            className="relative w-full max-w-md rounded-3xl border border-(--nc-border-color) bg-(--nc-surface) p-8 text-(--nc-text-primary) shadow-2xl"
          >

            {/* Close Button */}

            <button
              type="button"
              onClick={() => setShowStatusModal(false)}
              disabled={saving}
              aria-label="Close"
              className="absolute right-5 top-5 text-(--nc-text-secondary) hover:text-(--nc-primary) disabled:opacity-50"
            >
              <X size={24} />
            </button>

            {/* Icon */}

            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-(--nc-primary)/10 text-(--nc-primary)">
              <RefreshCw size={36} />
            </div>

            {/* Title */}

            <h2
              id="update-status-title"
              className="text-center text-2xl font-bold"
            >
              Update Order?
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-(--nc-text-secondary)">
              Are you sure you want to save these changes?
            </p>

            {/* Status Change */}

            <div className="mt-5 rounded-xl border border-(--nc-border-color) bg-(--nc-hover-bg) p-4">

              <p className="mb-3 text-center text-xs font-semibold text-(--nc-text-secondary)">
                ORDER STATUS
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">

                <OrderStatusBadge status={order.status} />

                <ArrowRight
                  size={20}
                  className="text-(--nc-text-secondary)"
                />

                <OrderStatusBadge status={newStatus} />

              </div>
            </div>

            {/* Admin Note */}

            {adminNote.trim() && (
              <div className="mt-4 rounded-xl border border-(--nc-border-color) p-3">

                <p className="mb-2 text-xs font-semibold text-(--nc-text-secondary)">
                  ADMIN NOTE
                </p>

                <p className="break-words text-sm">
                  {adminNote}
                </p>

              </div>
            )}

            {/* Error Message */}

            {error && (
              <p role="alert" className="mt-4 text-center text-sm text-(--nc-error)">
                {error}
              </p>
            )}

            {/* Action Buttons */}

            <div className="mt-7 grid grid-cols-2 gap-3">

              <button
                type="button"
                autoFocus
                disabled={saving}
                onClick={() => setShowStatusModal(false)}
                className="rounded-xl border border-[#BDD0DD] bg-(--nc-input-bg) px-4 py-3 text-sm font-semibold transition hover:bg-(--nc-hover-bg) disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={confirmStatusUpdate}
                className="flex items-center justify-center gap-2 rounded-xl bg-(--nc-primary) px-4 py-3 text-sm font-semibold text-(--nc-button-text) transition hover:bg-(--nc-primary-light) disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <i className="fa-solid fa-circle-notch animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Confirm Update"
                )}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default OrderDetails;
