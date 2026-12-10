"use client";
import { useEffect, useState } from "react";

type Source = { file: string; page: number; quote: string };
type Turn = { q: string; answer: string; sources: Source[] };
const field = "rounded border border-slate-300 bg-white p-2";
const button = "rounded bg-blue-800 px-4 py-2 text-white disabled:opacity-50";

export default function Home() {
  const [docs, setDocs] = useState<{ id: number; name: string }[] | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function api(path: string, init?: RequestInit) {
    const r = await fetch("/api" + path, init);
    const d = await r.json().catch(() => ({ error: "Server unavailable." }));
    if (!r.ok) throw new Error(d.error);
    return d;
  }
  const post = (path: string, body: object) => api(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const refresh = () => api("/docs").then(setDocs).catch(() => setDocs(null));
  useEffect(() => { refresh(); }, []);
  async function run(fn: () => Promise<unknown>) {
    setBusy(true); setMsg("");
    try { await fn(); } catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  }

  if (!docs) return (
    <form className="mx-auto mt-24 flex max-w-sm flex-col gap-3 p-4" onSubmit={(e) => {
      e.preventDefault();
      const mode = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
      const body = Object.fromEntries(new FormData(e.currentTarget));
      run(async () => { await post("/auth/" + mode, body); await refresh(); });
    }}>
      <h1 className="text-2xl font-semibold">Ask your documents</h1>
      <input className={field} name="email" type="email" placeholder="Email" required />
      <input className={field} name="password" type="password" placeholder="Password (8+ characters)" required />
      <button className={button} value="login" disabled={busy}>Log in</button>
      <button className="underline" value="signup" disabled={busy}>Create account</button>
      <p role="alert" className="text-red-700">{msg}</p>
    </form>
  );

  return (
    <main className="mx-auto grid max-w-5xl gap-8 p-6 md:grid-cols-[16rem_1fr]">
      <aside className="space-y-3">
        <button className="underline" onClick={() => run(async () => { await post("/logout", {}); setDocs(null); setTurns([]); })}>Log out</button>
        <label className="block">Upload a PDF
          <input type="file" accept="application/pdf" disabled={busy} className="mt-1 w-full" onChange={(e) => {
            const input = e.currentTarget, file = input.files?.[0];
            if (!file) return;
            const body = new FormData(); body.append("file", file);
            run(async () => { await api("/docs", { method: "POST", body }); setTurns([]); await refresh(); }).then(() => (input.value = ""));
          }} />
        </label>
        {docs.map((d) => (
          <div key={d.id} className="flex justify-between gap-2 break-all">{d.name}
            <button className="text-red-700" onClick={() => run(async () => { await api("/docs/" + d.id, { method: "DELETE" }); setTurns([]); await refresh(); })}>Delete</button>
          </div>
        ))}
      </aside>
      <section className="space-y-4">
        {turns.map((t, i) => (
          <article key={i} className="border-b border-slate-200 pb-4">
            <h2 className="font-semibold">{t.q}</h2>
            <p className="whitespace-pre-wrap">{t.answer}</p>
            {t.sources.map((s, j) => (
              <blockquote key={j} className="mt-2 border-l-4 border-yellow-400 bg-yellow-50 p-2 text-sm">{s.quote}<footer className="text-slate-600">{s.file}, page {s.page}</footer></blockquote>
            ))}
          </article>
        ))}
        <form className="flex gap-2" onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget, q = String(new FormData(form).get("q"));
          run(async () => { const a = await post("/chat", { question: q }); setTurns((t) => [...t, { q, ...a }]); form.reset(); });
        }}>
          <input name="q" required className={field + " flex-1"} placeholder="Ask a question" />
          <button className={button} disabled={busy}>Ask</button>
        </form>
        <p role="status">{busy ? "Working. Long PDFs can take a few minutes." : msg}</p>
      </section>
    </main>
  );
}
