"use client";

import { useState } from "react";

type ScriptMode = "latin" | "arabic";

const labels = {
  latin: {
    title: "Board de correction",
    subtitle: "Kteb lmochkil dyalk w tla9 correction step by step.",
    correct: "S7e7 lia",
    explain: "Chrahli",
    hint: "3tini hint",
    upload: "Upload photo",
    placeholder: "Ex: 7seb la dérivée dyal f(x)=3x^2+2x ...",
    panel: "Prof panel",
    result: "Qrib bzaf! Hna fin ghadi tban correction dyal lprof (MVP placeholder).",
  },
  arabic: {
    title: "لوحة التصحيح",
    subtitle: "كتب المشكل ديالك وغادي تلقى التصحيح خطوة بخطوة.",
    correct: "صحح ليا",
    explain: "شرح ليا",
    hint: "عطيني hint",
    upload: "Upload photo",
    placeholder: "مثال: حسب la dérivée ديال f(x)=3x^2+2x ...",
    panel: "Prof panel",
    result: "قريب بزاف! هنا فين غادي تبان correction ديال الأستاذ (MVP placeholder).",
  },
} as const;

export default function BoardPage() {
  const [script, setScript] = useState<ScriptMode>("latin");
  const [problem, setProblem] = useState("f(x)=3x^2+2x, n7seb f'(x)");
  const [status, setStatus] = useState<string>("");

  const t = labels[script];

  return (
    <main className="min-h-screen p-4 md:p-6">
      <div className="mx-auto grid max-w-[1600px] gap-4 xl:grid-cols-[280px_minmax(0,1fr)_360px]">
        <aside className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">2BAC PC / Math</p>
          <h2 className="mt-2 text-lg font-semibold">M1 — Dérivation</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="rounded-lg bg-teal-50 px-3 py-2 text-teal-900">D1.2 Calculer une dérivée</div>
            <div className="rounded-lg px-3 py-2 text-stone-600 hover:bg-stone-50">D1.4 Tangente</div>
            <div className="rounded-lg px-3 py-2 text-stone-600 hover:bg-stone-50">D1.5 Variations</div>
          </div>

          <div className="mt-6 border-t border-stone-200 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">Darija script</p>
            <div className="flex gap-2">
              <button
                onClick={() => setScript("latin")}
                className={`rounded-lg px-3 py-2 text-sm ${script === "latin" ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-700"}`}
              >
                Latina
              </button>
              <button
                onClick={() => setScript("arabic")}
                className={`rounded-lg px-3 py-2 text-sm ${script === "arabic" ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-700"}`}
              >
                عربية
              </button>
            </div>
          </div>
        </aside>

        <section className="rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-3">
            <div>
              <h1 className="text-xl font-semibold text-stone-900">{t.title}</h1>
              <p className="text-sm text-stone-600">{t.subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="rounded-lg border border-stone-300 px-3 py-2 text-sm hover:bg-stone-50">{t.explain}</button>
              <button
                onClick={() => setStatus(t.result)}
                className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
              >
                {t.correct}
              </button>
            </div>
          </div>

          <div className="board-surface min-h-[62vh] p-6">
            <div className="mx-auto max-w-3xl rounded-xl border border-dashed border-stone-300 bg-white/80 p-6">
              <p className="text-sm text-stone-500">Whiteboard canvas (tldraw integration next step)</p>
              <div className="mt-4 space-y-4 text-2xl text-stone-800">
                <p>f(x) = 3x² + 2x</p>
                <p>f&apos;(x) = 3x + 2 <span className="ml-2 text-base text-red-600">(mistake)</span></p>
                <p className="text-teal-700">f&apos;(x) = 6x + 2 <span className="ml-2 text-base text-green-700">(correct)</span></p>
              </div>
            </div>
          </div>

          <div className="border-t border-stone-200 p-4">
            <div className="flex flex-col gap-3 md:flex-row">
              <input
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none ring-teal-600 focus:ring-2"
                placeholder={t.placeholder}
              />
              <button className="rounded-xl border border-stone-300 px-4 py-3 text-sm hover:bg-stone-50">{t.upload}</button>
              <button
                onClick={() => setStatus(t.result)}
                className="rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white hover:bg-stone-800"
              >
                {t.correct}
              </button>
            </div>
          </div>
        </section>

        <aside className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-semibold">{t.panel}</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="rounded-xl bg-stone-50 p-3">
              <p className="font-medium text-stone-900">Input</p>
              <p className="mt-1 text-stone-600">{problem}</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-900">
              <p className="font-medium">3lach / Why</p>
              <p className="mt-1">
                {script === "latin"
                  ? "F (3x^2)', khassek tderb f l'exposant: (x^n)' = n*x^(n-1)."
                  : "ف (3x^2)' خاصك تضرب ف l'exposant: (x^n)' = n*x^(n-1)."}
              </p>
            </div>
            <div className="rounded-xl bg-teal-50 p-3 text-teal-900">
              <p className="font-medium">Next</p>
              <p className="mt-1">{status || (script === "latin" ? "Wrek 3la S7e7 lia bach tchouf correction." : "ورك على صحح ليا باش تشوف correction.")}</p>
            </div>
            <button className="w-full rounded-xl border border-stone-300 px-3 py-2 hover:bg-stone-50">{t.hint}</button>
          </div>
        </aside>
      </div>
    </main>
  );
}
