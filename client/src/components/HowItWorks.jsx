import { Camera, BrainCircuit, Landmark, CheckCircle2 } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Camera,
    title: "Report Complaint",
    points: ["Upload image", "Enter location", "Describe the issue"],
  },
  {
    number: "02",
    icon: BrainCircuit,
    title: "AI Analysis",
    points: [
      "AI categorizes the complaint",
      "Detects priority",
      "Suggests department",
    ],
  },
  {
    number: "03",
    icon: Landmark,
    title: "Government Action",
    points: [
      "Reaches the responsible authority",
      "Officer updates status",
      "Progress tracking",
    ],
  },
  {
    number: "04",
    icon: CheckCircle2,
    title: "Resolution",
    points: [
      "Complaint resolved",
      "Citizen receives notification",
      "Feedback submission",
    ],
  },
];

export default function HowItWorks() {
  return (
    <section
      id="about"
      className="relative bg-slate-950 py-24 md:py-32"
    >
      {/* Background Glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 h-[26rem] w-[40rem] -translate-x-1/2 rounded-full bg-blue-600/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-6">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300">
            How it works
          </div>

          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            From report to
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              {" "}
              resolution
            </span>
          </h2>

          <p className="mt-4 text-base leading-relaxed text-slate-400">
            Four steps take a citizen's report all the way to a fixed problem —
            with AI doing the routing in between.
          </p>
        </div>

        {/* Stepper */}
        <div className="relative mt-20">
          {/* Connecting Line (Desktop) */}
          <div className="absolute top-[2.75rem] left-0 hidden h-px w-full bg-gradient-to-r from-transparent via-blue-400/30 to-transparent lg:block" />

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-4 lg:gap-6">
            {steps.map(({ number, icon: Icon, title, points }, index) => (
              <div
                key={title}
                className="group relative flex flex-col items-start"
              >
                {/* Step Marker */}
                <div className="relative z-10 flex items-center gap-4 lg:flex-col lg:items-start lg:gap-0">
                  <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-blue-400/20
                    bg-slate-900 shadow-lg shadow-black/30 ring-1 ring-white/5 transition-all duration-300
                    group-hover:border-blue-400/50 group-hover:shadow-blue-500/20"
                  >
                    <Icon className="h-6 w-6 text-blue-300 transition-transform duration-300 group-hover:scale-110" />
                  </div>

                  <span className="text-xs font-semibold tracking-widest text-blue-400/70 lg:mt-4">
                    STEP {number}
                  </span>
                </div>

                {/* Card */}
                <div
                  className="mt-4 w-full rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-all duration-300
                  group-hover:-translate-y-1 group-hover:border-blue-400/30 group-hover:bg-white/[0.05] lg:mt-6"
                >
                  <h3 className="text-lg font-semibold text-white">
                    {title}
                  </h3>

                  <ul className="mt-4 space-y-2.5">
                    {points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-400"
                      >
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-blue-400" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Mobile Connector */}
                {index !== steps.length - 1 && (
                  <div className="ml-7 mt-2 h-8 w-px bg-gradient-to-b from-blue-400/40 to-transparent lg:hidden" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}