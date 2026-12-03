import { useCallback, useEffect, useMemo, useState } from "react";
import { getAdminWishlists, getAdminWishlistStats } from "../api/wishlists";

const PAGE_LIMIT = 10;

const formatNumber = (value) =>
  new Intl.NumberFormat("en-US").format(Number(value) || 0);

const formatPrice = (value) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getUserLabel = (user) => {
  if (!user) return "Unknown customer";

  if (typeof user === "string") return user;

  return (
    user.name || user.username || user.email || user._id || "Unknown customer"
  );
};

const getProductImage = (product) => {
  if (typeof product?.image === "string") return product.image;

  return product?.images?.[0]?.url || product?.image?.url || "";
};

function StatCard({ title, value, description, icon }) {
  return (
    <div className="rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) p-5 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-(--nc-text-secondary)">{title}</p>

          <h3 className="mt-3 text-3xl font-bold text-(--nc-text-primary)">
            {formatNumber(value)}
          </h3>

          <p className="mt-2 text-xs text-(--nc-text-secondary)">
            {description}
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-(--nc-primary) text-xl text-white">
          {icon}
        </div>
      </div>
    </div>
  );
}

function TopProductCard({ product, index }) {
  const image = getProductImage(product);

  return (
    <div className="flex items-center gap-4 rounded-xl border border-(--nc-border-color) bg-(--nc-page-bg) p-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-(--nc-gold-soft) text-xl font-bold text-(--nc-text-primary)">
        {index + 1}
      </span>

      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-(--nc-border-color) bg-(--nc-surface)">
        {image ? (
          <img
            src={image}
            alt={product.name || "Product"}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xl text-(--nc-text-secondary)">
            📦
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-semibold text-(--nc-text-primary)">
          {product.name || "Unnamed product"}
        </h4>

        <p className="mt-1 text-xs text-(--nc-text-secondary)">
          {formatNumber(product.count)} wishlist saves
        </p>
      </div>

      <span className="shrink-0 rounded-lg bg-(--nc-gold-soft) px-3 py-1.5 text-xl font-bold text-(--nc-text-primary)">
        {formatNumber(product.count)}
      </span>
    </div>
  );
}

function ProductRow({ product }) {
  const image = getProductImage(product);

  return (
    <div className="flex items-center gap-3 border-t border-(--nc-border-color) py-3 first:border-t-0">
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-(--nc-border-color) bg-(--nc-page-bg)">
        {image ? (
          <img
            src={image}
            alt={product.name || "Product"}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-lg">
            📦
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-(--nc-text-primary)">
          {product.name || "Unnamed product"}
        </p>

        <p className="mt-1 text-xs text-(--nc-text-secondary)">
          {product.brand || product.category || "Product"}
          {product.sku ? ` · ${product.sku}` : ""}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold text-(--nc-text-primary)">
          {formatPrice(product.discountPrice ?? product.price)}
        </p>

        {product.discountPrice != null &&
          Number(product.discountPrice) < Number(product.price) && (
            <p className="text-xs text-(--nc-text-secondary) line-through">
              {formatPrice(product.price)}
            </p>
          )}

        <p
          className={`mt-1 text-xs ${
            product.isActive === false ? "text-red-500" : "text-emerald-500"
          }`}
        >
          {product.isActive === false ? "Inactive" : "Active"}
        </p>
      </div>
    </div>
  );
}

function WishlistCard({ wishlist, index }) {
  const [expanded, setExpanded] = useState(false);

  const products = Array.isArray(wishlist.products) ? wishlist.products : [];

  return (
    <div className="overflow-hidden rounded-xl border border-(--nc-border-color) bg-(--nc-surface)">
      <button
        type="button"
        onClick={() => setExpanded((current) => !current)}
        aria-expanded={expanded}
        className="flex w-full flex-wrap items-center justify-between gap-4 p-4 text-left transition hover:bg-(--nc-hover-bg) sm:p-5"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-(--nc-primary) text-xl text-white">
            <i className="fa-solid fa-heart" />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-(--nc-text-primary)">
              Wishlist #{index + 1}
            </h3>

            <p className="mt-1 truncate text-xs text-(--nc-text-secondary)">
              Customer: {getUserLabel(wishlist.user)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-semibold text-(--nc-text-primary)">
              {formatNumber(products.length)} products
            </p>

            <p className="mt-1 text-xs text-(--nc-text-secondary)">
              {formatDate(wishlist.createdAt)}
            </p>
          </div>

          <span
            className={`text-lg text-(--nc-text-secondary) transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          >
            ⌄
          </span>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-(--nc-border-color) px-4 py-3 sm:px-5">
          {products.length > 0 ? (
            products.map((product, productIndex) => (
              <ProductRow key={product._id || productIndex} product={product} />
            ))
          ) : (
            <p className="py-4 text-center text-sm text-(--nc-text-secondary)">
              This wishlist has no saved products.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function WishlistSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="h-32 rounded-2xl bg-(--nc-hover-bg)"
          />
        ))}
      </div>

      <div className="h-72 rounded-2xl bg-(--nc-hover-bg)" />

      <div className="space-y-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-20 rounded-xl bg-(--nc-hover-bg)" />
        ))}
      </div>
    </div>
  );
}

export default function Wishlists() {
  const [wishlists, setWishlists] = useState([]);
  const [statistics, setStatistics] = useState({
    totalWishlists: 0,
    totalWishlistProducts: 0,
    topProducts: [],
  });

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadWishlists = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [listResult, statsResult] = await Promise.allSettled([
        getAdminWishlists({ page, limit: PAGE_LIMIT }),
        getAdminWishlistStats(),
      ]);

      if (listResult.status === "rejected") {
        throw listResult.reason;
      }

      const listResponse = listResult.value;
      const listData = listResponse?.data ?? listResponse;

      const wishlistItems = Array.isArray(listData?.wishlists)
        ? listData.wishlists
        : [];

      setWishlists(wishlistItems);
      setTotal(Number(listData?.total) || 0);
      setTotalPages(Math.max(1, Number(listData?.totalPages) || 1));

      if (statsResult.status === "fulfilled") {
        const statsResponse = statsResult.value;
        const statsData =
          statsResponse?.statistics ??
          statsResponse?.data?.statistics ??
          statsResponse?.data ??
          statsResponse;

        setStatistics({
          totalWishlists: Number(statsData?.totalWishlists) || 0,
          totalWishlistProducts: Number(statsData?.totalWishlistProducts) || 0,
          topProducts: Array.isArray(statsData?.topProducts)
            ? statsData.topProducts
            : [],
        });
      } else {
        setStatistics({
          totalWishlists: 0,
          totalWishlistProducts: 0,
          topProducts: [],
        });
      }
    } catch (err) {
      console.error("Failed to load wishlists:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load wishlists. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

    useEffect(() => {
      const timeoutId = setTimeout(() => {
        loadWishlists();
      }, 0);

      return () => clearTimeout(timeoutId);
    }, [loadWishlists]);

  const filteredWishlists = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return wishlists;

    return wishlists.filter((wishlist) => {
      const customer = getUserLabel(wishlist.user).toLowerCase();

      const productNames = (wishlist.products || [])
        .map((product) => product.name || "")
        .join(" ")
        .toLowerCase();

      return (
        customer.includes(term) ||
        String(wishlist._id || "")
          .toLowerCase()
          .includes(term) ||
        productNames.includes(term)
      );
    });
  }, [wishlists, search]);

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;

    setPage(nextPage);
  };

  return (
    <main className="space-y-7 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-(--nc-text-primary) sm:text-3xl">
              Wishlists
            </h1>

            <span className="rounded-full border border-(--nc-gold-border) bg-(--nc-gold-soft) px-3 py-1 text-xs font-semibold text-(--nc-primary)">
              Customer insights
            </span>
          </div>

          <p className="mt-2 text-sm text-(--nc-text-secondary)">
            Understand what your customers want to buy.
          </p>
        </div>

        <button
          type="button"
          onClick={loadWishlists}
          disabled={loading}
          aria-busy={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#94A3B8] bg-(--nc-surface) px-4 py-2.5 text-sm font-semibold text-(--nc-text-primary) transition hover:bg-(--nc-hover-bg) disabled:cursor-not-allowed disabled:opacity-60"
        >
          <i
            className={`fa-solid fa-rotate-right ${
              loading ? "fa-spin" : ""
            }`}
          />

          {loading ? "Refreshing..." : "Refresh Data"}
        </button>
      </section>

      {loading ? (
        <WishlistSkeleton />
      ) : error ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-8 text-center">
          <p className="font-semibold text-red-500">Something went wrong</p>

          <p className="mt-2 text-sm text-(--nc-text-secondary)">
            {error}
          </p>

          <button
            type="button"
            onClick={loadWishlists}
            className="mt-5 rounded-xl bg-(--nc-primary) px-5 py-2.5 text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          {/* Statistics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard
              title="Total Wishlists"
              value={statistics.totalWishlists}
              description="Customer wishlist records"
              icon={<i className="fa-solid fa-heart" />}
            />

            <StatCard
              title="Saved Products"
              value={statistics.totalWishlistProducts}
              description="Total saved product entries"
              icon={<i className="fa-solid fa-box-open" />}
            />
          </section>

          {/* Top products */}
          <section className="rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-(--nc-text-primary)">
                  Most Wishlisted Products
                </h2>

                <p className="mt-1 text-sm text-(--nc-text-secondary)">
                  Products customers save most often.
                </p>
              </div>

              <span className="rounded-lg bg-(--nc-gold-soft) px-3 py-1.5 text-xs font-semibold text-(--nc-primary)">
                Top products
              </span>
            </div>

            {statistics.topProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {statistics.topProducts.map((product, index) => (
                  <TopProductCard
                    key={product.productId || product._id || index}
                    product={product}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-(--nc-border-color) py-8 text-center text-sm text-(--nc-text-secondary)">
                No top product statistics available yet.
              </p>
            )}
          </section>

          {/* Wishlist records */}
          <section className="space-y-4">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-(--nc-text-primary)">
                  Customer Wishlists
                </h2>

                <p className="mt-1 text-sm text-(--nc-text-secondary)">
                  Browse customer saved products and wishlist activity.
                </p>
              </div>

              <span className="text-sm text-(--nc-text-secondary)">
                {formatNumber(total)} total records
              </span>
            </div>

            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-(--nc-text-primary)">
                <i className="fa-solid fa-magnifying-glass" />
              </span>

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search customer ID, wishlist ID, or product..."
                className="w-full rounded-xl border border-(--nc-border-color) bg-(--nc-surface) py-3 pl-11 pr-4 text-sm text-(--nc-text-primary) outline-none transition placeholder:text-(--nc-text-secondary) focus:border-(--nc-primary)"
              />
            </div>

            {filteredWishlists.length > 0 ? (
              <div className="space-y-3">
                {filteredWishlists.map((wishlist, index) => (
                  <WishlistCard
                    key={wishlist._id || index}
                    wishlist={wishlist}
                    index={(page - 1) * PAGE_LIMIT + index}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-(--nc-border-color) bg-(--nc-surface) px-5 py-12 text-center">
                <div className="text-4xl text-(--nc-primary)">♡</div>

                <h3 className="mt-3 font-semibold text-(--nc-text-primary)">
                  {search ? "No matching wishlists" : "No wishlists yet"}
                </h3>

                <p className="mt-2 text-sm text-(--nc-text-secondary)">
                  {search
                    ? "Try searching with a different keyword."
                    : "Customer wishlists will appear here when products are saved."}
                </p>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--nc-border-color) pt-5">
                <p className="text-sm text-(--nc-text-secondary)">
                  Page {page} of {totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => changePage(page - 1)}
                    disabled={page <= 1 || loading}
                    className="rounded-lg border border-(--nc-border-color) px-4 py-2 text-sm text-(--nc-text-primary) transition hover:border-(--nc-primary) disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => changePage(page + 1)}
                    disabled={page >= totalPages || loading}
                    className="rounded-lg border border-(--nc-border-color) px-4 py-2 text-sm text-(--nc-text-primary) transition hover:border-(--nc-primary) disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {search && (
              <p className="text-xs text-(--nc-text-secondary)">
                Search filters the currently loaded page only.
              </p>
            )}
          </section>
        </>
      )}
    </main>
  );
}
