const highlights = [
  {
    title: "Modern facilities",
    description:
      "Spacious training floors, premium free weights, and cardio zones designed for every level.",
  },
  {
    title: "Group classes",
    description:
      "High-energy sessions — strength, cardio, and mobility — led by certified coaches.",
  },
  {
    title: "Member digital tools",
    description:
      "Create a free account to unlock the exercise library, programs, and nutrition calculators.",
  },
];

export default function GymHighlights() {
  return (
    <section id="services" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
          Why TrongCon
        </p>
        <h2 className="mt-2 font-display text-3xl tracking-wide text-white sm:text-4xl">
          NOT JUST A GYM — A LIFESTYLE
        </h2>
        <p className="mt-4 text-zinc-400">
          We combine in-club training with digital utilities so members always know what to do
          next — on the floor or at home.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {highlights.map((item) => (
          <article
            key={item.title}
            className="rounded-xl border border-white/8 bg-[#141414] p-6 transition hover:border-[#da1f27]/30"
          >
            <h3 className="text-lg font-semibold text-white">{item.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
