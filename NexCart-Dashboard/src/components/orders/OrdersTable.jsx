import { Link } from "react-router-dom";
import OrderStatusBadge from "./OrderStatusBadge";

function formatDate(value) {
  if (!value) return { date: "—", time: "" };

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { date: "—", time: "" };
  }

  return {
    date: new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date),
    time: date.toLocaleTimeString("en-EG", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

function formatMoney(value) {
  return `${(Number(value) || 0).toLocaleString("en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
}

function getOrderReference(id = "") {
  return String(id).slice(-8).toUpperCase();
}

function getPaymentMethod(method = "") {
  const methods = {
    cash: { label: "Cash", icon: "fa-money-bill-wave" },
    stripe: { label: "Stripe", icon: "fa-credit-card" },
    paypal: { label: "PayPal", icon: "fa-brands fa-paypal" },
    paymob: { label: "Paymob", icon: "fa-wallet" },
  };

  return (
    methods[String(method).toLowerCase()] || {
      label: method || "Not specified",
      icon: "fa-credit-card",
    }
  );
}

function PaymentInfo({ order }) {
  const method = getPaymentMethod(order.paymentMethod);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-2">
        <OrderStatusBadge status={order.paymentStatus} type="payment" />
      </div>

      <span className="inline-flex items-center gap-1.5 rounded-lg border border-(--nc-border-color) bg-(--nc-page-bg) px-2.5 py-1.5 text-[10px] font-bold text-(--nc-text-secondary)">
        <i className={`${method.icon} text-(--nc-primary)`} />
        {method.label}
      </span>
    </div>
  );
}

function CustomerInfo({ order }) {
  const customer = order.shippingAddress?.fullName || "Customer";
  const city = order.shippingAddress?.city || "Location unavailable";

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-(--nc-primary)/20 bg-(--nc-primary)/10 text-sm font-extrabold text-(--nc-primary)">
        {customer.charAt(0).toUpperCase()}
      </div>

      <div className="min-w-0">
        <p className="max-w-40 truncate text-sm font-bold text-(--nc-text-primary)">
          {customer}
        </p>

        <p className="mt-1 flex items-center gap-1 truncate text-xs text-(--nc-text-secondary)">
          <i className="fa-solid fa-location-dot text-[10px] text-(--nc-primary)" />
          {city}
        </p>
      </div>
    </div>
  );
}

function OrderDate({ value }) {
  const { date, time } = formatDate(value);

  return (
    <div>
      <p className="text-sm font-bold text-(--nc-text-primary)">{date}</p>
      {time && (
        <p className="mt-1 text-[11px] text-(--nc-text-secondary)">
          <i className="fa-regular fa-clock mr-1" />
          {time}
        </p>
      )}
    </div>
  );
}

function OrderTotal({ order }) {
  const items = Array.isArray(order.items) ? order.items : [];
  const firstItem = items[0];
  const additionalItems = Math.max(0, items.length - 1);

  return (
    <div>
      <p className="text-sm font-extrabold tabular-nums text-(--nc-text-primary)">
        {formatMoney(order.totalPrice)}
      </p>

      {firstItem && (
        <p className="mt-1 max-w-40 truncate text-[11px] text-(--nc-text-secondary)">
          {firstItem.name || "Product"}
          {additionalItems > 0 ? ` + ${additionalItems} more` : ""}
        </p>
      )}
    </div>
  );
}

function OrderLink({ id, reference, mobile = false }) {
  return (
    <Link
      to={`/dashboard/orders/${id}`}
      aria-label={`View order ${reference}`}
      title="View order details"
      className={
        mobile
          ? "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-(--nc-primary) px-4 text-xs font-bold text-white shadow-sm shadow-(--nc-primary)/20 transition hover:brightness-110"
          : "inline-flex h-10 w-10 items-center justify-center rounded-xl border border-(--nc-border-color) bg-(--nc-page-bg) text-(--nc-text-secondary) transition-all duration-200 hover:border-(--nc-primary) hover:bg-(--nc-primary) hover:text-white hover:shadow-lg hover:shadow-(--nc-primary)/20"
      }
    >
      {mobile ? (
        <>
          View details
          <i className="fa-solid fa-arrow-right text-[10px]" />
        </>
      ) : (
        <i className="fa-solid fa-arrow-up-right-from-square text-xs" />
      )}
    </Link>
  );
}

function EmptyOrders() {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-(--nc-border-color) bg-(--nc-surface) px-5 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-(--nc-primary)/10 text-(--nc-primary)">
        <i className="fa-solid fa-receipt text-2xl" />
      </div>

      <h3 className="mt-5 text-lg font-bold text-(--nc-text-primary)">
        No orders found
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-(--nc-text-secondary)">
        There are no orders matching your current filters. Try changing your
        search criteria.
      </p>
    </div>
  );
}





function SortButton({ field, children, onSort, sortBy, sortDir }) {
  return (
    <button
      type="button"
      onClick={() => onSort?.(field)}
      className="inline-flex items-center gap-2 whitespace-nowrap transition hover:text-(--nc-primary)"
    >
      {children}
      <i
        className={`fa-solid ${
          sortBy === field
            ? sortDir === "asc"
              ? "fa-arrow-up"
              : "fa-arrow-down"
            : "fa-sort"
        } text-[10px]`}
      />
    </button>
  );
}

function OrdersTable({ orders = [], onSort, sortBy, sortDir }) {
  const safeOrders = Array.isArray(orders) ? orders : [];






  if (!safeOrders.length) {
    return <EmptyOrders />;
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) shadow-sm transition-shadow duration-300 hover:shadow-md">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--nc-border-color) px-5 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--nc-primary)/10 text-(--nc-primary)">
            <i className="fa-solid fa-receipt text-lg" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-extrabold text-(--nc-text-primary)">
                All Orders
              </h3>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-(--nc-primary)/10 px-2.5 py-1 text-[9px] font-extrabold tracking-wide text-(--nc-primary)">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-(--nc-primary)" />
                LIVE DATA
              </span>
            </div>

            <p className="mt-1 text-xs text-(--nc-text-secondary)">
              Monitor purchases, payments, and order fulfillment.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-(--nc-border-color) bg-(--nc-page-bg) px-3.5 py-2.5">
          <i className="fa-solid fa-layer-group text-(--nc-primary)" />
          <span className="text-sm font-extrabold tabular-nums text-(--nc-text-primary)">
            {safeOrders.length}
          </span>
          <span className="text-xs text-(--nc-text-secondary)">orders</span>
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[1050px] border-collapse text-left">
          <thead>
            <tr className="border-b border-(--nc-border-color) bg-(--nc-hover-bg)/70">
              <th className="px-6 py-4 text-[10px] font-extrabold uppercase tracking-[0.12em] text-(--nc-text-secondary)">
                Order
              </th>

              <th className="px-6 py-4 text-[10px] font-extrabold uppercase tracking-[0.12em] text-(--nc-text-secondary)">
                Customer
              </th>

              <th className="px-6 py-4 text-[10px] font-extrabold uppercase tracking-[0.12em] text-(--nc-text-secondary)">
                <SortButton
                  field="createdAt"
                  onSort={onSort}
                  sortBy={sortBy}
                  sortDir={sortDir}
                >
                  Order Date
                </SortButton>
              </th>

              <th className="px-6 py-4 text-[10px] font-extrabold uppercase tracking-[0.12em] text-(--nc-text-secondary)">
                Fulfillment
              </th>

              <th className="px-6 py-4 text-[10px] font-extrabold uppercase tracking-[0.12em] text-(--nc-text-secondary)">
                Payment
              </th>

              <th className="px-6 py-4 text-[10px] font-extrabold uppercase tracking-[0.12em] text-(--nc-text-secondary)">
                <SortButton
                  field="totalPrice"
                  onSort={onSort}
                  sortBy={sortBy}
                  sortDir={sortDir}
                >
                  Order Total
                </SortButton>
              </th>

              <th className="px-6 py-4 text-right text-[10px] font-extrabold uppercase tracking-[0.12em] text-(--nc-text-secondary)">
                Details
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-(--nc-border-color)">
            {safeOrders.map((order) => {
              const id = order._id ?? order.id;
              const reference = getOrderReference(id);
              const items = Array.isArray(order.items) ? order.items : [];
              const itemCount = items.reduce(
                (sum, item) => sum + (Number(item.quantity) || 0),
                0,
              );

              return (
                <tr
                  key={id}
                  className="group transition-colors duration-200 hover:bg-(--nc-hover-bg)/70"
                >
                  <td className="px-6 py-5">
                    <Link
                      to={`/dashboard/orders/${id}`}
                      className="inline-flex flex-col gap-1"
                    >
                      <span className="text-sm font-extrabold tracking-wide text-(--nc-primary) transition group-hover:underline">
                        #{reference}
                      </span>

                      <span className="text-[11px] text-(--nc-text-secondary)">
                        {itemCount} {itemCount === 1 ? "item" : "items"}
                      </span>
                    </Link>
                  </td>

                  <td className="px-6 py-5">
                    <CustomerInfo order={order} />
                  </td>

                  <td className="px-6 py-5">
                    <OrderDate value={order.createdAt} />
                  </td>

                  <td className="px-6 py-5">
                    <OrderStatusBadge status={order.status} />
                  </td>

                  <td className="px-6 py-5">
                    <PaymentInfo order={order} />
                  </td>

                  <td className="px-6 py-5">
                    <OrderTotal order={order} />
                  </td>

                  <td className="px-6 py-5 text-right">
                    <OrderLink id={id} reference={reference} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Responsive mobile and tablet cards */}
      <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 lg:hidden">
        {safeOrders.map((order) => {
          const id = order._id ?? order.id;
          const reference = getOrderReference(id);
          const items = Array.isArray(order.items) ? order.items : [];
          const itemCount = items.reduce(
            (sum, item) => sum + (Number(item.quantity) || 0),
            0,
          );

          return (
            <article
              key={id}
              className="min-w-0 rounded-xl border border-(--nc-border-color) bg-(--nc-page-bg) p-4 transition-all duration-200 hover:border-(--nc-primary)/40 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-(--nc-text-secondary)">
                    Order reference
                  </p>

                  <Link
                    to={`/dashboard/orders/${id}`}
                    className="mt-1 inline-block text-sm font-extrabold text-(--nc-primary) hover:underline"
                  >
                    #{reference}
                  </Link>

                  <p className="mt-1 text-[11px] text-(--nc-text-secondary)">
                    {itemCount} {itemCount === 1 ? "item" : "items"}
                  </p>
                </div>

                <OrderStatusBadge status={order.status} />
              </div>

              <div className="my-4 border-t border-(--nc-border-color)" />

              <div className="space-y-3">
                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-(--nc-text-secondary)">
                    Customer
                  </p>
                  <CustomerInfo order={order} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-(--nc-text-secondary)">
                    <i className="fa-regular fa-calendar mr-1.5 text-(--nc-primary)" />
                    {formatDate(order.createdAt).date}
                  </span>

                  <OrderTotal order={order} />
                </div>

                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-(--nc-text-secondary)">
                    Payment status & method
                  </p>
                  <PaymentInfo order={order} />
                </div>
              </div>

              <div className="mt-4 border-t border-(--nc-border-color) pt-3">
                <OrderLink id={id} reference={reference} mobile />
              </div>
            </article>
          );
        })}
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-(--nc-border-color) bg-(--nc-page-bg)/50 px-5 py-3 sm:px-6">
        <p className="text-xs text-(--nc-text-secondary)">
          Showing{" "}
          <strong className="text-(--nc-text-primary)">
            {safeOrders.length}
          </strong>{" "}
          orders on this page
        </p>

        <p className="text-xs text-(--nc-text-secondary)">
          <i className="fa-solid fa-shield-halved mr-1.5 text-(--nc-primary)" />
          Secure order management
        </p>
      </div>
    </section>
  );
}

export default OrdersTable;
