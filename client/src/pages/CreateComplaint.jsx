import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import LocationPicker from "../components/LocationPicker";
import api from "../api/api";
import {
  Upload,
  MapPin,
  FileText,
  Image as ImageIcon,
  Sparkles,
  Brain,
  CheckCircle,
  Loader2,
  AlertTriangle,
  X,
  ClipboardList,
  Zap,
  Building2,
  Search,
  Bot,
  Clock,
} from "lucide-react";

function CreateComplaint() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    image: null,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // UI-only state — image preview + drag state. Does not affect formData / business logic.
  const [imagePreview, setImagePreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (formData.image) {
      const url = URL.createObjectURL(formData.image);
      setImagePreview(url);
      return () => URL.revokeObjectURL(url);
    }
    setImagePreview(null);
  }, [formData.image]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // UI-only helper: clears the selected image via the existing state setter.
  const handleRemoveImage = () => {
    setFormData((prev) => ({
      ...prev,
      image: null,
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // UI-only helpers for drag & drop — reuse the same setFormData setter as handleChange.
  const handleDragOver = (e) => {
    e.preventDefault();
    if (!loading) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (loading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        image: file,
      }));
    }
  };
const handleLocationSelect = (address) => {
  setFormData((prev) => ({
    ...prev,
    location: address,
  }));
};
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");



    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login first.");
      return;
    }

    const data = new FormData();

    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("location", formData.location);

    if (formData.image) {
      data.append("image", formData.image);
    }

    try {
      setLoading(true);

      const response = await api.post("/complaints", data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert(
  `${response.data.message}

AI Analysis

Category: ${response.data.aiAnalysis.category}

Priority: ${response.data.aiAnalysis.priority}`
);

navigate("/my-complaints");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to submit complaint."
      );
    } finally {
      setLoading(false);
    }
  };

  const aiFeatures = [
    {
      icon: Brain,
      title: "AI Category Detection",
      description: "Reads your report and sorts it into the right issue category automatically.",
      accent: "from-cyan-400 to-blue-500",
    },
    {
      icon: Zap,
      title: "Smart Priority Analysis",
      description: "Urgency is scored instantly so critical issues rise to the top of the queue.",
      accent: "from-violet-400 to-fuchsia-500",
    },
    {
      icon: Building2,
      title: "Department Assignment",
      description: "Matched to the department best equipped to act on your complaint.",
      accent: "from-blue-400 to-indigo-500",
    },
    {
      icon: FileText,
      title: "AI Summary",
      description: "A concise summary is generated to speed up review and response time.",
      accent: "from-emerald-400 to-cyan-500",
    },
    {
      icon: Search,
      title: "Duplicate Detection",
      description: "Similar existing reports are flagged to avoid redundant work.",
      accent: "from-fuchsia-400 to-purple-500",
    },
  ];

  const stats = [
    { icon: Zap, label: "AI Accuracy", value: "98%" },
    { icon: Building2, label: "Departments", value: "15+" },
    { icon: Clock, label: "Processing", value: "2 sec" },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05060f] text-slate-100">
      <style>{`
        @keyframes float-slow {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(20px, -30px) scale(1.05); }
        }
        @keyframes float-slower {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-30px, 20px) scale(1.08); }
        }
        @keyframes border-glow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @keyframes card-drift {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .animate-float-slow { animation: float-slow 12s ease-in-out infinite; }
        .animate-float-slower { animation: float-slower 16s ease-in-out infinite; }
        .animate-border-glow { animation: border-glow 3s ease-in-out infinite; }
        .animate-card-drift { animation: card-drift 6s ease-in-out infinite; }
        .bg-grid {
          background-image:
            linear-gradient(to right, rgba(148,163,255,0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(148,163,255,0.06) 1px, transparent 1px);
          background-size: 44px 44px;
        }
      `}</style>

      {/* Background layers */}
      <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,#000_40%,transparent_100%)]" />
      <div className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] animate-float-slow rounded-full bg-blue-600/30 blur-[110px]" />
      <div className="pointer-events-none absolute right-[-10rem] top-10 h-[26rem] w-[26rem] animate-float-slower rounded-full bg-purple-600/30 blur-[110px]" />
      <div className="pointer-events-none absolute bottom-[-12rem] left-1/3 h-[26rem] w-[26rem] animate-float-slow rounded-full bg-cyan-500/20 blur-[120px]" />

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {/* Hero */}
        <div className="mb-10 flex flex-col items-center text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1.5 shadow-[0_0_20px_rgba(34,211,238,0.25)]">
            <Bot className="h-4 w-4 text-cyan-300" />
            <span className="text-xs font-medium tracking-wide text-cyan-200">
              AI Complaint Assistant
            </span>
          </div>

          <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Report civic issues{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-blue-300 to-purple-300 bg-clip-text text-transparent">
              intelligently
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-sm text-slate-400 sm:text-base">
            Our AI automatically detects category, priority, department, and generates
            a summary — the moment you submit.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {["Category", "Priority", "Department", "Summary"].map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 backdrop-blur-sm"
              >
                <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="animate-card-drift rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-center shadow-[0_0_25px_rgba(56,189,248,0.06)] backdrop-blur-xl transition-all hover:border-cyan-400/30 hover:bg-white/[0.06]"
              >
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/20 to-blue-500/20">
                  <Icon className="h-5 w-5 text-cyan-300" />
                </div>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="mt-1 text-xs text-slate-400">{stat.label}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-8">
          {/* LEFT: Form — ~65% */}
          <div className="lg:col-span-3">
            <div className="relative rounded-2xl bg-gradient-to-b from-white/15 via-white/5 to-transparent p-[1px] shadow-2xl">
              <div className="rounded-2xl border border-white/10 bg-[#0b0d1c]/80 p-6 backdrop-blur-2xl sm:p-8">
                {error && (
                  <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-500/10 p-4">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                    <p className="text-sm font-medium text-red-300">{error}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Title */}
                  <div>
                    <label
                      htmlFor="title"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-300"
                    >
                      <FileText className="h-4 w-4 text-cyan-400" />
                      Complaint Title
                    </label>
                    <input
                      id="title"
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      placeholder="e.g. Broken streetlight on 5th Avenue"
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-white placeholder:text-slate-500 shadow-inner transition-all focus:border-cyan-400/60 focus:outline-none focus:ring-4 focus:ring-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label
                      htmlFor="description"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-300"
                    >
                      <ClipboardList className="h-4 w-4 text-cyan-400" />
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      disabled={loading}
                      rows={7}
                      placeholder="Describe the issue in detail — what's happening, since when, and anything else that might help resolve it faster."
                      className="w-full resize-y rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-white placeholder:text-slate-500 shadow-inner transition-all focus:border-cyan-400/60 focus:outline-none focus:ring-4 focus:ring-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>

                  {/* Location */}
                  <div>
                    <label
                      htmlFor="location"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-300"
                    >
                      <MapPin className="h-4 w-4 text-cyan-400" />
                      Location
                    </label>
                    <input
                      id="location"
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      placeholder="e.g. Near City Park, Main Street"
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-white placeholder:text-slate-500 shadow-inner transition-all focus:border-cyan-400/60 focus:outline-none focus:ring-4 focus:ring-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <div className="mt-5">
  <LocationPicker setLocation={handleLocationSelect} />
</div>
                  </div>

                  {/* Image upload — drag & drop */}
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-300">
                      <ImageIcon className="h-4 w-4 text-cyan-400" />
                      Upload Image
                    </label>

                    {!imagePreview ? (
                      <label
                        htmlFor="image"
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`group relative flex flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border-2 border-dashed px-6 py-12 text-center transition-all ${
                          isDragging
                            ? "border-cyan-400 bg-cyan-400/10"
                            : "border-white/15 bg-white/[0.03] hover:border-cyan-400/50 hover:bg-white/[0.05]"
                        } ${loading ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
                      >
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-cyan-500/0 via-cyan-500/5 to-purple-500/0 opacity-0 transition-opacity group-hover:opacity-100" />
                        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/20 to-purple-500/20 shadow-[0_0_25px_rgba(56,189,248,0.15)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105">
                          <Upload className="h-6 w-6 text-cyan-300" />
                        </div>
                        <p className="relative text-sm font-medium text-slate-200">
                          Drag &amp; drop an image, or{" "}
                          <span className="text-cyan-300">browse</span>
                        </p>
                        <p className="relative text-xs text-slate-500">
                          PNG or JPG, up to a few MB
                        </p>
                        <input
                          id="image"
                          ref={fileInputRef}
                          type="file"
                          name="image"
                          accept="image/*"
                          onChange={handleChange}
                          disabled={loading}
                          className="hidden"
                        />
                      </label>
                    ) : (
                      <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                        <img
                          src={imagePreview}
                          alt="Selected complaint"
                          className="h-16 w-16 shrink-0 rounded-lg object-cover shadow-md"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-200">
                            {formData.image?.name}
                          </p>
                          <p className="text-xs text-emerald-400">Image attached</p>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          disabled={loading}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                          aria-label="Remove image"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        <input
                          id="image"
                          ref={fileInputRef}
                          type="file"
                          name="image"
                          accept="image/*"
                          onChange={handleChange}
                          disabled={loading}
                          className="hidden"
                        />
                      </div>
                    )}
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500 px-6 py-4 text-sm font-semibold text-[#05060f] shadow-[0_0_30px_rgba(56,189,248,0.35)] transition-all hover:-translate-y-0.5 hover:shadow-[0_0_45px_rgba(168,85,247,0.45)] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Submit Complaint
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* RIGHT: Futuristic AI panel — ~35% */}
          <div className="lg:col-span-2">
            <div className="sticky top-8 space-y-4">
              <div className="mb-2 flex items-center gap-2.5 px-1">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.4)]">
                  <Sparkles className="h-4.5 w-4.5 text-[#05060f]" />
                </div>
                <h2 className="text-base font-semibold text-white">
                  AI Powered Analysis
                </h2>
              </div>

              {aiFeatures.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="group relative rounded-2xl bg-gradient-to-b from-white/15 to-transparent p-[1px] transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl transition-colors group-hover:bg-white/[0.07]">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${feature.accent} shadow-md`}
                      >
                        <Icon className="h-5 w-5 text-[#05060f]" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {feature.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.04] p-4 backdrop-blur-xl">
                <p className="text-xs leading-relaxed text-slate-400">
                  These insights are generated automatically once you submit your
                  complaint — no extra steps needed on your part.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateComplaint;
