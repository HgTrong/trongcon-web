const schedule = [
  { day: "Thứ 2 – Thứ 6", hours: "5:30 – 21:30", note: "Sàn tập + lớp nhóm buổi tối" },
  { day: "Thứ 7 – Chủ nhật", hours: "5:30 – 20:30", note: "Strength & cardio cuối tuần" },
];

export default function ScheduleSection() {
  return (
    <section id="schedule" className="border-t border-white/8 light:border-black/10">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Lịch</p>
        <h2 className="mt-2 font-display text-xl tracking-wide text-white light:text-zinc-900">GIỜ MỞ CỬA</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {schedule.map((row) => (
            <div key={row.day} className="rounded-lg border border-white/8 light:border-black/10 bg-[#141414] light:bg-white px-5 py-4">
              <p className="font-semibold text-white light:text-zinc-900">{row.day}</p>
              <p className="mt-1 text-sm text-[#da1f27]">{row.hours}</p>
              <p className="mt-1 text-sm text-zinc-500">{row.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
