
import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { getAdminOrders } from "../../api/orders";

// --------------------------------------------------
// Date utilities
// --------------------------------------------------

function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function shiftDate(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function getDateRange(days) {
  const today = new Date();
  const end = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  return {
    from: formatDateInput(shiftDate(end, -(days - 1))),
    to: formatDateInput(end),
  };
}

function getPreviousRange(from, to) {
  const start = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);

  const days =
    Math.round((end - start) / 86400000) + 1;

  const previousEnd = shiftDate(start, -1);
  const previousStart = shiftDate(previousEnd, -(days - 1));

  return {
    from: formatDateInput(previousStart),
    to: formatDateInput(previousEnd),
  };
}

function getOrderDate(value) {
  if (!value) return null;

  // Preserve the calendar date returned by the API.
  const dateString = String(value).slice(0, 10);

  return /^\d{4}-\d{2}-\d{2}$/.test(dateString)
    ? dateString
    : null;
}

function formatDay(date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

// --------------------------------------------------
// API response handling
// --------------------------------------------------

function normalizeOrdersResponse(response) {
  let data = response;

  // Support common API response wrappers.
  for (let index = 0; index < 3; index += 1) {
    if (Array.isArray(data?.orders)) break;

    if (data?.data) {
      data = data.data;
      continue;
    }

    break;
  }

  if (!Array.isArray(data?.orders)) {
    console.error("Unexpected orders API response:", response);

    throw new Error(
      "The orders API did not return an orders array. Check the Network response.",
    );
  }

  return {
    orders: data.orders,
    totalPages: Number(data.totalPages) || null,
    currentPage: Number(data.currentPage) || null,
    total: Number(data.total) || null,
  };
}

async function fetchAllOrders(from, to) {
  const limit = 100;
  const collectedOrders = [];

  let page = 1;

  // Prevent accidental endless pagination.
  const maxPages = 100;

  while (page <= maxPages) {
    const response = await getAdminOrders({
      page,
      limit,
      from,
      to,
      sortBy: "createdAt",
      sortDir: "asc",
    });

    const result = normalizeOrdersResponse(response);

    collectedOrders.push(...result.orders);

    const totalPages = result.totalPages;

    if (totalPages !== null) {
      if (page >= totalPages) break;
    } else if (result.orders.length < limit) {
      break;
    }

    if (result.orders.length === 0) break;

    page += 1;
  }

  if (page > maxPages) {
    throw new Error("Too many order pages. Narrow your selected date range.");
  }

  return collectedOrders;
}

// --------------------------------------------------
// Revenue calculations
// --------------------------------------------------

function calculateOrderRevenue(order) {
  const status = String(order?.status ?? "").toLowerCase();

  if (["cancelled", "returned"].includes(status)) {
    return null;
  }

  const subtotal = Number(order?.subtotal);
  const discount = Number(order?.discount ?? 0);

  if (
    !Number.isFinite(subtotal) ||
    !Number.isFinite(discount)
  ) {
    return null;
  }

  return Math.max(0, subtotal - discount);
}

function buildDailyRevenue(orders, from, to) {
  const days = new Map();

  const start = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);

  for (
    let date = new Date(start);
    date <= end;
    date = shiftDate(date, 1)
  ) {
    const key = formatDateInput(date);

    days.set(key, {
      date: key,
      label: formatDay(key),
      revenue: 0,
      orders: 0,
    });
  }

  orders.forEach((order) => {
    const date = getOrderDate(order.createdAt);

    if (!date || !days.has(date)) return;

    const amount = calculateOrderRevenue(order);

    if (amount === null) return;

    const day = days.get(date);

    day.revenue += amount;
    day.orders += 1;
  });

  return Array.from(days.values());
}

// --------------------------------------------------
// Formatting
// --------------------------------------------------

function formatCurrency(value) {
  return new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatCompact(value) {
  return new Intl.NumberFormat("en-EG", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

// --------------------------------------------------
// Chart tooltip
// --------------------------------------------------

function RevenueTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-(--nc-border-color) bg-(--nc-surface) p-4 shadow-xl">
      <p className="text-xs text-(--nc-text-secondary)">
        {label}
      </p>

      <p className="mt-2 text-lg font-bold text-(--nc-primary)">
        {formatCurrency(item.revenue)}
      </p>

      <p className="mt-1 text-xs text-(--nc-text-secondary)">
        {item.orders} orders
      </p>
    </div>
  );
}

// --------------------------------------------------
// Revenue component
// --------------------------------------------------

function RevenueOverview({ refreshKey = 0 }) {
  const initialRange = getDateRange(7);

  const [period, setPeriod] = useState("7");

  const [customFrom, setCustomFrom] = useState(initialRange.from);
  const [customTo, setCustomTo] = useState(initialRange.to);

  const [revenueResult, setRevenueResult] = useState(null);

  const selectedRange = useMemo(() => {
    if (period === "custom") {
      return {
        from: customFrom,
        to: customTo,
      };
    }

    return getDateRange(Number(period));
  }, [period, customFrom, customTo]);

  const rangeError =
    !selectedRange.from || !selectedRange.to
      ? "Please select a start and end date."
      : selectedRange.from > selectedRange.to
        ? "Start date cannot be after end date."
        : "";

  const currentResult =
    revenueResult?.range === selectedRange &&
    revenueResult?.refreshKey === refreshKey
      ? revenueResult
      : null;

  const loading = !rangeError && !currentResult;

  const error =
    rangeError || currentResult?.error || "";

  const chartData = useMemo(
    () => currentResult?.chartData ?? [],
    [currentResult],
  );

  const previousRevenue =
    currentResult?.previousRevenue ?? 0;

  const hasLoaded =
    Boolean(currentResult) && !error;

  useEffect(() => {
    if (rangeError) return;

    let cancelled = false;

    async function loadRevenue() {
      try {
        const currentOrders = await fetchAllOrders(
          selectedRange.from,
          selectedRange.to,
        );

        if (cancelled) return;

        const dailyData = buildDailyRevenue(
          currentOrders,
          selectedRange.from,
          selectedRange.to,
        );

        const previousRange = getPreviousRange(
          selectedRange.from,
          selectedRange.to,
        );

        const previousOrders = await fetchAllOrders(
          previousRange.from,
          previousRange.to,
        );

        if (cancelled) return;

        const previousTotal = previousOrders.reduce(
          (total, order) =>
            total + (calculateOrderRevenue(order) ?? 0),
          0,
        );

        setRevenueResult({
          range: selectedRange,
          refreshKey,
          chartData: dailyData,
          previousRevenue: previousTotal,
          error: "",
        });

      } catch (err) {
        if (cancelled) return;

        console.error("Revenue loading error:", err);

        setRevenueResult({
          range: selectedRange,
          refreshKey,
          chartData: [],
          previousRevenue: 0,
          error:
            err.response?.data?.message ||
            err.message ||
            "Unable to load revenue data.",
        });
      }
    }

    loadRevenue();

    return () => {
      cancelled = true;
    };
  }, [selectedRange, rangeError, refreshKey]);

  

  const totalRevenue = useMemo(
    () =>
      chartData.reduce((total, day) => total + day.revenue, 0),
    [chartData],
  );

  const totalOrders = useMemo(
    () =>
      chartData.reduce((total, day) => total + day.orders, 0),
    [chartData],
  );

  const growth =
    previousRevenue > 0
      ? ((totalRevenue - previousRevenue) / previousRevenue) * 100
      : totalRevenue > 0
        ? null
        : 0;

  const isPositive = growth === null || growth >= 0;

  return (
    <section className="overflow-hidden rounded-xl border border-(--nc-border-color) bg-(--nc-surface) p-5 shadow-sm sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-lg font-bold text-(--nc-text-primary)">
            Revenue Overview
          </h2>

          <p className="mt-1 text-sm text-(--nc-text-secondary)">
            Track your store's revenue performance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { label: "7D", value: "7" },
            { label: "14D", value: "14" },
            { label: "30D", value: "30" },
            { label: "90D", value: "90" },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setPeriod(item.value)}
              className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${
                period === item.value
                  ? "border-(--nc-primary) bg-(--nc-primary) text-white"
                  : "border-(--nc-border-color) text-(--nc-text-secondary) hover:border-(--nc-primary)"
              }`}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setPeriod("custom")}
            className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${
              period === "custom"
                ? "border-(--nc-primary) bg-(--nc-primary) text-white"
                : "border-(--nc-border-color) text-(--nc-text-secondary) hover:border-(--nc-primary)"
            }`}
          >
            <i className="fa-regular fa-calendar mr-1" />
            Custom
          </button>
        </div>
      </div>

      {/* Custom dates */}
      {period === "custom" && (
        <div className="mt-5 grid gap-4 rounded-xl border border-(--nc-border-color) bg-(--nc-hover-bg) p-4 sm:grid-cols-2">
          <label className="space-y-2">
            <span className="block text-xs font-semibold text-(--nc-text-secondary)">
              Start date
            </span>

            <input
              type="date"
              value={customFrom}
              max={customTo}
              onChange={(event) => setCustomFrom(event.target.value)}
              className="w-full rounded-lg border border-(--nc-border-color) bg-(--nc-surface) px-3 py-2.5 text-sm text-(--nc-text-primary)"
            />
          </label>

          <label className="space-y-2">
            <span className="block text-xs font-semibold text-(--nc-text-secondary)">
              End date
            </span>

            <input
              type="date"
              value={customTo}
              min={customFrom}
              max={formatDateInput(new Date())}
              onChange={(event) => setCustomTo(event.target.value)}
              className="w-full rounded-lg border border-(--nc-border-color) bg-(--nc-surface) px-3 py-2.5 text-sm text-(--nc-text-primary)"
            />
          </label>
        </div>
      )}

      {/* Summary */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-(--nc-border-color) bg-(--nc-hover-bg) p-4">
          <p className="text-xs font-semibold uppercase text-(--nc-text-secondary)">
            Selected period revenue
          </p>

          <p className="mt-2 text-xl font-bold text-(--nc-text-primary)">
            {loading ? "Loading..." : formatCurrency(totalRevenue)}
          </p>

          <p className="mt-1 text-xs text-(--nc-text-secondary)">
            Based on eligible orders
          </p>
        </div>

        <div className="rounded-xl border border-(--nc-border-color) bg-(--nc-hover-bg) p-4">
          <p className="text-xs font-semibold uppercase text-(--nc-text-secondary)">
            Orders
          </p>

          <p className="mt-2 text-xl font-bold text-(--nc-text-primary)">
            {loading ? "—" : totalOrders}
          </p>

          <p className="mt-1 text-xs text-(--nc-text-secondary)">
            Included in calculation
          </p>
        </div>

        <div className="rounded-xl border border-(--nc-border-color) bg-(--nc-hover-bg) p-4">
          <p className="text-xs font-semibold uppercase text-(--nc-text-secondary)">
            Period growth
          </p>

          <p
            className={`mt-2 text-xl font-bold ${
              isPositive ? "text-emerald-500" : "text-red-500"
            }`}
          >
            {loading
              ? "—"
              : growth === null
                ? "New revenue"
                : `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`}
          </p>

          <p className="mt-1 text-xs text-(--nc-text-secondary)">
            Previous: {formatCurrency(previousRevenue)}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="mt-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-(--nc-text-primary)">
              Daily Revenue
            </h3>

            <p className="mt-1 text-xs text-(--nc-text-secondary)">
              {selectedRange.from} — {selectedRange.to}
            </p>
          </div>

          <span className="text-xs font-semibold text-(--nc-text-secondary)">
            EGP
          </span>
        </div>

        {loading ? (
          <div className="flex h-72 items-center justify-center rounded-xl bg-(--nc-hover-bg)">
            <div className="text-center">
              <i className="fa-solid fa-circle-notch animate-spin text-2xl text-(--nc-primary)" />
              <p className="mt-3 text-sm text-(--nc-text-secondary)">
                Loading revenue...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-red-500/20 bg-red-500/5 p-5 text-center">
            <i className="fa-solid fa-triangle-exclamation text-2xl text-red-500" />

            <p className="mt-3 font-semibold text-(--nc-text-primary)">
              Revenue loading failed
            </p>

            <p className="mt-2 max-w-lg text-sm text-(--nc-text-secondary)">
              {error}
            </p>
          </div>
        ) : !hasLoaded || totalOrders === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-(--nc-border-color) p-5 text-center">
            <i className="fa-solid fa-chart-line text-3xl text-(--nc-text-secondary)" />

            <p className="mt-3 font-semibold text-(--nc-text-primary)">
              No revenue records found
            </p>

            <p className="mt-1 text-sm text-(--nc-text-secondary)">
              No eligible orders were found in this period.
            </p>
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{
                  top: 10,
                  right: 12,
                  left: 4,
                  bottom: 4,
                }}
              >
                <CartesianGrid
                  stroke="var(--nc-border-color)"
                  strokeDasharray="4 5"
                  vertical={false}
                />

                <XAxis
                  dataKey="label"
                  tick={{
                    fill: "var(--nc-text-secondary)",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={20}
                />

                <YAxis
                  tickFormatter={formatCompact}
                  tick={{
                    fill: "var(--nc-text-secondary)",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                  width={55}
                />

                <Tooltip content={<RevenueTooltip />} />

                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--nc-primary)"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{
                    r: 6,
                    fill: "var(--nc-primary)",
                    stroke: "var(--nc-surface)",
                    strokeWidth: 3,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="mt-5 rounded-lg border border-(--nc-border-color) px-3 py-3 text-xs text-(--nc-text-secondary)">
        <i className="fa-solid fa-circle-info mr-2 text-(--nc-primary)" />
        Revenue is calculated as subtotal minus discount. Cancelled and
        returned orders are excluded. Shipping and tax are excluded.
        These figures represent order-based revenue, not verified collected
        payments.
      </div>
    </section>
  );
}

export default RevenueOverview;
