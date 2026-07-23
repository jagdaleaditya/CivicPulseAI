import {
  Sparkles,
  Radar,
  BellRing,
  ImagePlus,
  LocateFixed,
  BarChart3,
} from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "AI Categorization",
    description:
      "Every complaint is read, classified, and prioritized by AI the moment it's submitted — no manual sorting.",
  },
  {
    icon: Radar,
    title: "Real-Time Tracking",
    description:
      "Follow a complaint from Pending to Resolved with live status updates, right from your dashboard.",
  },
  {
    icon: BellRing,
    title: "Smart Notifications",
    description:
      "Get notified the moment your complaint is reviewed, escalated, or marked resolved by the department.",
  },
  {
    icon: ImagePlus,
    title: "Image Upload",
    description:
      "Attach a photo to any report so departments can see exactly what needs fixing before they arrive.",
  },
  {
    icon: LocateFixed,
    title: "Location Detection",
    description:
      "Pin the exact spot on a map automatically, so field teams never waste time searching for the issue.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description:
      "Admins get a live view of complaint volume, resolution times, and hotspots across the city.",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="relative bg-slate-950 py-24 md:py-32"
    >
      {/* Background Glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-6">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300">
            Platform Capabilities
          </div>

          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Built for how cities actually{" "}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              fix problems
            </span>
          </h2>

          <p className="mt-4 text-base leading-relaxed text-slate-400">
            From the first photo to the final fix, CivicPulse AI keeps every
            step visible, fast, and accountable.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/30 hover:bg-white/[0.05]"
            >
              {/* Hover Glow */}
              <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-blue-500/0 blur-2xl transition-all duration-300 group-hover:bg-blue-500/20" />

              {/* Icon */}
              <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 ring-1 ring-blue-400/20 transition-all duration-300 group-hover:bg-blue-500/20 group-hover:ring-blue-400/40">
                <Icon className="h-5 w-5 text-blue-300" />
              </div>

              {/* Title */}
              <h3 className="relative mt-5 text-lg font-semibold text-white">
                {title}
              </h3>

              {/* Description */}
              <p className="relative mt-2 text-sm leading-relaxed text-slate-400">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}