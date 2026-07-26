import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import {
  Search,
  MapPin,
  Calendar,
  Tag,
  Clock3,
  Eye,
  Image as ImageIcon,
  AlertTriangle,
  CheckCircle,
  Loader2,
  ClipboardList,
  Hammer,
  ArrowRight,
  PlusCircle,
  ImageOff,
} from "lucide-react";

function MyComplaints() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get("/complaints/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setComplaints(response.data.complaints);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------- UI-only helpers (no business logic changes) ----------

  const normalize = (val) => (val || "").toString().trim().toLowerCase();

  const statusMeta = {
    pending: {
      label: "Pending",
      dot: "bg-yellow-400",
      pill: "bg-yellow-500/15 text-yellow-300 ring-1 ring-inset ring-yellow-400/30",
    },
    "in progress": {
      label: "In Progress",
      dot: "bg-blue-400",
      pill: "bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-400/30",
    },
    resolved: {
      label: "Resolved",
      dot: "bg-green-400",
      pill: "bg-green-500/15 text-green-300 ring-1 ring-inset ring-green-400/30",
    },
  };

  const priorityMeta = {
    high: {
      label: "High",
      pill: "bg-red-500/15 text-red-300 ring-1 ring-inset ring-red-400/30",
      tab: "bg-red-500",
    },
    medium: {
      label: "Medium",
      pill: "bg-orange-500/15 text-orange-300 ring-1 ring-inset ring-orange-400/30",
      tab: "bg-orange-400",
    },
    low: {
      label: "Low",
      pill: "bg-green-500/15 text-green-300 ring-1 ring-inset ring-green-400/30",
      tab: "bg-green-500",
    },
  };

  const getStatusMeta = (status) =>
    statusMeta[normalize(status)] || {
      label: status || "Unknown",
      dot: "bg-slate-500",
      pill: "bg-slate-500/15 text-slate-300 ring-1 ring-inset ring-slate-400/30",
    };

  const getPriorityMeta = (priority) =>
    priorityMeta[normalize(priority)] || {
      label: priority || "—",
      pill: "bg-slate-500/15 text-slate-300 ring-1 ring-inset ring-slate-400/30",
      tab: "bg-slate-500",
    };

  const totalCount = complaints.length;
  const pendingCount = complaints.filter(
    (c) => normalize(c.status) === "pending"
  ).length;
  const inProgressCount = complaints.filter(
    (c) => normalize(c.status) === "in progress"
  ).length;
  const resolvedCount = complaints.filter(
    (c) => normalize(c.status) === "resolved"
  ).length;

  const filters = [
    { key: "All", label: "All" },
    { key: "Pending", label: "Pending" },
    { key: "In Progress", label: "In Progress" },
    { key: "Resolved", label: "Resolved" },
  ];

  const filteredComplaints = complaints.filter((c) => {
    const matchesStatus =
      statusFilter === "All" || normalize(c.status) === normalize(statusFilter);

    const term = normalize(searchTerm);
    const matchesSearch =
      term === "" ||
      normalize(c.title).includes(term) ||
      normalize(c.category).includes(term) ||
      normalize(c.location).includes(term);

    return matchesStatus && matchesSearch;
  });

  const ticketId = (id) => `#${String(id).padStart(5, "0")}`;

  // ---------- Loading skeleton ----------
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 px-4 py-10 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <div className="h-9 w-64 animate-pulse rounded-md bg-white/5" />
            <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded-md bg-white/5" />
          </div>

          <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-xl border border-white/10 bg-white/[0.03]"
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-600/20 blur-[100px]" />
        <div className="absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-blue-500/10 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            My Complaints
          </h1>
          <p className="text-sm text-slate-400 sm:text-base">
            Track the status of all your reported civic issues.
          </p>
        </div>

        {/* Error alert */}
        {error && (
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-red-300">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" />
            <div>
              <p className="font-medium">Something went wrong</p>
              <p className="text-sm text-red-400/80">{error}</p>
            </div>
          </div>
        )}

        {/* Stat cards */}
        <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatTile
            icon={<ClipboardList className="h-4 w-4" />}
            label="Total Complaints"
            value={totalCount}
            accent="text-white"
          />
          <StatTile
            icon={<Clock3 className="h-4 w-4" />}
            label="Pending"
            value={pendingCount}
            accent="text-yellow-300"
          />
          <StatTile
            icon={<Hammer className="h-4 w-4" />}
            label="In Progress"
            value={inProgressCount}
            accent="text-blue-300"
          />
          <StatTile
            icon={<CheckCircle className="h-4 w-4" />}
            label="Resolved"
            value={resolvedCount}
            accent="text-green-300"
          />
        </div>

        {/* Search + filters */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title, category, or location"
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-2.5 pl-10 pr-4 text-sm text-white
                placeholder-slate-500 shadow-sm outline-none transition-all duration-200
                focus:border-blue-400/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-blue-400/20"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                  statusFilter === f.key
                    ? "bg-blue-500 text-white shadow-sm shadow-blue-500/30"
                    : "bg-white/[0.03] text-slate-400 ring-1 ring-inset ring-white/10 hover:bg-white/[0.06] hover:text-slate-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Empty state */}
        {complaints.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/5">
              <ClipboardList className="h-8 w-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-semibold text-white">
              No complaints yet
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-400">
              Looks like you haven't submitted any complaints yet.
            </p>
            <button
              onClick={() => navigate("/create-complaint")}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5
                text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-200 hover:shadow-blue-500/40"
            >
              <PlusCircle className="h-4 w-4" />
              Create Complaint
            </button>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center">
            <Search className="mb-3 h-8 w-8 text-slate-500" />
            <h3 className="text-base font-semibold text-white">
              No matching complaints
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Try a different search term or filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredComplaints.map((complaint) => {
              const status = getStatusMeta(complaint.status);
              const priority = getPriorityMeta(complaint.priority);

              return (
                <div
                  key={complaint.id}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]
                    shadow-lg shadow-black/20 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/30"
                >
                  {/* priority tab */}
                  <div className={`absolute left-0 top-0 h-full w-1 ${priority.tab}`} />

                  <div className="flex flex-col gap-4 p-5 pl-6">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-[11px] tracking-wide text-slate-500">
                          {ticketId(complaint.id)}
                        </span>
                        <h2 className="mt-0.5 line-clamp-2 text-base font-semibold leading-snug text-white">
                          {complaint.title}
                        </h2>
                      </div>
                      <span
                        className={`flex-shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${status.pill}`}
                      >
                        <span
                          className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle ${status.dot}`}
                        />
                        {status.label}
                      </span>
                    </div>

                    {/* badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300">
                        <Tag className="h-3 w-3" />
                        {complaint.category}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${priority.pill}`}
                      >
                        {priority.label} priority
                      </span>
                    </div>

                    {/* Image */}
                    {complaint.image ? (
                      <div className="aspect-video w-full overflow-hidden rounded-xl bg-white/5">
                        <img
                          src={`${import.meta.env.VITE_API_URL}/uploads/${complaint.image}`}
                          alt="Complaint"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] text-slate-600">
                        <ImageOff className="h-6 w-6" />
                      </div>
                    )}

                    {/* Body */}
                    <div className="space-y-2 text-sm text-slate-400">
                      <p className="line-clamp-3">{complaint.description}</p>

                      <div className="flex items-center gap-2 text-slate-500">
                        <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="truncate">{complaint.location}</span>
                      </div>

                      <div className="flex items-center gap-2 text-slate-500">
                        <Calendar className="h-3.5 w-3.5 flex-shrink-0" />
                        <span>
                          {new Date(complaint.created_at).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="mt-auto border-t border-white/10 p-4 pl-6">
                    <button
                      onClick={() => navigate(`/complaint/${complaint.id}`)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500
                        py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all duration-200
                        hover:shadow-blue-500/40"
                    >
                      <Eye className="h-4 w-4" />
                      View Details
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatTile({ icon, label, value, accent }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-4 shadow-sm backdrop-blur-xl">
      <div className="flex items-center gap-1.5 text-slate-500">
        {icon}
        <span className="text-[11px] font-medium uppercase tracking-wide">
          {label}
        </span>
      </div>
      <p className={`mt-2 text-2xl font-semibold tracking-tight ${accent}`}>
        {value}
      </p>
    </div>
  );
}

export default MyComplaints;
