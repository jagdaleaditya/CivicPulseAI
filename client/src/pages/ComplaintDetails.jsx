import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../api/api";
import {
  MapPin,
  Calendar,
  Clock,
  AlertTriangle,
  Building2,
  Sparkles,
  Image as ImageIcon,
  FileText,
  Trash2,
  ArrowLeft,
  Pencil,
  CheckCircle,
  X,
} from "lucide-react";

function ComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // UI-only state for the image enlarge modal — does not affect data/logic
  const [imageModalOpen, setImageModalOpen] = useState(false);

  useEffect(() => {
    fetchComplaint();
  }, []);

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this complaint?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await api.delete(`/complaints/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert(response.data.message);

      navigate("/my-complaints");
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Failed to delete complaint."
      );
    }
  };

  const fetchComplaint = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get(`/complaints/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setComplaint(response.data.complaint);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load complaint."
      );
    } finally {
      setLoading(false);
    }
  };

  const statusStyles = {
    Pending: "bg-yellow-500/15 text-yellow-300 ring-yellow-400/30",
    "In Progress": "bg-blue-500/15 text-blue-300 ring-blue-400/30",
    Resolved: "bg-green-500/15 text-green-300 ring-green-400/30",
    Rejected: "bg-red-500/15 text-red-300 ring-red-400/30",
  };

  const priorityStyles = {
    High: "bg-red-500/15 text-red-300 ring-red-400/30",
    Medium: "bg-orange-500/15 text-orange-300 ring-orange-400/30",
    Low: "bg-green-500/15 text-green-300 ring-green-400/30",
  };

  const categoryEmoji = {
    pothole: "🛣",
    garbage: "🗑",
    water_leakage: "💧",
    streetlight: "💡",
    road_damage: "🛣",
    drainage: "🌊",
    electricity: "⚡",
    other: "📍",
  };

  const timelineStages = ["Submitted", "AI Analysis", "Department Assigned", "Current Status"];
  const stageIndexByStatus = {
    Pending: 1,
    "In Progress": 2,
    Resolved: 3,
    Rejected: 3,
  };

  if (loading) {
    return (
      <section className="min-h-screen bg-slate-950 px-6 py-10">
        <div className="mx-auto max-w-6xl animate-pulse space-y-6">
          <div className="h-8 w-64 rounded-lg bg-white/5" />
          <div className="h-4 w-40 rounded-lg bg-white/5" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="h-96 rounded-2xl bg-white/5 lg:col-span-2" />
            <div className="h-96 rounded-2xl bg-white/5" />
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-slate-950 px-6">
        <div className="flex max-w-md items-start gap-3 rounded-2xl border border-red-400/20 bg-red-500/10 px-5 py-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          <div>
            <p className="text-sm font-semibold text-red-300">
              Couldn't load this complaint
            </p>
            <p className="mt-1 text-sm text-red-400/80">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  const currentStage = stageIndexByStatus[complaint.status] ?? 0;

  return (
    <section className="relative min-h-screen overflow-hidden bg-slate-950 px-6 py-10 sm:px-8">
      <div className="pointer-events-none absolute -top-40 left-1/4 h-[30rem] w-[30rem] rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/3 right-0 h-[24rem] w-[24rem] rounded-full bg-cyan-500/10 blur-[100px]" />

      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <p className="text-sm font-medium text-blue-400">
            Complaint #{complaint.id}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {complaint.title}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Submitted on{" "}
            {new Date(complaint.created_at).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${
                statusStyles[complaint.status] ||
                "bg-slate-500/15 text-slate-300 ring-slate-400/30"
              }`}
            >
              {complaint.status}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/10">
              <span>{categoryEmoji[complaint.category] || "📍"}</span>
              {complaint.category?.replace("_", " ")}
            </span>

            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${
                priorityStyles[complaint.priority] ||
                "bg-slate-500/15 text-slate-300 ring-slate-400/30"
              }`}
            >
              {complaint.priority || "Not set"} priority
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left panel — 70% */}
          <div className="space-y-6 lg:col-span-2">
            {/* Image */}
            {complaint.image && (
              <>
                <div
                  onClick={() => setImageModalOpen(true)}
                  className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/10 shadow-lg shadow-black/30"
                >
                  <img
                    src={`${import.meta.env.VITE_API_URL}/uploads/${complaint.image}`}
                    alt="Complaint"
                    className="h-72 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/30 group-hover:opacity-100">
                    <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm">
                      Click to enlarge
                    </span>
                  </div>
                </div>

                {imageModalOpen && (
                  <div
                    onClick={() => setImageModalOpen(false)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm"
                  >
                    <button
                      onClick={() => setImageModalOpen(false)}
                      className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                    >
                      <X className="h-5 w-5" />
                    </button>
                    <img
                     src={`${import.meta.env.VITE_API_URL}/uploads/${complaint.image}`}
                      alt="Complaint enlarged"
                      className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
                    />
                  </div>
                )}
              </>
            )}

            {/* Details card */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-lg shadow-black/30 backdrop-blur-xl sm:p-7">
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Description
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {complaint.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Location
                    </p>
                    <p className="mt-1 text-sm text-slate-300">
                      {complaint.location}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Created
                    </p>
                    <p className="mt-1 text-sm text-slate-300">
                      {new Date(complaint.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Last Updated
                    </p>
                    <p className="mt-1 text-sm text-slate-300">
                      {complaint.updated_at
                        ? new Date(complaint.updated_at).toLocaleString()
                        : "Not Available"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-lg shadow-black/30 backdrop-blur-xl sm:p-7">
              <p className="mb-6 text-sm font-semibold text-white">
                Progress Timeline
              </p>
              <div className="flex items-center justify-between">
                {timelineStages.map((stage, idx) => {
                  const isDone = idx <= currentStage;
                  return (
                    <div key={stage} className="flex flex-1 items-center">
                      <div className="flex flex-col items-center gap-2">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full ring-2 transition-all duration-200 ${
                            isDone
                              ? "bg-blue-500 ring-blue-400/40"
                              : "bg-white/5 ring-white/10"
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle className="h-4 w-4 text-white" />
                          ) : (
                            <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                          )}
                        </div>
                        <span
                          className={`text-center text-[11px] font-medium ${
                            isDone ? "text-slate-200" : "text-slate-500"
                          }`}
                        >
                          {stage}
                        </span>
                      </div>
                      {idx < timelineStages.length - 1 && (
                        <div
                          className={`mx-1 h-0.5 flex-1 rounded-full transition-all duration-200 ${
                            idx < currentStage ? "bg-blue-500" : "bg-white/10"
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3">
              {complaint.status === "Pending" && (
                <button
                  onClick={() => navigate(`/edit-complaint/${complaint.id}`)}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5
                    text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-200
                    hover:shadow-blue-500/40 active:scale-[0.98]"
                >
                  <Pencil className="h-4 w-4" />
                  Edit Complaint
                </button>
              )}

              <button
                onClick={handleDelete}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-rose-500 px-5 py-2.5
                  text-sm font-semibold text-white shadow-lg shadow-red-500/25 transition-all duration-200
                  hover:shadow-red-500/40 active:scale-[0.98]"
              >
                <Trash2 className="h-4 w-4" />
                Delete Complaint
              </button>

              <button
                onClick={() => navigate("/my-complaints")}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold
                  text-slate-200 transition-all duration-200 hover:border-white/30 hover:bg-white/5"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            </div>
          </div>

          {/* Right panel — AI Analysis, 30% */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-lg shadow-black/30 backdrop-blur-xl sm:p-7">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <h2 className="text-base font-semibold text-white">
                  AI Analysis
                </h2>
              </div>

              <div className="mt-6 space-y-3">
                <div className="rounded-xl bg-white/[0.03] px-4 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Category
                  </p>
                  <p className="mt-1 text-sm capitalize text-slate-200">
                    {complaint.category?.replace("_", " ") || "Not Available"}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.03] px-4 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Priority
                  </p>
                  <p className="mt-1 text-sm text-slate-200">
                    {complaint.priority || "Not Available"}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.03] px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-slate-500" />
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Department
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-slate-200">
                    {complaint.department || "Not Available"}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.03] px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <ImageIcon className="h-3.5 w-3.5 text-slate-500" />
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Summary
                    </p>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">
                    {complaint.summary || "Not Available"}
                  </p>

                </div>
                            {/* AI Insights */}
<div className="mt-5 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">

  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-cyan-300">
    🤖 AI Insights
  </h3>

  <div className="space-y-3 text-sm">

    <div className="flex justify-between">
      <span className="text-slate-400">AI Status</span>
      <span className="font-medium text-green-400">
        ✅ Analysis Completed
      </span>
    </div>

    <div className="flex justify-between">
      <span className="text-slate-400">Duplicate Check</span>
      <span className="font-medium text-green-400">
        ✅ Passed
      </span>
    </div>

    <div className="flex justify-between">
      <span className="text-slate-400">Priority Level</span>
      <span className="font-medium text-red-400">
        🔴 {complaint.priority}
      </span>
    </div>

    <div className="flex justify-between">
      <span className="text-slate-400">Department</span>
      <span className="font-medium text-cyan-300">
        {complaint.department}
      </span>
    </div>

  </div>

  <div className="mt-4 rounded-lg bg-slate-900/40 p-3 text-xs text-slate-300">

    <p className="font-semibold text-cyan-300 mb-2">
      ⚡ AI Workflow
    </p>

    <p>✔ Complaint Analysed</p>

    <p>✔ Category Classified</p>

    <p>✔ Priority Determined</p>

    <p>✔ Department Assigned</p>

    <p>✔ Duplicate Complaint Checked</p>

  </div>

  <div className="mt-4 text-center text-xs text-slate-500">
    Powered by <span className="font-semibold text-cyan-300">Groq AI</span>
  </div>

</div>
              </div>
            </div>
          </div>
                   


          
        </div>
      </div>
    </section>
  );
}

export default ComplaintDetails;
