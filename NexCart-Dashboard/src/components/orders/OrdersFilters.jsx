const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

function FilterField({ label, icon, children }) {
  return (
    <div className="min-w-0 space-y-2">
      <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-(--nc-text-secondary)">
        <i className={`${icon} text-(--nc-primary)`} />
        {label}
      </label>
      {children}
    </div>
  );
}

function OrdersFilters({
  search = "",
  onSearchChange,
  status = "",
  onStatusChange,
  paymentStatus = "",
  onPaymentStatusChange,
  from = "",
  onFromChange,
  to = "",
  onToChange,
  onReset,
}) {
  const activeFilters = [search, status, paymentStatus, from, to].filter(
    Boolean,
  ).length;

  const inputClass =
    "h-12 min-w-0 w-full rounded-xl border border-(--nc-border-color) bg-(--nc-input-bg) text-sm text-(--nc-input-text) outline-none transition-all duration-200 hover:border-(--nc-primary)/50 focus:border-(--nc-primary) focus:ring-2 focus:ring-(--nc-primary)/10";

  return (
    <section className="relative overflow-hidden rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) shadow-sm transition-shadow duration-300 hover:shadow-md">
      {/* Top accent */}
      <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-(--nc-primary) via-(--nc-primary)/40 to-transparent" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--nc-border-color) px-5 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-(--nc-primary)/10 text-(--nc-primary)">
            <i className="fa-solid fa-sliders text-lg" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-extrabold text-(--nc-text-primary)">
                Find your orders
              </h3>

              {activeFilters > 0 && (
                <span className="rounded-full bg-(--nc-primary)/10 px-2 py-0.5 text-[10px] font-bold text-(--nc-primary)">
                  {activeFilters} active
                </span>
              )}
            </div>

            <p className="mt-1 text-xs text-(--nc-text-secondary)">
              Search, filter, and narrow down your order records.
            </p>
          </div>
        </div>

      <button
        type="button"
        onClick={onReset}
        disabled={activeFilters === 0}
        className="group inline-flex items-center gap-2 rounded-xl border border-[#94A3B8] bg-(--nc-surface) px-3.5 py-2.5 text-xs font-bold text-(--nc-text-primary) transition-all duration-200 hover:border-(--nc-primary) hover:bg-(--nc-primary)/10 hover:text-(--nc-primary) disabled:cursor-not-allowed disabled:opacity-70"
      >
        <i className="fa-solid fa-rotate-left transition-transform duration-300 group-hover:-rotate-45" />
        Reset filters
      </button>
      </div>

      {/* Filter fields */}
      <div className="p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-6">
          {/* Search */}
          <div className="min-w-0 space-y-2 sm:col-span-2 xl:col-span-2">
            <label
              htmlFor="orders-search"
              className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-(--nc-text-secondary)"
            >
              <i className="fa-solid fa-magnifying-glass text-(--nc-primary)" />
              Search orders
            </label>

            <div className="group relative w-full">
              {/* Search icon */}
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex w-12 items-center justify-center">
                <i className="fa-solid fa-magnifying-glass text-sm text-(--nc-text-secondary) transition-colors duration-200 group-focus-within:text-(--nc-primary)" />
              </div>

              {/* Search input */}
              <input
                id="orders-search"
                type="text"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search by order ID or customer..."
                autoComplete="off"
                className={`${inputClass} pr-10`}
                style={{
                  paddingLeft: "48px",
                  paddingRight: "40px",
                }}
              />

              {/* Clear button */}
              {search && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="absolute inset-y-0 right-0 z-10 flex w-10 items-center justify-center text-(--nc-text-secondary) transition hover:text-rose-500"
                >
                  <i className="fa-solid fa-circle-xmark" />
                </button>
              )}
            </div>
          </div>

          {/* Order status */}
          <FilterField label="Order status" icon="fa-solid fa-box">
            <div className="relative">
              <select
                value={status}
                onChange={(event) => onStatusChange(event.target.value)}
                aria-label="Filter by order status"
                className={`${inputClass} cursor-pointer appearance-none px-4 pr-10 capitalize`}
              >
                <option value="">All statuses</option>

                {ORDER_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                  </option>
                ))}
              </select>

              <i className="fa-solid fa-chevron-down pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-(--nc-text-secondary)" />
            </div>
          </FilterField>

          {/* Payment status */}
          <FilterField label="Payment status" icon="fa-solid fa-credit-card">
            <div className="relative">
              <select
                value={paymentStatus}
                onChange={(event) => onPaymentStatusChange(event.target.value)}
                aria-label="Filter by payment status"
                className={`${inputClass} cursor-pointer appearance-none px-4 pr-10 capitalize`}
              >
                <option value="">All payments</option>

                {PAYMENT_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                  </option>
                ))}
              </select>

              <i className="fa-solid fa-chevron-down pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-(--nc-text-secondary)" />
            </div>
          </FilterField>

          {/* From date */}
          <FilterField label="From date" icon="fa-regular fa-calendar">
            <input
              type="date"
              value={from}
              max={to || undefined}
              onChange={(event) => onFromChange(event.target.value)}
              aria-label="Start date"
              className={`${inputClass} px-3`}
            />
          </FilterField>

          {/* To date */}
          <FilterField label="To date" icon="fa-regular fa-calendar-check">
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(event) => onToChange(event.target.value)}
              aria-label="End date"
              className={`${inputClass} px-3`}
            />
          </FilterField>
        </div>

        {/* Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-(--nc-border-color) pt-4">
          <p className="flex items-center gap-2 text-[11px] text-(--nc-text-secondary)">
            <i className="fa-solid fa-circle-info text-(--nc-primary)" />
            Filters are applied directly to your orders list.
          </p>

          <p className="text-[11px] font-medium text-(--nc-text-secondary)">
            <i className="fa-solid fa-shield-halved mr-1.5" />
            Admin search
          </p>
        </div>
      </div>
    </section>
  );
}

export default OrdersFilters;
