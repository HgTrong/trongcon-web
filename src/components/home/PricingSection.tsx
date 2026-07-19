import Link from "next/link";

const plans = [
  {
    name: "Free",
    price: "0",
    period: "forever",
    features: ["Body map", "Exercise library", "Coach profiles"],
  },
  {
    name: "Premium",
    price: "PayPal",
    period: "digital access",
    featured: true,
    features: ["Workout & program details", "AI coach & chat", "Food diary & train tools"],
    href: "/premium",
  },
  {
    name: "Gym membership",
    price: "Soon",
    period: "in-club",
    features: ["Floor access", "Classes", "Coming after Premium checkout"],
  },
];

export default function PricingSection() {
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">
        Membership
      </p>
      <h2 className="mt-2 font-display text-3xl tracking-wide text-white">FIND YOUR PLAN</h2>
      <p className="mt-3 max-w-xl text-zinc-400">
        Free unlocks body map & exercises. Digital Premium (PayPal) unlocks the full member toolkit. Gym floor
        packages come next.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <article
            key={plan.name}
            className={`rounded-xl border p-6 ${
              plan.featured
                ? "border-[#da1f27]/40 bg-gradient-to-b from-[#da1f27]/10 to-[#141414]"
                : "border-white/8 bg-[#141414]"
            }`}
          >
            <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
            <p className="mt-2">
              <span className="font-display text-3xl text-white">{plan.price}</span>
              <span className="ml-2 text-sm text-zinc-500">{plan.period}</span>
            </p>
            <ul className="mt-5 space-y-2">
              {plan.features.map((f) => (
                <li key={f} className="flex gap-2 text-sm text-zinc-300">
                  <span className="text-[#da1f27]">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            {"href" in plan && plan.href ? (
              <Link
                href={plan.href}
                className="mt-6 inline-flex rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
              >
                Buy Premium
              </Link>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
