import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { getAdminDashboard, getAdminOrders } from "../api/orders";
import {
  getDateRange,
  calculateDailyRevenue,
} from "../utils/revenue";

import AnalyticsSkeleton from "../components/common/skeletons/AnalyticsSkeleton";

const STATUS_COLORS = [
  "var(--nc-primary)",
  "var(--nc-success)",
  "var(--nc-pending)",
  "var(--nc-error)",
  "#8b5cf6",
  "#64748b",
  "#ec4899",
];

const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });
};

function InsightCard({ title, value, description, icon, accent }) {
  return (
    <article className="rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-(--nc-text-secondary)">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-(--nc-text-primary)">
            {value}
          </h3>

          <p className="mt-2 text-xs text-(--nc-text-secondary)">
            {description}
          </p>
        </div>

        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
          style={{
            backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`,
            color: accent,
          }}
        >
          <i className={`${icon} text-xl`} />
        </div>
      </div>
    </article>
  );
}

function SectionCard({ title, subtitle, children, action }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--nc-border-color) px-5 py-5 sm:px-6">
        <div>
          <h2 className="font-bold text-(--nc-text-primary)">{title}</h2>
          <p className="mt-1 text-xs text-(--nc-text-secondary)">{subtitle}</p>
        </div>

        {action}
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function EmptyChart({ message }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-(--nc-border-color) px-5 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-(--nc-hover-bg) text-(--nc-text-secondary)">
        <i className="fa-solid fa-chart-line text-2xl" />
      </div>

      <p className="mt-4 font-semibold text-(--nc-text-primary)">
        No data available
      </p>

      <p className="mt-1 max-w-xs text-sm text-(--nc-text-secondary)">
        {message}
      </p>
    </div>
  );
}

function Analytics() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async () => {
    try {
      const response = await getAdminDashboard();

      const data =
        response?.dashboard ??
        response?.data?.dashboard ??
        response?.data ??
        response;

      if (!data || !data.orders || !data.revenue) {
        throw new Error("Invalid analytics response.");
      }

let dailyRecords = data.dailyRevenue;

if (!Array.isArray(dailyRecords) || dailyRecords.length === 0) {
  const { from, to } = getDateRange(30);
  const allOrders = [];
  const limit = 100;
  let finished = false;

  for (let page = 1; page <= 100; page += 1) {
    const response = await getAdminOrders({
      page,
      limit,
      from,
      to,
      sortBy: "createdAt",
      sortDir: "asc",
    });

    let result = response;

    for (let depth = 0; depth < 3; depth += 1) {
      if (Array.isArray(result?.orders)) break;
      if (!result?.data) break;
      result = result.data;
    }

    if (!Array.isArray(result?.orders)) {
      throw new Error("Unable to read orders for revenue analytics.");
    }

    allOrders.push(...result.orders);

    const totalPages = Number(result.totalPages);
    const hasTotalPages =
      Number.isFinite(totalPages) && totalPages > 0;

    if (
      result.orders.length === 0 ||
      (hasTotalPages && page >= totalPages) ||
      (!hasTotalPages && result.orders.length < limit)
    ) {
      finished = true;
      break;
    }
  }

  if (!finished) {
    throw new Error("Too many orders to load revenue analytics.");
  }

  dailyRecords = calculateDailyRevenue(allOrders, from, to).map(
    (day) => ({
      _id: day.date,
      revenue: day.revenue,
      orders: day.orders,
    }),
  );
}

setDashboardData({
  ...data,
  dailyRevenue: dailyRecords,
});
    } catch (err) {
      console.error("Analytics API error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load analytics data.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

    const handleRefresh = () => {
      if (loading) return;

      setLoading(true);
      setError("");
      fetchAnalytics();
    };

    useEffect(() => {
      const timeoutId = setTimeout(() => {
        fetchAnalytics();
      }, 0);

      return () => clearTimeout(timeoutId);
    }, [fetchAnalytics]);   

  const dailyRevenue = useMemo(() => {
    return (dashboardData?.dailyRevenue ?? []).map((item) => ({
      ...item,
      date: formatDate(item._id),
      revenue: Number(item.revenue) || 0,
      orders: Number(item.orders) || 0,
    }));
  }, [dashboardData]);

  const orderStatuses = useMemo(() => {
    return (dashboardData?.ordersByStatus ?? []).map((item) => ({
      name:
        String(item._id || "Unknown")
          .charAt(0)
          .toUpperCase() + String(item._id || "Unknown").slice(1),
      value: Number(item.count) || 0,
    }));
  }, [dashboardData]);

  const topProducts = dashboardData?.topProducts ?? [];

  const insights = useMemo(() => {
    const totalOrders = Number(dashboardData?.orders?.total) || 0;
    const deliveredOrders = Number(dashboardData?.orders?.delivered) || 0;
    const totalRevenue = Number(dashboardData?.revenue?.total) || 0;

    const trackedOrders = dailyRevenue.reduce(
      (sum, item) => sum + item.orders,
      0,
    );

    const trackedRevenue = dailyRevenue.reduce(
      (sum, item) => sum + item.revenue,
      0,
    );

    const deliveryRate =
      totalOrders > 0 ? (deliveredOrders / totalOrders) * 100 : 0;

    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const averageDailyRevenue =
      dailyRevenue.length > 0 ? trackedRevenue / dailyRevenue.length : 0;

    return {
      averageOrderValue,
      deliveryRate,
      averageDailyRevenue,
      trackedOrders,
    };
  }, [dashboardData, dailyRevenue]);

      if (loading && !dashboardData) {
        return <AnalyticsSkeleton />;
      }

  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
          <i className="fa-solid fa-triangle-exclamation text-2xl" />
        </div>

        <h2 className="mt-4 text-xl font-bold text-(--nc-text-primary)">
          Unable to load analytics
        </h2>

        <p className="mt-2 max-w-md text-sm text-(--nc-text-secondary)">
          {error}
        </p>

        <button
          type="button"
          onClick={handleRefresh}
          className="mt-6 rounded-xl bg-(--nc-primary) px-5 py-3 text-sm font-bold text-white transition hover:brightness-110"
        >
          <i className="fa-solid fa-rotate-right mr-2" />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7 p-4 sm:p-6">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-(--nc-primary)">
            Business intelligence
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-(--nc-text-primary) sm:text-3xl">
            Store Analytics
          </h1>

          <p className="mt-2 text-sm text-(--nc-text-secondary)">
            Understand your sales performance and product activity.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          aria-busy={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-(--nc-border-color) bg-(--nc-surface) px-4 py-2.5 text-sm font-semibold text-(--nc-text-primary) transition hover:bg-(--nc-hover-bg) disabled:cursor-not-allowed disabled:opacity-60"
        >
          <i
            className={`fa-solid fa-rotate-right ${
              loading ? "fa-spin" : ""
            }`}
          />

          {loading ? "Refreshing..." : "Refresh Data"}
        </button>
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <InsightCard
          title="Average Order Value"
          value={formatMoney(insights.averageOrderValue)}
          description="Average revenue per recorded order"
          icon="fa-solid fa-basket-shopping"
          accent="var(--nc-primary)"
        />

        <InsightCard
          title="Delivery Rate"
          value={`${insights.deliveryRate.toFixed(1)}%`}
          description="Orders successfully delivered"
          icon="fa-solid fa-truck-fast"
          accent="var(--nc-success)"
        />

        <InsightCard
          title="Average Daily Revenue"
          value={formatMoney(insights.averageDailyRevenue)}
          description="Based on returned daily revenue records"
          icon="fa-solid fa-chart-line"
          accent="#8b5cf6"
        />

        <InsightCard
          title="Tracked Orders"
          value={insights.trackedOrders.toLocaleString("en-US")}
          description="Orders included in daily revenue records"
          icon="fa-solid fa-receipt"
          accent="var(--nc-pending)"
        />
      </div>

      {/* Revenue chart */}
      <SectionCard
        title="Revenue Performance"
        subtitle="Daily revenue from the summary, or the last 30 days of orders"
      >
        {dailyRevenue.length === 0 ? (
          <EmptyChart message="Your API has not returned daily revenue records yet." />
        ) : (
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={dailyRevenue}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="revenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--nc-primary)"
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--nc-primary)"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="var(--nc-border-color)"
                  strokeDasharray="4 4"
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  tick={{ fill: "var(--nc-text-secondary)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fill: "var(--nc-text-secondary)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={75}
                />

                <Tooltip
                  contentStyle={{
                    background: "var(--nc-surface)",
                    border: "1px solid var(--nc-border-color)",
                    borderRadius: "12px",
                    color: "var(--nc-text-primary)",
                  }}
                  formatter={(value, name) => [
                    name === "revenue" ? formatMoney(value) : value,
                    name === "revenue" ? "Revenue" : "Orders",
                  ]}
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--nc-primary)"
                  strokeWidth={3}
                  fill="url(#revenueGradient)"
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </SectionCard>

      {/* Order distribution and top products */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SectionCard
          title="Order Distribution"
          subtitle="How your orders are distributed by status"
        >
          {orderStatuses.length === 0 ? (
            <EmptyChart message="No order status information is available yet." />
          ) : (
            <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-2">
              <div className="h-[230px] min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={orderStatuses}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={90}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {orderStatuses.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={STATUS_COLORS[index % STATUS_COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      contentStyle={{
                        background: "var(--nc-surface)",
                        border: "1px solid var(--nc-border-color)",
                        borderRadius: "12px",
                        color: "var(--nc-text-primary)",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3">
                {orderStatuses.map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            STATUS_COLORS[index % STATUS_COLORS.length],
                        }}
                      />
                      <span className="truncate text-sm text-(--nc-text-secondary)">
                        {item.name}
                      </span>
                    </div>

                    <span className="text-sm font-bold tabular-nums text-(--nc-text-primary)">
                      {item.value.toLocaleString("en-US")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Top Performing Products"
          subtitle="Products ranked by units sold"
        >
          {topProducts.length === 0 ? (
            <EmptyChart message="Your API has not returned top product records yet." />
          ) : (
            <div className="space-y-4">
              {topProducts.slice(0, 5).map((product, index) => (
                <div
                  key={product._id || product.name || index}
                  className="flex items-center gap-3 rounded-xl border border-(--nc-border-color) bg-(--nc-page-bg) p-3 transition hover:border-(--nc-primary)/50"
                >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#BAE6F5] text-base font-extrabold text-[#036B85]">
                  {index + 1}
                </span>

                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name || "Product"}
                      loading="lazy"
                      className="h-12 w-12 shrink-0 rounded-lg border border-(--nc-border-color) bg-(--nc-hover-bg) object-cover"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-(--nc-hover-bg) text-(--nc-text-secondary)">
                      <i className="fa-solid fa-box" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-(--nc-text-primary)">
                      {product.name || "Unnamed product"}
                    </p>
                    <p className="mt-1 text-xs text-(--nc-text-secondary)">
                      {Number(product.totalSold || 0).toLocaleString("en-US")}{" "}
                      units sold
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-extrabold text-(--nc-text-primary)">
                      {formatMoney(product.revenue)}
                    </p>
                    <p className="mt-1 text-[10px] text-(--nc-text-secondary)">
                      Revenue
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

export default Analytics;
