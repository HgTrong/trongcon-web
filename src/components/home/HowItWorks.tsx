const steps = [
  {
    step: "01",
    title: "Visit or book a trial",
    description: "Tour the club, meet coaches, and pick the plan that fits your goals.",
  },
  {
    step: "02",
    title: "Create your account",
    description: "Sign up online to unlock the member lookup area — exercises, programs, tools.",
  },
  {
    step: "03",
    title: "Train & track",
    description: "Use in-gym facilities plus digital guides. Premium unlocks the full toolkit.",
  },
];

export default function HowItWorks() {
  return (
    <section className="relative overflow-hidden border-t border-white/8 light:border-black/10">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1600&q=60')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-[#0a0a0a]/92 to-[#0a0a0a]" />

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">How it works</p>
        <h2 className="mt-2 font-display text-3xl tracking-wide text-white sm:text-4xl">
          THREE SIMPLE STEPS
        </h2>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((item, i) => (
            <article
              key={item.step}
              className="motion-fade-up relative border-l-2 border-[#da1f27]/50 pl-6"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <p className="font-display text-4xl text-[#da1f27]">{item.step}</p>
              <h3 className="mt-3 text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
