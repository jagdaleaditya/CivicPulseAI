import { useEffect, useState } from "react";
import AdminNavbar from "../components/AdminNavbar";
import AdminSidebar from "../components/AdminSidebar";
import adminApi from "../services/adminApi";
import {
  LayoutDashboard,
  FileWarning,
  CheckCircle2,
  Users,
  Inbox,
  TrendingUp,
} from "lucide-react";

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await adminApi.get("/dashboard");
      setDashboard(res.data);
    } catch (error) {
      console.error("Dashboard Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (status) => {
    const styles = {
      Pending: "bg-yellow-50 text-yellow-700 ring-yellow-600/20",
      "In Progress": "bg-blue-50 text-blue-700 ring-blue-600/20",
      Resolved: "bg-green-50 text-green-700 ring-green-600/20",
      Rejected: "bg-red-50 text-red-700 ring-red-600/20",
    };
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
          styles[status] || "bg-gray-50 text-gray-700 ring-gray-600/20"
        }`}
      >
        {status}
      </span>
    );
  };

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />

      <div className="flex-1">
        <AdminNavbar />

        {/* Page toolbar — sits directly under the navbar, full width */}
        <div className="border-b border-gray-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                Admin Dashboard
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Welcome back! Here's an overview of your civic complaint system.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
              <LayoutDashboard className="h-3.5 w-3.5" />
              {todayLabel}
            </span>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-6 py-8 sm:px-8">
          {loading ? (
            <>
              {/* Loading skeleton — stat cards */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
                  >
                    <div className="h-9 w-9 rounded-lg bg-gray-200" />
                    <div className="mt-5 h-7 w-16 rounded bg-gray-200" />
                    <div className="mt-2 h-3 w-24 rounded bg-gray-200" />
                  </div>
                ))}
              </div>

              {/* Loading skeleton — table */}
              <div className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 px-6 py-4">
                  <div className="h-5 w-40 animate-pulse rounded bg-gray-200" />
                </div>
                <div className="divide-y divide-gray-100">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 px-6 py-4">
                      <div className="h-4 w-10 animate-pulse rounded bg-gray-200" />
                      <div className="h-4 w-48 animate-pulse rounded bg-gray-200" />
                      <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
                      <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Section label */}
              <div className="mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-gray-400" />
                <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Overview
                </h2>
              </div>

              {/* Stat cards */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  icon={LayoutDashboard}
                  label="Total Complaints"
                  value={dashboard?.totalComplaints ?? 0}
                  accent="blue"
                />
                <StatCard
                  icon={FileWarning}
                  label="Pending Complaints"
                  value={dashboard?.pendingComplaints ?? 0}
                  accent="yellow"
                />
                <StatCard
                  icon={CheckCircle2}
                  label="Resolved Complaints"
                  value={dashboard?.resolvedComplaints ?? 0}
                  accent="green"
                />
                <StatCard
                  icon={Users}
                  label="Total Users"
                  value={dashboard?.totalUsers ?? 0}
                  accent="purple"
                />
              </div>

              {/* Section label */}
              <div className="mb-4 mt-10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Inbox className="h-4 w-4 text-gray-400" />
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Activity
                  </h2>
                </div>
              </div>

              {/* Recent complaints */}
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                  <h2 className="text-base font-semibold text-gray-900">
                    Recent Complaints
                  </h2>
                  {dashboard?.recentComplaints?.length > 0 && (
                    <span className="text-xs font-medium text-gray-400">
                      Showing {dashboard.recentComplaints.length} most recent
                    </span>
                  )}
                </div>

                {dashboard?.recentComplaints?.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-sm">
                      <thead className="sticky top-0 bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                            ID
                          </th>
                          <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                            Title
                          </th>
                          <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                            Status
                          </th>
                          <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                            Date
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {dashboard.recentComplaints.map((complaint, idx) => (
                          <tr
                            key={complaint.id}
                            className={`transition-colors hover:bg-gray-50 ${
                              idx % 2 === 1 ? "bg-gray-50/40" : "bg-white"
                            }`}
                          >
                            <td className="px-6 py-4 font-medium text-gray-500">
                              #{complaint.id}
                            </td>
                            <td className="px-6 py-4 font-medium text-gray-900">
                              {complaint.title}
                            </td>
                            <td className="px-6 py-4">
                              {statusBadge(complaint.status)}
                            </td>
                            <td className="px-6 py-4 text-gray-500">
                              {new Date(complaint.created_at).toLocaleDateString(
                                undefined,
                                { year: "numeric", month: "short", day: "numeric" }
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                      <Inbox className="h-6 w-6 text-gray-400" />
                    </div>
                    <p className="mt-4 text-sm font-medium text-gray-900">
                      No complaints found
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      New complaints will show up here as they come in.
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const accentStyles = {
  blue: { icon: "text-blue-600", bg: "bg-blue-50", top: "before:bg-blue-500" },
  yellow: {
    icon: "text-yellow-600",
    bg: "bg-yellow-50",
    top: "before:bg-yellow-500",
  },
  green: {
    icon: "text-green-600",
    bg: "bg-green-50",
    top: "before:bg-green-500",
  },
  purple: {
    icon: "text-purple-600",
    bg: "bg-purple-50",
    top: "before:bg-purple-500",
  },
};

function StatCard({ icon: Icon, label, value, accent }) {
  const styles = accentStyles[accent];

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-sm
        transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md
        before:absolute before:inset-x-0 before:top-0 before:h-1 ${styles.top}`}
    >
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${styles.bg}`}
      >
        <Icon className={`h-5 w-5 ${styles.icon}`} />
      </div>
      <p className="mt-5 text-3xl font-semibold tracking-tight text-gray-900">
        {value}
      </p>
      <p className="mt-1 text-sm text-gray-500">{label}</p>
    </div>
  );
}

export default AdminDashboard;
