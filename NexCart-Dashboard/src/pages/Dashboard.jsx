import { useCallback, useEffect, useState } from "react";

import { getAdminDashboard } from "../api/orders";
import DashboardSkeleton from "../components/common/skeletons/DashboardSkeleton";

import DashboardHeader from "../components/dashboard/DashboardHeader";
import DashboardStats from "../components/dashboard/DashboardStats";
import RevenueOverview from "../components/dashboard/RevenueOverview";
import OrdersStatusChart from "../components/dashboard/OrdersStatusChart";
import TopProducts from "../components/dashboard/TopProducts";
import RecentOrders from "../components/dashboard/RecentOrders";

function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchDashboard = useCallback(async () => {
    try {
    const response = await getAdminDashboard();

      const data =
        response?.dashboard ??
        response?.data?.dashboard ??
        response?.data ??
        response;

      if (!data || !data.orders) {
        throw new Error("Invalid dashboard response.");
      }

      setDashboardData(data);
      setRefreshKey((previous) => previous + 1);
    } catch (err) {
      console.error("Dashboard API error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong while loading dashboard data.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

    const handleRefresh = () => {
      if (loading) return;
      setLoading(true);
      setError("");
      fetchDashboard();
    };

    useEffect(() => {
      const timeoutId = setTimeout(() => {
        fetchDashboard();
      }, 0);

      return () => clearTimeout(timeoutId);
    }, [fetchDashboard]);

  if (loading && !dashboardData) {
    return <DashboardSkeleton />;
  }

  if (error && !dashboardData) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 text-red-500">
          <i className="fa-solid fa-triangle-exclamation text-2xl" />
        </div>

        <h2 className="text-xl font-bold text-(--nc-text-primary)">
          Unable to load dashboard
        </h2>

        <p className="mt-2 max-w-md text-sm text-(--nc-text-secondary)">
          {error}
        </p>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="mt-6 rounded-lg bg-(--nc-primary) px-5 py-2.5 font-semibold text-white transition hover:bg-(--nc-primary-hover) disabled:cursor-not-allowed disabled:opacity-60"
        >
          <i className="fa-solid fa-rotate-right mr-2" />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="relative space-y-6 p-4 sm:p-6">
      <DashboardHeader onRefresh={handleRefresh} loading={loading} />

      <DashboardStats data={dashboardData} />

      <RevenueOverview refreshKey={refreshKey} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <OrdersStatusChart ordersByStatus={dashboardData.ordersByStatus} />

        <TopProducts products={dashboardData.topProducts} />
      </div>

      <RecentOrders orders={dashboardData.recentOrders} />

      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-500">
          <i className="fa-solid fa-circle-exclamation mr-2" />
          {error}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
