export default function Home() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight">trongcon-web</h1>
      <p className="mt-4 text-zinc-600">
        Base Next.js; backend tương ứng là <code className="font-mono">trongcon-api</code>{" "}
        (chạy riêng, ví dụ <code className="font-mono">go run ./cmd/api</code>).
      </p>

      <section className="mt-10 rounded-xl border p-5">
        <h2 className="text-lg font-semibold">Health check</h2>
        <p className="mt-2 text-sm text-zinc-600">
          API: <code className="font-mono">GET /api/v1/health</code>
        </p>
      </section>
    </main>
  );
}
