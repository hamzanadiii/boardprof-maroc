import Link from "next/link";

const chapters = [
  { code: "M1", title: "Dérivation et étude des fonctions", status: "MVP - Start here" },
  { code: "M2", title: "Limites et continuité", status: "MVP" },
  { code: "M3", title: "Suites numériques", status: "MVP" },
  { code: "M4", title: "Fonctions logarithmiques", status: "MVP" },
];

export default function Home() {
  return (
    <main className="min-h-screen px-6 py-10 md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-teal-700">2BAC PC • Math • Darija + FR</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-900">BoardProf Maroc</h1>
            <p className="mt-3 max-w-2xl text-stone-600">
              Un prof IA li kaychrah lik f tableau, kayse7e7 lik, w kay3tik tamrin kif bhalou.
              (Planning/MVP scaffold)
            </p>
          </div>
          <Link
            href="/board"
            className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-800"
          >
            S7e7 lia / Ouvrir le board
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {chapters.map((chapter) => (
            <div key={chapter.code} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
                  {chapter.code}
                </span>
                <span className="text-xs font-medium text-teal-700">{chapter.status}</span>
              </div>
              <h2 className="mt-4 text-lg font-semibold text-stone-900">{chapter.title}</h2>
              <p className="mt-2 text-sm text-stone-600">
                Objectifs, erreurs fréquentes, explication step-by-step, et correction sur tableau.
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Etat:</strong> planning + structure du projet prets. Prochaine etape: installer les dependances
          (`npm install`) puis implementer le board `S7e7 lia`.
        </div>
      </div>
    </main>
  );
}
