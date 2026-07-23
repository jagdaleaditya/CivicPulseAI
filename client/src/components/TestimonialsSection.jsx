import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Ananya Deshpande",
    city: "Pune",
    rating: 5,
    review:
      "Reported a broken streetlight on my way home and it was fixed within three days. I could actually track the status instead of just hoping someone noticed.",
  },
  {
    name: "Rohan Mehta",
    city: "Ahmedabad",
    rating: 5,
    review:
      "The AI routing is what impressed me most — my drainage complaint went straight to the right department without me having to explain it twice.",
  },
  {
    name: "Kavya Suresh",
    city: "Bengaluru",
    rating: 4,
    review:
      "Uploading a photo and pinning the location took less than a minute. Getting a notification when it was resolved felt like the system actually cared.",
  },
];

function Avatar({ name }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("");

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-sm font-semibold text-white ring-2 ring-white/10">
      {initials}
    </div>
  );
}

export default function Testimonials() {
  return (
    <section
      id="testimonials"
      className="relative bg-slate-950 py-24 md:py-32"
    >
      {/* Background Glow */}
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-[26rem] w-[40rem] -translate-x-1/2 rounded-full bg-blue-600/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-6">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300">
            Citizen voices
          </div>

          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Trusted by the people
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              {" "}
              who use it daily
            </span>
          </h2>
        </div>

        {/* Testimonials */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map(({ name, city, rating, review }) => (
            <div
              key={name}
              className="group relative flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/30 hover:bg-white/[0.05]"
            >
              <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-blue-500/0 blur-2xl transition-all duration-300 group-hover:bg-blue-500/20" />

              <Quote className="relative h-6 w-6 text-blue-400/40" />

              <p className="relative mt-4 flex-1 text-sm leading-relaxed text-slate-300">
                "{review}"
              </p>

              <div className="relative mt-6 flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={
                      i < rating
                        ? "h-4 w-4 fill-blue-400 text-blue-400"
                        : "h-4 w-4 fill-transparent text-slate-700"
                    }
                  />
                ))}
              </div>

              <div className="relative mt-5 flex items-center gap-3 border-t border-white/10 pt-5">
                <Avatar name={name} />

                <div>
                  <p className="text-sm font-semibold text-white">{name}</p>
                  <p className="text-xs text-slate-500">{city}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}