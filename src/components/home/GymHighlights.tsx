import { HIGHLIGHT_IMAGES } from "@/lib/home-media";

const highlights = [
  {
    title: "Modern facilities",
    description:
      "Spacious training floors, premium free weights, and cardio zones designed for every level.",
    image: HIGHLIGHT_IMAGES[0],
  },
  {
    title: "Group classes",
    description:
      "High-energy sessions — strength, cardio, and mobility — led by certified coaches.",
    image: HIGHLIGHT_IMAGES[1],
  },
  {
    title: "Member digital tools",
    description:
      "Create a free account to unlock the exercise library, programs, and nutrition calculators.",
    image: HIGHLIGHT_IMAGES[2],
  },
];

export default function GymHighlights() {
  return (
    <section id="services" className="relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Why TrongCon</p>
          <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-5xl">
            NOT JUST A GYM — A LIFESTYLE
          </h2>
          <p className="mt-4 text-zinc-400 light:text-zinc-600">
            In-club energy meets digital clarity — so you always know what to train next.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {highlights.map((item, i) => (
            <article
              key={item.title}
              className="group relative min-h-[20rem] overflow-hidden rounded-2xl border border-white/8 light:border-black/10"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/70 to-[#0a0a0a]/25" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="font-display text-sm tracking-wide text-[#da1f27]">0{i + 1}</p>
                <h3 className="mt-1 text-xl font-semibold text-white light:text-zinc-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300 light:text-zinc-600">{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
