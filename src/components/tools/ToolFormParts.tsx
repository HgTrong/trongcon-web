type RadioOption = {
  value: string;
  title: string;
  frequency?: string;
  detail: string;
};

export function ToolFieldLabel({
  htmlFor,
  label,
  hint,
}: {
  htmlFor?: string;
  label: string;
  hint?: string;
}) {
  return (
    <div className="mb-2">
      <label htmlFor={htmlFor} className="block text-xs font-semibold uppercase tracking-wide text-zinc-400 light:text-zinc-600">
        {label}
      </label>
      <p
        className={`mt-0.5 min-h-[2.5rem] text-xs leading-snug text-zinc-600 light:text-zinc-500 sm:min-h-[1.125rem] ${
          hint ? "" : "invisible select-none"
        }`}
        aria-hidden={!hint}
      >
        {hint || "\u00a0"}
      </p>
    </div>
  );
}

export function ToolInput({
  id,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { id: string }) {
  return (
    <input
      id={id}
      {...props}
      className="w-full rounded-lg border border-white/12 light:border-black/10 bg-[#0d0d0d] light:bg-white px-3 py-2.5 text-sm text-white light:text-zinc-900 outline-none transition placeholder:text-zinc-600 focus:border-[#da1f27]/50 focus:ring-1 focus:ring-[#da1f27]/25"
    />
  );
}

export function ToolSelect({
  id,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { id: string }) {
  return (
    <select
      id={id}
      {...props}
      className="w-full rounded-lg border border-white/12 light:border-black/10 bg-[#0d0d0d] light:bg-white px-3 py-2.5 text-sm text-white light:text-zinc-900 outline-none transition focus:border-[#da1f27]/50 focus:ring-1 focus:ring-[#da1f27]/25"
    >
      {children}
    </select>
  );
}

export function RadioOptionCards({
  name,
  value,
  onChange,
  options,
  columns = 1,
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly RadioOption[];
  columns?: 1 | 2;
}) {
  return (
    <div
      className={`grid gap-2 ${columns === 2 ? "sm:grid-cols-2" : ""}`}
      role="radiogroup"
      aria-label={name}
    >
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <label
            key={opt.value}
            className={`cursor-pointer rounded-xl border p-3.5 transition ${
              selected
                ? "border-[#da1f27]/50 bg-[#da1f27]/10 shadow-[0_0_0_1px_rgba(218,31,39,0.2)]"
                : "border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-white hover:border-white/16 hover:bg-[#111]"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={selected}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  selected ? "border-[#da1f27] bg-[#da1f27]" : "border-zinc-600"
                }`}
              >
                {selected ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
              </span>
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2">
                  <span className={`text-sm font-semibold ${selected ? "text-white light:text-zinc-900" : "text-zinc-200 light:text-zinc-700"}`}>
                    {opt.title}
                  </span>
                  {opt.frequency ? (
                    <span className="rounded bg-white/8 light:bg-black/5 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-400 light:text-zinc-600">
                      {opt.frequency}
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-zinc-500">{opt.detail}</span>
              </span>
            </div>
          </label>
        );
      })}
    </div>
  );
}

export function ToolSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-5 sm:p-6">
      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#da1f27]">{title}</h3>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function MacroBar({
  label,
  grams,
  pct,
  color,
}: {
  label: string;
  grams: number;
  pct: number;
  color: string;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="text-zinc-400 light:text-zinc-600">{label}</span>
        <span className="font-medium text-white light:text-zinc-900">
          {Math.round(grams)}g <span className="text-zinc-600 light:text-zinc-500">({pct}%)</span>
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/6 light:bg-black/5">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}
