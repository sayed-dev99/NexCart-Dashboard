import { useCallback, useEffect, useMemo, useState } from "react";

import { getAdminCarts } from "../api/orders";
import CartsSkeleton from "../components/common/skeletons/CartsSkeleton";

const PAGE_SIZE = 8;

function formatMoney(value) {
  return `${(Number(value) || 0).toLocaleString("en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
}

function getCartId(cart) {
  return String(cart?._id ?? cart?.id ?? "");
}

function getCustomerName(user) {
  if (typeof user === "string") return "Customer";
  return user?.username || user?.name || "Guest customer";
}

function getCustomerEmail(user) {
  if (typeof user === "string") return "";
  return user?.email || "";
}

function getItemImage(item) {
  if (typeof item?.image === "string") return item.image;

  return (
    item?.image?.url ||
    item?.image?.secure_url ||
    item?.product?.images?.[0]?.url ||
    ""
  );
}

function getItemName(item) {
  if (item?.name) return item.name;

  if (typeof item?.product === "object") {
    return item.product?.name || "Unnamed product";
  }

  return "Unnamed product";
}

function getItemPrice(item) {
  return Number(item?.price ?? item?.product?.price) || 0;
}

function getItemCount(cart) {
  if (Number.isFinite(Number(cart?.itemCount))) {
    return Number(cart.itemCount);
  }

  return (Array.isArray(cart?.items) ? cart.items : []).reduce(
    (total, item) => total + (Number(item?.quantity) || 0),
    0,
  );
}

function getCartSubtotal(cart) {
  if (cart?.subtotal != null) {
    return Number(cart.subtotal) || 0;
  }

  return (Array.isArray(cart?.items) ? cart.items : []).reduce(
    (total, item) => total + getItemPrice(item) * (Number(item?.quantity) || 0),
    0,
  );
}

function extractCartData(response) {
  const candidates = [
    response?.carts,
    response?.data?.carts,
    response?.data?.data?.carts,
  ];

  const carts = candidates.find(Array.isArray) || [];

  const source = response?.data?.carts
    ? response.data
    : response?.data?.data?.carts
      ? response.data.data
      : response;

  return {
    carts,
    total: Number(source?.total) || carts.length,
    currentPage: Number(source?.currentPage) || 1,
    totalPages: Number(source?.totalPages) || 1,
  };
}

function MetricCard({ title, value, description, icon, accent }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div
        className={`absolute -right-8 -top-8 h-28 w-28 rounded-full ${accent} opacity-[0.07] blur-2xl transition-all duration-300 group-hover:scale-150`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-(--nc-text-secondary)">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-(--nc-text-primary)">
            {value}
          </h3>

          <p className="mt-2 text-[11px] text-(--nc-text-secondary)">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent} bg-opacity-10 text-(--nc-primary)`}
        >
          <i className={`${icon} text-lg`} />
        </div>
      </div>
    </article>
  );
}

function ProductImage({ src, name }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-(--nc-border-color) bg-(--nc-hover-bg) text-(--nc-text-secondary)">
        <i className="fa-regular fa-image text-lg" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-14 w-14 shrink-0 rounded-xl border border-(--nc-border-color) bg-(--nc-hover-bg) object-cover"
    />
  );
}

function CartProduct({ item }) {
  const name = getItemName(item);
  const quantity = Number(item?.quantity) || 0;
  const price = getItemPrice(item);

  return (
    <div className="flex min-w-0 items-center gap-3">
      <ProductImage src={getItemImage(item)} name={name} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-(--nc-text-primary)">
          {name}
        </p>

        <p className="mt-1 text-xs text-(--nc-text-secondary)">
          {formatMoney(price)} each
        </p>
      </div>

      <div className="shrink-0 text-right">
        <span className="inline-flex rounded-lg border border-(--nc-border-color) bg-(--nc-page-bg) px-2.5 py-1 text-xs font-bold text-(--nc-text-primary)">
          × {quantity}
        </span>

        <p className="mt-1 text-xs font-semibold tabular-nums text-(--nc-text-secondary)">
          {formatMoney(price * quantity)}
        </p>
      </div>
    </div>
  );
}

function CartCard({ cart, expanded, onToggle }) {
  const user = cart?.user;
  const customer = getCustomerName(user);
  const email = getCustomerEmail(user);
  const items = Array.isArray(cart?.items) ? cart.items : [];
  const itemCount = getItemCount(cart);
  const subtotal = getCartSubtotal(cart);

  return (
    <article className="group min-w-0 overflow-hidden rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) shadow-sm transition-all duration-300 hover:border-(--nc-primary)/40 hover:shadow-lg">
      {/* Cart heading */}
      <div className="p-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-(--nc-primary)/20 bg-(--nc-primary)/10 text-(--nc-primary)">
            <i className="fa-solid fa-user text-lg" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-extrabold text-(--nc-text-primary)">
              {customer}
            </h3>

            {email ? (
              <p className="mt-1 truncate text-xs text-(--nc-text-secondary)">
                {email}
              </p>
            ) : (
              <p className="mt-1 text-xs text-(--nc-text-secondary)">
                Customer information
              </p>
            )}
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-(--nc-success)/10 px-2.5 py-1.5 text-[10px] font-bold text-(--nc-success)">
            <span className="h-1.5 w-1.5 rounded-full bg-(--nc-success)" />
            Active
          </span>
        </div>

        {/* Cart summary */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-(--nc-border-color) bg-(--nc-page-bg) p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-(--nc-text-secondary)">
              Items
            </p>
            <p className="mt-1 text-lg font-extrabold text-(--nc-text-primary)">
              {itemCount}
            </p>
          </div>

          <div className="rounded-xl border border-(--nc-border-color) bg-(--nc-page-bg) p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-(--nc-text-secondary)">
              Cart subtotal
            </p>
            <p className="mt-1 truncate text-lg font-extrabold text-(--nc-primary)">
              {formatMoney(subtotal)}
            </p>
          </div>
        </div>

        {/* Product preview */}
        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-(--nc-text-secondary)">
              Cart products
            </h4>

            <span className="text-[11px] text-(--nc-text-secondary)">
              {items.length} {items.length === 1 ? "product" : "products"}
            </span>
          </div>

          {items.length > 0 ? (
            <div className="space-y-3">
              {items
                .slice(0, expanded ? items.length : 2)
                .map((item, index) => (
                  <CartProduct
                    key={item?._id ?? item?.product ?? index}
                    item={item}
                  />
                ))}
            </div>
          ) : (
            <p className="rounded-xl bg-(--nc-page-bg) p-4 text-xs text-(--nc-text-secondary)">
              No products were returned for this cart.
            </p>
          )}

          {items.length > 2 && (
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={expanded}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-(--nc-border-color) py-2.5 text-xs font-bold text-(--nc-primary) transition hover:border-(--nc-primary)/40 hover:bg-(--nc-primary)/5"
            >
              {expanded ? "Show less" : `Show all ${items.length} products`}
              <i
                className={`fa-solid fa-chevron-down text-[10px] transition-transform duration-200 ${
                  expanded ? "rotate-180" : ""
                }`}
              />
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-3 border-t border-(--nc-border-color) bg-(--nc-page-bg)/60 px-5 py-3">
        <span className="text-[10px] text-(--nc-text-secondary)">
          <i className="fa-solid fa-cart-shopping mr-1.5 text-(--nc-primary)" />
          Active customer cart
        </span>

        <span className="text-xs font-extrabold tabular-nums text-(--nc-text-primary)">
          {formatMoney(subtotal)}
        </span>
      </div>
    </article>
  );
}

function EmptyCarts() {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-(--nc-border-color) bg-(--nc-surface) px-5 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-(--nc-primary)/10 text-(--nc-primary)">
        <i className="fa-solid fa-cart-shopping text-2xl" />
      </div>

      <h3 className="mt-5 text-lg font-bold text-(--nc-text-primary)">
        No active carts
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-(--nc-text-secondary)">
        There are currently no active customer carts returned by the API. New
        carts will appear here when customers add products.
      </p>
    </div>
  );
}

function Carts() {
  const [carts, setCarts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [expandedCart, setExpandedCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCarts = useCallback(
    async (pageToLoad = 1) => {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminCarts({
          page: pageToLoad,
          limit: PAGE_SIZE,
        });

        const result = extractCartData(response);

        setCarts(result.carts);
        setTotal(result.total);
        setPage(result.currentPage);
        setTotalPages(result.totalPages);
        setExpandedCart(null);
      } catch (err) {
        console.error("Fetch admin carts error:", err);

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to load active carts.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchCarts(1);
    }, 0);

  return () => clearTimeout(timeoutId);
}, [fetchCarts]);

  const analytics = useMemo(() => {
    const items = carts.reduce((sum, cart) => sum + getItemCount(cart), 0);

    const value = carts.reduce((sum, cart) => sum + getCartSubtotal(cart), 0);

    return {
      items,
      value,
      average: carts.length ? value / carts.length : 0,
    };
  }, [carts]);

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    fetchCarts(nextPage);
  };

  if (loading && carts.length === 0) {
    return <CartsSkeleton />;
  }

  if (error && carts.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
          <i className="fa-solid fa-triangle-exclamation text-2xl" />
        </div>

        <h2 className="mt-5 text-xl font-extrabold text-(--nc-text-primary)">
          Unable to load carts
        </h2>

        <p className="mt-2 max-w-md text-sm text-(--nc-text-secondary)">
          {error}
        </p>

        <button
          type="button"
          onClick={() => fetchCarts(page)}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-(--nc-primary) px-5 py-3 text-sm font-bold text-white transition hover:brightness-110"
        >
          <i className="fa-solid fa-rotate-right" />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7 p-1 sm:p-2">
      {/* Page heading */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-(--nc-primary)">
            <span className="h-1.5 w-1.5 rounded-full bg-(--nc-primary)" />
            Store management
          </p>

          <h1 className="text-2xl font-extrabold tracking-tight text-(--nc-text-primary) sm:text-3xl">
            Shopping Carts
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-(--nc-text-secondary)">
            Monitor active customer carts, discover shopping activity, and
            understand the value of products waiting to be purchased.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchCarts(page)}
          disabled={loading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-(--nc-border-color) bg-(--nc-surface) px-4 text-sm font-bold text-(--nc-text-primary) shadow-sm transition hover:border-(--nc-primary)/50 hover:text-(--nc-primary) disabled:opacity-50"
        >
          <i
            className={`fa-solid fa-rotate-right ${loading ? "animate-spin" : ""}`}
          />
          Refresh carts
        </button>
      </header>

      {/* Metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Active carts"
          value={total.toLocaleString("en-US")}
          description="Customers with active carts"
          icon="fa-solid fa-cart-shopping"
          accent="bg-(--nc-primary)"
        />

        <MetricCard
          title="Products in this page"
          value={analytics.items.toLocaleString("en-US")}
          description="Combined item quantities"
          icon="fa-solid fa-boxes-stacked"
          accent="bg-(--nc-primary)"
        />

        <MetricCard
          title="Cart value on this page"
          value={formatMoney(analytics.value)}
          description="Combined cart subtotals"
          icon="fa-solid fa-sack-dollar"
          accent="bg-(--nc-success)"
        />

        <MetricCard
          title="Average cart value"
          value={formatMoney(analytics.average)}
          description="Average for carts on this page"
          icon="fa-solid fa-chart-line"
          accent="bg-(--nc-pending)"
        />
      </section>

      {/* Cart list heading */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold text-(--nc-text-primary)">
              Customer carts
            </h2>

            <span className="rounded-full bg-(--nc-primary)/10 px-2.5 py-1 text-[10px] font-bold text-(--nc-primary)">
              LIVE DATA
            </span>
          </div>

          <p className="mt-1 text-xs text-(--nc-text-secondary)">
            Explore the products and quantities in each active cart.
          </p>
        </div>

        <span className="text-xs text-(--nc-text-secondary)">
          Page {page} of {totalPages}
        </span>
      </div>

      {/* Refresh error while retaining existing data */}
      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-500">
          <i className="fa-solid fa-circle-exclamation mr-2" />
          {error}
        </div>
      )}

      {/* Cart cards */}
      {carts.length > 0 ? (
        <div
          className={`grid grid-cols-1 gap-5 xl:grid-cols-2 ${loading ? "opacity-60" : ""}`}
        >
          {carts.map((cart) => {
            const id = getCartId(cart);

            return (
              <CartCard
                key={id}
                cart={cart}
                expanded={expandedCart === id}
                onToggle={() =>
                  setExpandedCart((current) => (current === id ? null : id))
                }
              />
            );
          })}
        </div>
      ) : (
        <EmptyCarts />
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) p-4 sm:flex-row">
          <p className="text-xs text-(--nc-text-secondary)">
            Showing page{" "}
            <strong className="text-(--nc-text-primary)">{page}</strong> of{" "}
            <strong className="text-(--nc-text-primary)">{totalPages}</strong>
            {" · "}
            <strong className="text-(--nc-text-primary)">{total}</strong> carts
            total
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => changePage(page - 1)}
              disabled={page <= 1 || loading}
              className="flex h-10 items-center gap-2 rounded-xl border border-(--nc-border-color) px-3 text-xs font-bold text-(--nc-text-secondary) transition hover:border-(--nc-primary) hover:text-(--nc-primary) disabled:cursor-not-allowed disabled:opacity-40"
            >
              <i className="fa-solid fa-chevron-left text-[10px]" />
              Previous
            </button>

            <span className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-(--nc-primary)/10 px-3 text-sm font-extrabold text-(--nc-primary)">
              {page}
            </span>

            <button
              type="button"
              onClick={() => changePage(page + 1)}
              disabled={page >= totalPages || loading}
              className="flex h-10 items-center gap-2 rounded-xl border border-(--nc-border-color) px-3 text-xs font-bold text-(--nc-text-secondary) transition hover:border-(--nc-primary) hover:text-(--nc-primary) disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <i className="fa-solid fa-chevron-right text-[10px]" />
            </button>
          </div>
        </div>
      )}

      {/* Analytics scope note */}
      <p className="flex items-start gap-2 text-[11px] leading-5 text-(--nc-text-secondary)">
        <i className="fa-solid fa-circle-info mt-0.5 text-(--nc-primary)" />
        Overview value, average, and item metrics are calculated from the carts
        currently loaded on this page. The active cart count comes from the
        API's total count.
      </p>
    </div>
  );
}

export default Carts;
