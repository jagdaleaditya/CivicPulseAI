import { useEffect, useRef, useState } from "react";
import { CheckCircle2, TrendingUp, Landmark, Sparkles } from "lucide-react";

const stats = [
  {
    icon: CheckCircle2,
    value: 12000,
    suffix: "+",
    label: "Complaints Resolved",
  },
  {
    icon: TrendingUp,
    value: 97,
    suffix: "%",
    label: "Resolution Rate",
  },
  {
    icon: Landmark,
    value: 150,
    suffix: "+",
    label: "Government Departments",
  },
  {
    icon: Sparkles,
    value: 24,
    suffix: "/7",
    label: "AI Powered",
  },
];

function useCountUp(target, shouldStart, duration = 1800) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!shouldStart) return;

    let startTime = null;
    let frameId;

    const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

    const tick = (timestamp) => {
      if (startTime === null) startTime = timestamp;

      const progress = Math.min((timestamp - startTime) / duration, 1);

      setValue(Math.round(easeOutQuart(progress) * target));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [shouldStart, target, duration]);

  return value;
}

function StatCard({ icon: Icon, value, suffix, label, isVisible }) {
  const count = useCountUp(value, isVisible);

  return (
    <div className="group relative rounded-2xl p-px transition-all duration-300 hover:-translate-y-1">
      {/* Gradient Border */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-400/40 via-white/10 to-cyan-400/30 opacity-60 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative flex h-full flex-col items-start rounded-2xl bg-slate-950/90 p-7 backdrop-blur-xl">
        <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-blue-500/0 blur-2xl transition-all duration-300 group-hover:bg-blue-500/20" />

        <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 ring-1 ring-blue-400/20">
          <Icon className="h-5 w-5 text-blue-300" />
        </div>

        <div className="relative mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          {count.toLocaleString()}
          <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
            {suffix}
          </span>
        </div>

        <p className="relative mt-2 text-sm font-medium text-slate-400">
          {label}
        </p>
      </div>
    </div>
  );
}

export default function Statistics() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.3,
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="statistics"
      ref={sectionRef}
      className="relative bg-slate-950 py-24 md:py-32"
    >
      {/* Background Glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[26rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-6">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300">
            Impact so far
          </div>

          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Numbers that keep{" "}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              cities moving
            </span>
          </h2>
        </div>

        {/* Stats Grid */}
        <div className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <StatCard
              key={stat.label}
              {...stat}
              isVisible={isVisible}
            />
          ))}
        </div>
      </div>
    </section>
  );
}