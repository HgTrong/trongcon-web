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
    description: "Use in-gym facilities plus digital guides. Premium analytics come with full membership.",
  },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
        How it works
      </p>
      <h2 className="mt-2 font-display text-3xl tracking-wide text-white">THREE SIMPLE STEPS</h2>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {steps.map((item) => (
          <article key={item.step} className="relative border-l border-[#da1f27]/40 pl-6">
            <p className="font-display text-2xl text-[#da1f27]">{item.step}</p>
            <h3 className="mt-2 text-lg font-semibold text-white">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
