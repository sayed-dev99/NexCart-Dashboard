import { useCallback, useEffect, useMemo, useState } from "react";
import { getAdminOrders } from "../api/orders";

import OrderStats from "../components/orders/OrderStats";
import OrdersFilters from "../components/orders/OrdersFilters";
import OrdersTable from "../components/orders/OrdersTable";
import OrdersSkeleton from "../components/common/skeletons/OrdersSkeleton";

const PAGE_SIZE = 20;

function Orders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(
    async (showLoading = true) => {
      try {
        if (showLoading) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        setError("");

        const params = {
          page: currentPage,
          limit: PAGE_SIZE,
          sortBy,
          sortDir,
        };

        if (status) params.status = status;
        if (paymentStatus) params.paymentStatus = paymentStatus;
        if (from) params.from = from;
        if (to) params.to = to;

        const response = await getAdminOrders(params);

        const result = response?.data ?? response;
        const list = Array.isArray(result?.orders) ? result.orders : [];

        setOrders(list);
        setTotal(Number(result?.total) || 0);
        setCurrentPage(Number(result?.currentPage) || currentPage);
        setTotalPages(Math.max(1, Number(result?.totalPages) || 1));
      } catch (err) {
        console.error("Admin orders error:", err);
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to load orders.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [currentPage, status, paymentStatus, from, to, sortBy, sortDir],
  );

    useEffect(() => {
      const timeoutId = setTimeout(() => {
        fetchOrders();
      }, 0);

      return () => clearTimeout(timeoutId);
    }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return orders;

    return orders.filter((order) => {
      const id = String(order._id || "").toLowerCase();
      const customer = String(
        order.shippingAddress?.fullName || "",
      ).toLowerCase();

      return id.includes(query) || customer.includes(query);
    });
  }, [orders, search]);

  const handleFilterChange = (setter) => (value) => {
    setter(value);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearch("");
    setStatus("");
    setPaymentStatus("");
    setFrom("");
    setTo("");
    setCurrentPage(1);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDir((previous) => (previous === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir("desc");
    }

    setCurrentPage(1);
  };

  if (loading) {
    return <OrdersSkeleton />;
  }

  if (error && orders.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
          <i className="fa-solid fa-triangle-exclamation text-2xl" />
        </div>

        <h2 className="mt-4 text-xl font-bold text-(--nc-text-primary)">
          Unable to load orders
        </h2>

        <p className="mt-2 max-w-md text-sm text-(--nc-text-secondary)">
          {error}
        </p>

        <button
          type="button"
          onClick={() => fetchOrders()}
          className="nc-button-primary mt-6"
        >
          <i className="fa-solid fa-rotate-right" />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-(--nc-text-secondary)">
            Admin / Management
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-(--nc-text-primary)">
            Orders
          </h1>

          <p className="mt-2 text-sm text-(--nc-text-secondary)">
            Monitor orders, payments, and fulfillment activity.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOrders(false)}
          disabled={refreshing}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-(--nc-border-color) bg-(--nc-surface) px-4 text-sm font-semibold text-(--nc-text-primary) transition hover:border-(--nc-primary) hover:text-(--nc-primary) disabled:opacity-50"
        >
          <i
            className={`fa-solid fa-rotate-right ${
              refreshing ? "animate-spin" : ""
            }`}
          />
          Refresh orders
        </button>
      </div>

      {/* Statistics */}
      <OrderStats total={total} orders={orders} />

      {/* Filters */}
      <OrdersFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={handleFilterChange(setStatus)}
        paymentStatus={paymentStatus}
        onPaymentStatusChange={handleFilterChange(setPaymentStatus)}
        from={from}
        onFromChange={handleFilterChange(setFrom)}
        to={to}
        onToChange={handleFilterChange(setTo)}
        onReset={resetFilters}
      />

      {/* API error banner when stale data is still visible */}
      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-500">
          {error}
        </div>
      )}

      {/* Orders table */}
      <OrdersTable
        orders={filteredOrders}
        onSort={handleSort}
        sortBy={sortBy}
        sortDir={sortDir}
      />

      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) p-4 sm:flex-row">
        <p className="text-sm text-(--nc-text-secondary)">
          Showing page{" "}
          <span className="font-bold text-(--nc-text-primary)">
            {currentPage}
          </span>{" "}
          of{" "}
          <span className="font-bold text-(--nc-text-primary)">
            {totalPages}
          </span>
          <span className="mx-2">·</span>
          {total.toLocaleString("en-US")} total orders
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((page) => page - 1)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-(--nc-border-color) text-(--nc-text-secondary) transition hover:border-(--nc-primary) hover:text-(--nc-primary) disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Previous page"
          >
            <i className="fa-solid fa-chevron-left text-xs" />
          </button>

          <span className="min-w-10 text-center text-sm font-bold text-(--nc-text-primary)">
            {currentPage}
          </span>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((page) => page + 1)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-(--nc-border-color) text-(--nc-text-secondary) transition hover:border-(--nc-primary) hover:text-(--nc-primary) disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Next page"
          >
            <i className="fa-solid fa-chevron-right text-xs" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default Orders;
