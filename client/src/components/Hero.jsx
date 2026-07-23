import { Link } from "react-router-dom";
import { ArrowRight, PlayCircle, MapPin, CheckCircle2 } from "lucide-react";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-slate-950"
    >
      {/* Ambient gradient glows */}
      <div className="pointer-events-none absolute -top-40 left-1/4 h-[30rem] w-[30rem] rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/3 right-0 h-[24rem] w-[24rem] rounded-full bg-cyan-500/10 blur-[100px]" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-16 px-6 py-24 md:py-32 lg:grid-cols-2 lg:gap-12">
        {/* Left: copy */}
        <div className="flex flex-col items-start">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-blue-400" />
            </span>
            AI-powered civic reporting
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Every pothole,
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-blue-300 to-cyan-300 bg-clip-text text-transparent">
              logged and routed
            </span>
            <br />
            in seconds.
          </h1>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-slate-400 sm:text-lg">
            CivicPulse AI turns a photo and a pin on the map into a classified,
            prioritized complaint — automatically routed to the right
            municipal department, no paperwork required.
          </p>

          <div className="mt-9 flex flex-col gap-3.5 sm:flex-row">
            <Link
              to="/create-complaint"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-blue-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-200 hover:bg-blue-400 hover:shadow-blue-400/30 active:scale-[0.97]"
            >
              Report a Complaint
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>

            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-7 py-3.5 text-sm font-semibold text-slate-200 transition-all duration-200 hover:border-white/30 hover:bg-white/5"
            >
              <PlayCircle className="h-4 w-4" />
              Learn More
            </a>
          </div>

          <div className="mt-10 flex items-center gap-6 text-sm text-slate-500">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-blue-400" />
              Free for citizens
            </div>

            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-blue-400" />
              Real-time status
            </div>
          </div>
        </div>

        {/* Right: illustration */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-blue-500/20 to-cyan-400/10 blur-2xl" />

          <div className="relative rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-black/40 backdrop-blur-sm">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
              </div>

              <span className="text-xs font-medium text-slate-500">
                Complaint #4021
              </span>
            </div>

            <div className="relative mb-5 flex h-48 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-800/50">
              <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(#334155_1px,transparent_1px),linear-gradient(90deg,#334155_1px,transparent_1px)] [background-size:24px_24px]" />

              <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/20">
                <span className="absolute h-12 w-12 animate-ping rounded-full bg-blue-400/30" />
                <MapPin className="relative h-6 w-6 text-blue-300" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-white/[0.03] px-4 py-3">
                <span className="text-sm text-slate-400">Category</span>
                <span className="text-sm font-medium text-white">
                  Pothole
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-white/[0.03] px-4 py-3">
                <span className="text-sm text-slate-400">Priority</span>
                <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs font-medium text-orange-300">
                  High
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-white/[0.03] px-4 py-3">
                <span className="text-sm text-slate-400">Status</span>
                <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                  Routed to Roads Dept.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}