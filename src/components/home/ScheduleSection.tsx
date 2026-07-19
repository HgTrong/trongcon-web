const schedule = [
  { day: "Mon – Fri", hours: "5:30 – 21:30", note: "Gym floor + evening group classes" },
  { day: "Sat – Sun", hours: "5:30 – 20:30", note: "Weekend strength & cardio sessions" },
];

export default function ScheduleSection() {
  return (
    <section id="schedule" className="border-t border-white/8">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Schedule
        </p>
        <h2 className="mt-2 font-display text-xl tracking-wide text-white">OPENING HOURS</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {schedule.map((row) => (
            <div
              key={row.day}
              className="rounded-lg border border-white/8 bg-[#141414] px-5 py-4"
            >
              <p className="font-semibold text-white">{row.day}</p>
              <p className="mt-1 text-sm text-[#da1f27]">{row.hours}</p>
              <p className="mt-1 text-sm text-zinc-500">{row.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
