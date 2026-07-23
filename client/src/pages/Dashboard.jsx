import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import {
  FilePlus2,
  ListChecks,
  LogOut,
  ClipboardList,
  Clock,
  Loader2,
  CheckCircle2,
} from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState({
    stats: {
      total: 0,
      pending: 0,
      inProgress: 0,
      resolved: 0,
    },
    recentComplaints: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get("/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setDashboard(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const statusStyles = {
    Pending: "bg-yellow-500/15 text-yellow-300",
    "In Progress": "bg-blue-500/15 text-blue-300",
    Resolved: "bg-green-500/15 text-green-300",
    Rejected: "bg-red-500/15 text-red-300",
  };

  if (loading) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-slate-950">
        <p className="text-sm text-slate-400">Loading Dashboard...</p>
      </section>
    );
  }

  return (
    <section className="relative min-h-screen overflow-hidden bg-slate-950 px-6 py-16">
      <div className="pointer-events-none absolute -top-40 left-1/4 h-[30rem] w-[30rem] rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/3 right-0 h-[24rem] w-[24rem] rounded-full bg-cyan-500/10 blur-[100px]" />

      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              CivicPulse <span className="text-blue-400">AI</span> Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Overview of your civic complaints.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate("/create-complaint")}
              className="inline-flex items-center gap-2 rounded-full bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white
                shadow-lg shadow-blue-500/25 transition-all duration-200 hover:bg-blue-400 hover:shadow-blue-400/30 active:scale-[0.97]"
            >
              <FilePlus2 className="h-4 w-4" />
              Create Complaint
            </button>

            <button
              onClick={() => navigate("/my-complaints")}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold
                text-slate-200 transition-all duration-200 hover:border-white/30 hover:bg-white/5"
            >
              <ListChecks className="h-4 w-4" />
              My Complaints
            </button>

            <button
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-2.5 text-sm font-semibold
                text-slate-400 transition-all duration-200 hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            icon={ClipboardList}
            title="Total"
            value={dashboard.stats.total}
          />
          <StatCard
            icon={Clock}
            title="Pending"
            value={dashboard.stats.pending}
          />
          <StatCard
            icon={Loader2}
            title="In Progress"
            value={dashboard.stats.inProgress}
          />
          <StatCard
            icon={CheckCircle2}
            title="Resolved"
            value={dashboard.stats.resolved}
          />
        </div>

        {/* Recent complaints */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl sm:p-7">
          <h2 className="text-lg font-semibold text-white">
            Recent Complaints
          </h2>

          {dashboard.recentComplaints.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">
              No complaints found.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-500">
                    <th className="pb-3 pr-4 font-medium">Title</th>
                    <th className="pb-3 pr-4 font-medium">Category</th>
                    <th className="pb-3 pr-4 font-medium">Status</th>
                    <th className="pb-3 pr-4 font-medium">Priority</th>
                    <th className="pb-3 font-medium">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {dashboard.recentComplaints.map((complaint) => (
                    <tr
                      key={complaint.id}
                      className="border-b border-white/5 text-slate-300 transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="py-3.5 pr-4 font-medium text-white">
                        {complaint.title}
                      </td>
                      <td className="py-3.5 pr-4 capitalize text-slate-400">
                        {complaint.category?.replace("_", " ")}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            statusStyles[complaint.status] ||
                            "bg-slate-500/15 text-slate-300"
                          }`}
                        >
                          {complaint.status}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-slate-400">
                        {complaint.priority}
                      </td>
                      <td className="py-3.5 text-slate-400">
                        {new Date(complaint.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function StatCard({ icon: Icon, title, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 ring-1 ring-blue-400/20">
        <Icon className="h-4 w-4 text-blue-300" />
      </div>
      <p className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {value}
      </p>
      <p className="mt-1 text-sm text-slate-400">{title}</p>
    </div>
  );
}

export default Dashboard;
