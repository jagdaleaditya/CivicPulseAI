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
      dot: "bg-amber-500",
      pill: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200",
    },
    "in progress": {
      label: "In Progress",
      dot: "bg-blue-600",
      pill: "bg-blue-50 text-blue-800 ring-1 ring-inset ring-blue-200",
    },
    resolved: {
      label: "Resolved",
      dot: "bg-emerald-600",
      pill: "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200",
    },
  };

  const priorityMeta = {
    high: {
      label: "High",
      pill: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200",
      tab: "bg-rose-500",
    },
    medium: {
      label: "Medium",
      pill: "bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200",
      tab: "bg-orange-400",
    },
    low: {
      label: "Low",
      pill: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
      tab: "bg-emerald-500",
    },
  };

  const getStatusMeta = (status) =>
    statusMeta[normalize(status)] || {
      label: status || "Unknown",
      dot: "bg-slate-400",
      pill: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200",
    };

  const getPriorityMeta = (priority) =>
    priorityMeta[normalize(priority)] || {
      label: priority || "—",
      pill: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200",
      tab: "bg-slate-300",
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
      <div className="min-h-screen bg-[#F5F3EE] px-4 py-10 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <div className="h-9 w-64 animate-pulse rounded-md bg-slate-200" />
            <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded-md bg-slate-200" />
          </div>

          <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-xl border border-[#E4E1D8] bg-white"
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl border border-[#E4E1D8] bg-white"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F5F3EE]">
      {/* Ambient background shapes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-300/20 blur-3xl" />
        <div className="absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-amber-300/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-emerald-300/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-1">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#16202E] sm:text-4xl">
            My Complaints
          </h1>
          <p className="text-sm text-slate-500 sm:text-base">
            Track the status of all your reported civic issues.
          </p>
        </div>

        {/* Error alert */}
        {error && (
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" />
            <div>
              <p className="font-medium">Something went wrong</p>
              <p className="text-sm text-rose-700">{error}</p>
            </div>
          </div>
        )}

        {/* Stat ledger cards */}
        <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatTile
            icon={<ClipboardList className="h-4 w-4" />}
            label="Total Complaints"
            value={totalCount}
            accent="text-[#16202E]"
          />
          <StatTile
            icon={<Clock3 className="h-4 w-4" />}
            label="Pending"
            value={pendingCount}
            accent="text-amber-600"
          />
          <StatTile
            icon={<Hammer className="h-4 w-4" />}
            label="In Progress"
            value={inProgressCount}
            accent="text-blue-700"
          />
          <StatTile
            icon={<CheckCircle className="h-4 w-4" />}
            label="Resolved"
            value={resolvedCount}
            accent="text-emerald-700"
          />
        </div>

        {/* Search + filters */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title, category, or location"
              className="w-full rounded-lg border border-[#E4E1D8] bg-white py-2.5 pl-10 pr-4 text-sm text-[#16202E] placeholder:text-slate-400 shadow-sm outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  statusFilter === f.key
                    ? "bg-[#16202E] text-white shadow-sm"
                    : "bg-white text-slate-600 ring-1 ring-inset ring-[#E4E1D8] hover:bg-slate-50"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Empty state */}
        {complaints.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8D4C8] bg-white/60 px-6 py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <ClipboardList className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-[#16202E]">
              No complaints yet
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Looks like you haven't submitted any complaints yet.
            </p>
            <button
              onClick={() => navigate("/complaint/new")}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:shadow-md hover:brightness-105"
            >
              <PlusCircle className="h-4 w-4" />
              Create Complaint
            </button>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8D4C8] bg-white/60 px-6 py-16 text-center">
            <Search className="mb-3 h-8 w-8 text-slate-400" />
            <h3 className="text-base font-semibold text-[#16202E]">
              No matching complaints
            </h3>
            <p className="mt-1 text-sm text-slate-500">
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
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E4E1D8] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* priority tab */}
                  <div className={`absolute left-0 top-0 h-full w-1 ${priority.tab}`} />

                  <div className="flex flex-col gap-4 p-5 pl-6">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-[11px] tracking-wide text-slate-400">
                          {ticketId(complaint.id)}
                        </span>
                        <h2 className="mt-0.5 line-clamp-2 text-base font-semibold leading-snug text-[#16202E]">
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
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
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
                      <div className="aspect-video w-full overflow-hidden rounded-xl bg-slate-100">
                        <img
                          src={`http://localhost:5000/uploads/${complaint.image}`}
                          alt="Complaint"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-slate-300">
                        <ImageOff className="h-6 w-6" />
                      </div>
                    )}

                    {/* Body */}
                    <div className="space-y-2 text-sm text-slate-600">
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
                  <div className="mt-auto border-t border-[#E4E1D8] p-4 pl-6">
                    <button
                      onClick={() => navigate(`/complaint/${complaint.id}`)}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:shadow-md hover:brightness-105"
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
    <div className="rounded-xl border border-[#E4E1D8] bg-white px-4 py-4 shadow-sm">
      <div className="flex items-center gap-1.5 text-slate-400">
        {icon}
        <span className="text-[11px] font-medium uppercase tracking-wide">
          {label}
        </span>
      </div>
      <p className={`mt-2 font-serif text-2xl font-semibold ${accent}`}>
        {value}
      </p>
    </div>
  );
}

export default MyComplaints;
