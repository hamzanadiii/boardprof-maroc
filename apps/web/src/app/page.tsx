import Link from "next/link";

const chapters = [
  { code: "M1", title: "D\u00e9rivation et \u00e9tude des fonctions", status: "MVP \u2014 Start here" },
  { code: "M2", title: "Limites et continuit\u00e9", status: "MVP" },
  { code: "M3", title: "Suites num\u00e9riques", status: "MVP" },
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
              2BAC PC \u00b7 Math \u00b7 Darija + FR
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-stone-950 md:text-5xl">
              BoardProf <span className="text-stone-400">Maroc</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-stone-600">
              Un prof IA li kaychra7 lik f tableau, kayse7e7 lik, w kay3tik tamarin b darija Marocaine (Latina / \u0627\u0644\u0639\u0631\u0628\u064a\u0629) m3a
              les termes scientifiques en fran\u00e7ais.
            </p>
          </div>

          <Link
            href="/board"
            className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800"
          >
            Ouvrir le tableau
            <span aria-hidden="true">{"\u2192"}</span>
          </Link>
        </div>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {chapters.map((chapter) => (
            <article
              key={chapter.code}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-bold text-stone-700">
                  {chapter.code}
                </span>
                <span className="text-xs font-medium text-teal-700">{chapter.status}</span>
              </div>
              <h2 className="text-lg font-semibold leading-snug text-stone-900">{chapter.title}</h2>
              <p className="mt-3 text-sm leading-6 text-stone-500">
                Le\u00e7ons, exemples, exercices, et correction guid\u00e9e \u00e9tape par \u00e9tape.
              </p>
            </article>
          ))}
        </section>

        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <strong>\u00c9tat :</strong> planning + structure du projet pr\u00eats. Prochaine \u00e9tape : brancher le vrai moteur AI (Gemini) sur{" "}
          <code>/api/tutor/*</code>.
        </div>
      </div>
    </main>
  );
}
