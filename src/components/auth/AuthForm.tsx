import Link from "next/link";

const inputClass =
  "w-full rounded-md border border-white/12 light:border-black/10 bg-[#111] light:bg-white px-3 py-2.5 text-sm text-white light:text-zinc-900 outline-none transition placeholder:text-zinc-600 focus:border-[#da1f27]/50 focus:ring-1 focus:ring-[#da1f27]/30";

const labelClass = "mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-500";

export function AuthField({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  required,
  minLength,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        className={inputClass}
      />
    </div>
  );
}

export function AuthSelect({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      >
        {options.map((opt) => (
          <option key={opt.value || "empty"} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6 sm:py-20">
      <div className="rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.45)] sm:p-8">
        <h1 className="font-display text-3xl tracking-wide text-white light:text-zinc-900">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400 light:text-zinc-600">{subtitle}</p>
        <div className="mt-8">{children}</div>
        <div className="mt-6 text-center text-sm text-zinc-500">{footer}</div>
      </div>
    </div>
  );
}

export function AuthError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="rounded-md border border-[#da1f27]/30 bg-[#da1f27]/10 px-3 py-2 text-sm text-[#ff8a90]">
      {message}
    </p>
  );
}

export function AuthSubmit({
  label,
  loading,
}: {
  label: string;
  loading?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full rounded-md bg-[#da1f27] px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(218,31,39,0.35)] transition hover:bg-[#e8353d] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "Please wait…" : label}
    </button>
  );
}

export function AuthLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-medium text-[#da1f27] hover:underline">
      {children}
    </Link>
  );
}
