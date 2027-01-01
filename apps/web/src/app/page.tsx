import Link from "next/link";

const chapters = [
  { code: "M1", title: "Dérivation et étude des fonctions", status: "MVP — Start here" },
  { code: "M2", title: "Limites et continuité", status: "MVP" },
  { code: "M3", title: "Suites numériques", status: "MVP" },
  { code: "M4", title: "Fonctions logarithmiques", status: "MVP" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f6f5f2] px-6 py-10 text-stone-900 md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-600 ring-1 ring-stone-200">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
              2BAC PC · Math · Darija + FR
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-stone-950 md:text-5xl">
              BoardProf <span className="text-stone-400">Maroc</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-stone-600">
              Un prof IA li kaychra7 lik f tableau, kayse7e7 lik, w kay3tik tamrin kif bhalou.
              <span className="text-stone-400"> (MVP scaffold)</span>
            </p>
          </div>
          <Link
            href="/board"
            className="inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800"
          >
            Ouvrir le board
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="opacity-70" aria-hidden="true">
              <path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {chapters.map((chapter) => (
            <div
              key={chapter.code}
              className="group rounded-3xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
                  {chapter.code}
                </span>
                <span className="text-xs font-medium text-teal-700">{chapter.status}</span>
              </div>
              <h2 className="mt-4 text-lg font-semibold tracking-tight text-stone-900">{chapter.title}</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Objectifs, erreurs fréquentes, explication step-by-step, et correction sur tableau.
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-amber-200/80 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <strong>État :</strong> planning + structure du projet prêts. Prochaine étape : brancher le vrai moteur AI (Gemini) sur{" "}
          <code className="rounded bg-amber-100 px-1.5 py-0.5">/api/tutor/*</code>.
        </div>
      </div>
    </main>
  );
}
