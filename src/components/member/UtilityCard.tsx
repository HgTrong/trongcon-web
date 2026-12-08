import Link from "next/link";

const icons: Record<string, React.ReactNode> = {
  dumbbell: (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
      <path d="M6 9v6M18 9v6M9 7h6v10H9zM4 10h2v4H4zM18 10h2v4h-2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
      <rect x="4" y="5" width="16" height="15" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 3v4M16 3v4M4 10h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  chart: (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
      <path d="M6 18V10M12 18V6M18 18v-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  spark: (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
      <path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
  body: (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
      <circle cx="12" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 9h8v3l-1 9H9l-1-9V9z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8 12H5M19 12h-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
};

type UtilityCardProps = {
  label: string;
  href: string;
  description?: string;
  icon?: string;
  locked?: boolean;
  lockReason?: string;
  stat?: string;
};

export default function UtilityCard({
  label,
  href,
  description,
  icon,
  locked = false,
  lockReason,
  stat,
}: UtilityCardProps) {
  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-lg ${
            locked ? "bg-white/5 light:bg-black/5 text-zinc-600 light:text-zinc-500" : "bg-[#da1f27]/15 text-[#ff8a90]"
          }`}
        >
          {(icon ? icons[icon] : undefined) ?? icons.dumbbell}
        </div>
        {stat ? (
          <span className="rounded-full bg-white/6 light:bg-black/5 px-2 py-0.5 text-[10px] uppercase tracking-wide text-zinc-500">
            {stat}
          </span>
        ) : null}
      </div>
      <h3 className={`mt-4 font-semibold ${locked ? "text-zinc-500" : "text-white light:text-zinc-900"}`}>{label}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">{description}</p>
      {locked ? (
        <p className="mt-3 text-xs font-medium uppercase tracking-wide text-[#ff8a90]">
          {lockReason ?? "Cần hội viên"}
        </p>
      ) : (
        <p className="mt-4 text-sm font-medium text-[#da1f27]">Mở →</p>
      )}
    </>
  );

  if (locked) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-white/6 light:border-black/10 bg-[#141414]/80 light:bg-white p-5 opacity-80">
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(-45deg,transparent,transparent_8px,rgba(255,255,255,0.02)_8px,rgba(255,255,255,0.02)_16px)]" />
        <div className="relative">{inner}</div>
      </div>
    );
  }

  return (
    <Link
      href={href}
      className="group rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#da1f27]/40 hover:shadow-[0_12px_40px_rgba(218,31,39,0.12)]"
    >
      {inner}
    </Link>
  );
}

export function DifficultyBadge({ value }: { value: string }) {
  const colors: Record<string, string> = {
    novice: "bg-emerald-500/15 text-emerald-400",
    intermediate: "bg-amber-500/15 text-amber-400",
    advanced: "bg-[#da1f27]/15 text-[#ff8a90]",
  };
  const labels: Record<string, string> = {
    novice: "Cơ bản",
    intermediate: "Trung cấp",
    advanced: "Nâng cao",
  };
  return (
    <span className={`rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wide ${colors[value] ?? "bg-white/8 light:bg-black/5 text-zinc-400 light:text-zinc-600"}`}>
      {labels[value] ?? value}
    </span>
  );
}

export function GoalBadge({ value }: { value: string }) {
  const colors: Record<string, string> = {
    gain_muscle: "bg-violet-500/15 text-violet-300",
    gain_strength: "bg-sky-500/15 text-sky-300",
    lose_weight: "bg-orange-500/15 text-orange-300",
  };
  const labels: Record<string, string> = {
    gain_muscle: "Tăng cơ",
    gain_strength: "Tăng sức mạnh",
    lose_weight: "Giảm cân",
  };
  return (
    <span className={`rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wide ${colors[value] ?? "bg-white/8 light:bg-black/5 text-zinc-400 light:text-zinc-600"}`}>
      {labels[value] ?? value.replace(/_/g, " ")}
    </span>
  );
}
