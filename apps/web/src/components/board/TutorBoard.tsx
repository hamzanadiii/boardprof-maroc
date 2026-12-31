"use client";

import { Tldraw, toRichText, type Editor, type TLGeoShape, type TLShapePartial, type TLTextShape } from "tldraw";
import "tldraw/tldraw.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BoardAction, CorrectionPlan, DarijaScript, LessonPlan } from "@/types/tutor";
import { getM1Correction, getM1Lesson } from "@/lib/mock/m1-derivation";

type SessionIntent = "explain" | "correct";

type UI = {
  title: string;
  subtitle: string;
  chipExplain: string;
  chipCorrect: string;
  chipHint: string;
  chipPractice: string;
  continue: string;
  showAll: string;
  replayStep: string;
  clear: string;
  ready: string;
  problemLabel: string;
  attemptLabel: string;
  attemptPlaceholder: string;
  problemPlaceholder: string;
  stepPath: string;
  profCard: string;
  whyLabel: string;
  whatRight: string;
  hintLabel: string;
  practiceLabel: string;
  confidence: string;
  finalAnswer: string;
  ruleLabel: string;
  correctBadge: string;
  explainBadge: string;
  send: string;
  current: string;
  done: string;
  revealHint: string;
  practicePrompt: string;
};

const ui: Record<DarijaScript, UI> = {
  latin: {
    title: "Session m3a lprof",
    subtitle: "Board wa7ed. Kteb, uploadi, w khod l'explication step by step.",
    chipExplain: "Fhemni",
    chipCorrect: "S7e7 jawbi",
    chipHint: "3tini hint",
    chipPractice: "Tamrin okhor",
    continue: "Kmel",
    showAll: "Weri kolchi",
    replayStep: "3awd had lkhitwa",
    clear: "Mse7 lboard",
    ready: "Khtar Fhemni ola S7e7 jawbi, ola kteb su2alk lte7t.",
    problemLabel: "Lmochkil",
    attemptLabel: "Jawbi",
    attemptPlaceholder: "Kteb jawab dyalk hna...",
    problemPlaceholder: "Ex: 7seb la dérivée dyal f(x)=3x^2+2x",
    stepPath: "Tri9 dyal l7al",
    profCard: "Lprof",
    whyLabel: "3lach?",
    whatRight: "Chno s7i7",
    hintLabel: "Hint",
    practiceLabel: "Tamrin kif bhalou",
    confidence: "Thiqа",
    finalAnswer: "Ntiija",
    ruleLabel: "La règle",
    correctBadge: "S7e7 jawbi",
    explainBadge: "Fhemni",
    send: "Bda",
    current: "Daba",
    done: "Safi",
    revealHint: "Hint jdid",
    practicePrompt: "Jarrb had tamrin:",
  },
  arabic: {
    title: "Session مع الأستاذ",
    subtitle: "لوحة وحدة. كتب، صوّر، وخد الشرح خطوة بخطوة.",
    chipExplain: "فهمني",
    chipCorrect: "صحح جوابي",
    chipHint: "عطيني hint",
    chipPractice: "تمرين آخر",
    continue: "كمل",
    showAll: "وري كلشي",
    replayStep: "عاود هاد الخطوة",
    clear: "مسح اللوحة",
    ready: "ختار فهمني ولا صحح جوابي، ولا كتب السؤال لتحت.",
    problemLabel: "المشكل",
    attemptLabel: "جوابي",
    attemptPlaceholder: "كتب جوابك هنا...",
    problemPlaceholder: "مثال: حسب la dérivée ديال f(x)=3x^2+2x",
    stepPath: "طريق الحل",
    profCard: "الأستاذ",
    whyLabel: "علاش؟",
    whatRight: "شنو صحيح",
    hintLabel: "Hint",
    practiceLabel: "تمرين كيف بحالو",
    confidence: "الثقة",
    finalAnswer: "النتيجة",
    ruleLabel: "La règle",
    correctBadge: "صحح جوابي",
    explainBadge: "فهمني",
    send: "بدا",
    current: "دابا",
    done: "سافي",
    revealHint: "Hint جديد",
    practicePrompt: "جرب هاد التمرين:",
  },
};

const lessonLabels: Record<DarijaScript, string[]> = {
  latin: ["Nfhmou lmochkil", "La règle", "N appliquiw", "Nkemlou l7sab", "Ntiija"],
  arabic: ["نفهمو المشكل", "القاعدة", "نطبقو", "نكملو الحساب", "النتيجة"],
};

const correctionLabels: Record<DarijaScript, string[]> = {
  latin: ["Jawab dyalk", "Fin lghalat", "Rappel la règle", "Tashih", "Ntiija s7i7a"],
  arabic: ["جوابك", "فين الغلط", "تذكير بالقاعدة", "التصحيح", "النتيجة الصحيحة"],
};

function toDisplayMath(latex: string) {
  return latex
    .replace(/\\cdot/g, "·")
    .replace(/\\,/g, " ")
    .replace(/\\left|\\right/g, "")
    .replace(/\^{([^{}]+)}/g, "^$1")
    .replace(/_{([^{}]+)}/g, "_$1")
    .replace(/[{}]/g, "")
    .replace(/\\/g, "");
}

function shapeBase(id: string, x: number, y: number) {
  return { id: id as unknown as TLShapePartial["id"], type: "text" as const, x, y };
}

function colorName(color?: string) {
  if (color?.startsWith("#166534")) return "green";
  if (color?.startsWith("#dc2626")) return "red";
  if (color?.startsWith("#0f766e")) return "light-green";
  if (color?.startsWith("#1d4ed8")) return "blue";
  return "black";
}

function textShape(id: string, action: BoardAction): TLShapePartial<TLTextShape> {
  const text = action.text ?? "";
  const size = action.action === "note" ? "s" : (action.size ?? 20) > 28 ? "l" : (action.size ?? 20) < 18 ? "s" : "m";
  return {
    ...shapeBase(id, action.x ?? 40, action.y ?? 40),
    type: "text",
    props: {
      color: colorName(action.color) as unknown as TLTextShape["props"]["color"],
      size: size as unknown as TLTextShape["props"]["size"],
      font: "sans",
      textAlign: "start",
      w: 720,
      richText: toRichText(text),
      scale: 1,
      autoSize: true,
    },
  };
}

function mathShape(id: string, action: BoardAction): TLShapePartial<TLTextShape> {
  return {
    ...shapeBase(id, action.x ?? 40, action.y ?? 40),
    type: "text",
    props: {
      color: colorName(action.color) as unknown as TLTextShape["props"]["color"],
      size: ((action.size ?? 24) >= 34 ? "xl" : (action.size ?? 24) >= 28 ? "l" : "m") as unknown as TLTextShape["props"]["size"],
      font: "sans",
      textAlign: "start",
      w: 900,
      richText: toRichText(toDisplayMath(action.latex ?? "")),
      scale: 1,
      autoSize: true,
    },
  };
}

function geoShape(id: string, action: BoardAction): TLShapePartial<TLGeoShape> {
  const isCircle = action.action === "circle";
  const w = isCircle ? (action.r ?? 30) * 2 : action.w ?? 220;
  const h = isCircle ? (action.r ?? 30) * 2 : action.h ?? 60;
  const x = isCircle ? (action.x ?? 0) - (action.r ?? 30) : action.x ?? 40;
  const y = isCircle ? (action.y ?? 0) - (action.r ?? 30) : action.y ?? 40;
  return {
    id: id as unknown as TLShapePartial["id"],
    type: "geo",
    x,
    y,
    props: {
      geo: (isCircle ? "ellipse" : "rectangle") as unknown as TLGeoShape["props"]["geo"],
      dash: "draw",
      url: "",
      w,
      h,
      growY: 0,
      scale: 1,
      labelColor: "black",
      color: colorName(action.color) as unknown as TLGeoShape["props"]["color"],
      fill: "none",
      size: "m",
      font: "sans",
      align: "middle",
      verticalAlign: "middle",
      richText: toRichText(""),
    },
  };
}

function actionToShape(action: BoardAction, key: string): TLShapePartial | null {
  switch (action.action) {
    case "write_text":
    case "note":
      return textShape(key, action);
    case "write_latex":
      return mathShape(key, action);
    case "draw_box":
    case "circle":
      return geoShape(key, action);
    case "pause":
    case "highlight":
    case "strike":
    case "draw_arrow":
      return null;
    default:
      return null;
  }
}

function planSteps(plan: LessonPlan | CorrectionPlan) {
  return plan.type === "lesson_plan" ? plan.steps : plan.fix_steps;
}

function getStepLabel(plan: LessonPlan | CorrectionPlan, index: number, script: DarijaScript) {
  const labels = plan.type === "lesson_plan" ? lessonLabels[script] : correctionLabels[script];
  return labels[index] ?? (plan.type === "lesson_plan" ? plan.steps[index]?.kind ?? `Step ${index + 1}` : `Step ${index + 1}`);
}

export default function TutorBoard() {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [script, setScript] = useState<DarijaScript>("latin");
  const [intent, setIntent] = useState<SessionIntent>("correct");
  const [problem, setProblem] = useState("f(x)=3x^2+2x");
  const [attempt, setAttempt] = useState("f'(x)=3x+2");
  const [stepIndex, setStepIndex] = useState(-1);
  const [renderedStep, setRenderedStep] = useState(-1);
  const [revealedHints, setRevealedHints] = useState(1);
  const [showPractice, setShowPractice] = useState(false);
  const [started, setStarted] = useState(false);
  const boardWrapRef = useRef<HTMLDivElement | null>(null);

  const t = ui[script];
  const lesson = useMemo(() => getM1Lesson(script), [script]);
  const correction = useMemo(() => getM1Correction(script), [script]);
  const activePlan: LessonPlan | CorrectionPlan = intent === "explain" ? lesson : correction;
  const steps = planSteps(activePlan);
  const currentStep = stepIndex >= 0 ? steps[stepIndex] : null;
  const atEnd = stepIndex >= steps.length - 1;

  const clearBoard = useCallback(() => {
    if (!editor) return;
    const ids = editor.getCurrentPageShapeIds();
    if (ids.size > 0) editor.deleteShapes([...ids]);
  }, [editor]);

  const renderUpTo = useCallback(
    (target: number) => {
      if (!editor) return;
      clearBoard();
      const toRender = steps.slice(0, target + 1);
      let n = 0;
      for (let i = 0; i < toRender.length; i++) {
        const step = toRender[i] as { board_actions?: BoardAction[] };
        for (let j = 0; j < (step.board_actions ?? []).length; j++) {
          const shape = actionToShape(step.board_actions![j], `shape:${i}:${j}:${n++}`);
          if (shape) editor.createShapes([shape]);
        }
      }
      editor.zoomToFit({ animation: { duration: 180 } });
      setRenderedStep(target);
    },
    [editor, clearBoard, steps],
  );

  useEffect(() => {
    if (!editor) return;
    if (stepIndex < 0) {
      clearBoard();
      setRenderedStep(-1);
      return;
    }
    if (renderedStep !== stepIndex) renderUpTo(stepIndex);
  }, [editor, stepIndex, renderedStep, renderUpTo, clearBoard]);

  useEffect(() => {
    // reset when switching language (keep it clean)
    setStepIndex(-1);
    setRenderedStep(-1);
    setRevealedHints(1);
    setShowPractice(false);
    setStarted(false);
  }, [script]);

  const startIntent = (nextIntent: SessionIntent) => {
    setIntent(nextIntent);
    setStarted(true);
    setShowPractice(false);
    setRevealedHints(1);
    setRenderedStep(-1);
    setStepIndex(0);
  };

  const continueStep = () => {
    if (!started) {
      setStarted(true);
      setStepIndex(0);
      return;
    }
    setStepIndex((s) => Math.min(s + 1, steps.length - 1));
  };

  const jumpToStep = (index: number) => {
    setStarted(true);
    setStepIndex(index);
  };

  const handleHint = () => {
    setRevealedHints((h) => Math.min(3, h + 1));
  };

  const handlePractice = () => {
    setShowPractice(true);
    if (activePlan.type === "correction_plan") {
      setProblem(activePlan.similar_exercise.prompt);
      setAttempt("");
    } else if (activePlan.practice?.prompt) {
      setProblem(activePlan.practice.prompt);
      setAttempt("");
    }
  };

  const visibleHints = correction.hint_ladder.slice(0, revealedHints);
  const practiceText = activePlan.type === "correction_plan" ? activePlan.similar_exercise.prompt : activePlan.practice?.prompt;

  return (
    <main className="min-h-screen bg-[#fbfaf7] p-3 md:p-5" dir={script === "arabic" ? "rtl" : "ltr"}>
      <div className="mx-auto max-w-[1800px]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">2BAC PC • Math • M1 Dérivation</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">{t.title}</h1>
            <p className="mt-1 text-sm text-stone-600">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white p-1 shadow-sm">
            <button
              onClick={() => setScript("latin")}
              className={`rounded-xl px-3 py-2 text-sm font-medium transition ${script === "latin" ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-50"}`}
            >
              Latina
            </button>
            <button
              onClick={() => setScript("arabic")}
              className={`rounded-xl px-3 py-2 text-sm font-medium transition ${script === "arabic" ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-50"}`}
            >
              عربية
            </button>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_360px]">
          <aside className="rounded-[24px] border border-stone-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">{t.stepPath}</h2>
              <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600">
                {Math.max(0, stepIndex + 1)}/{steps.length}
              </span>
            </div>

            <div className="mt-4 space-y-2">
              {steps.map((step, index) => {
                const active = index === stepIndex;
                const done = index < stepIndex;
                return (
                  <button
                    key={(step as { id?: string }).id ?? index}
                    onClick={() => jumpToStep(index)}
                    className={`group flex w-full items-start gap-3 rounded-2xl border px-3 py-3 text-left transition ${
                      active
                        ? "border-teal-200 bg-teal-50"
                        : done
                          ? "border-stone-200 bg-stone-50 hover:bg-stone-100"
                          : "border-transparent bg-white hover:border-stone-200 hover:bg-stone-50"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                        active ? "bg-teal-700 text-white" : done ? "bg-stone-800 text-white" : "bg-stone-100 text-stone-500"
                      }`}
                    >
                      {done ? "✓" : index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className={`block text-sm font-medium ${active ? "text-teal-950" : "text-stone-800"}`}>
                        {getStepLabel(activePlan, index, script)}
                      </span>
                      <span className="mt-0.5 block line-clamp-2 text-xs text-stone-500">
                        {(step as { content_darija?: string }).content_darija ?? ""}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex gap-2">
              <button
                onClick={() => jumpToStep(0)}
                className="rounded-xl border border-stone-200 px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50"
              >
                {t.replayStep}
              </button>
              <button
                onClick={() => {
                  setStarted(true);
                  setStepIndex(steps.length - 1);
                }}
                className="rounded-xl border border-stone-200 px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50"
              >
                {t.showAll}
              </button>
            </div>

            <div className="mt-5 rounded-2xl bg-stone-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">2BAC PC</p>
              <p className="mt-1 text-sm font-medium text-stone-800">M1 — Dérivation et étude des fonctions</p>
              <p className="mt-1 text-xs text-stone-500">D1.2 • Calculer une dérivée</p>
            </div>
          </aside>

          <section className="overflow-hidden rounded-[28px] border border-stone-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${intent === "correct" ? "bg-teal-50 text-teal-700 ring-1 ring-teal-200" : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"}`}>
                  {intent === "correct" ? t.correctBadge : t.explainBadge}
                </span>
                <span className="text-sm text-stone-500">
                  {currentStep ? getStepLabel(activePlan, Math.max(0, stepIndex), script) : "MVP • Darija + FR"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    clearBoard();
                    setStepIndex(-1);
                    setRenderedStep(-1);
                    setStarted(false);
                  }}
                  className="rounded-xl px-3 py-2 text-xs font-medium text-stone-500 hover:bg-stone-50"
                >
                  {t.clear}
                </button>
              </div>
            </div>

            <div ref={boardWrapRef} className="relative h-[62vh] min-h-[520px] bg-[#fcfcfa]">
              <div className="absolute inset-0">
                <Tldraw
                  onMount={(e) => {
                    setEditor(e);
                    e.setCurrentTool("hand");
                  }}
                  hideUi={false}
                />
              </div>
              {!started && (
                <div className="pointer-events-none absolute left-4 top-4 max-w-sm rounded-2xl border border-stone-200/80 bg-white/90 p-4 shadow-sm backdrop-blur">
                  <p className="text-sm font-medium text-stone-900">{t.ready}</p>
                  <p className="mt-2 text-xs text-stone-500">
                    {script === "latin"
                      ? "Ex: nktb fonction, n7seb dérivée, w lprof ywerini fin ghalat."
                      : "مثال: نكتب fonction، نحسب la dérivée، والأستاذ يوريني فين الغلط."}
                  </p>
                </div>
              )}
              {currentStep && (
                <div className="pointer-events-none absolute bottom-4 left-4 right-4 md:left-auto md:max-w-md">
                  <div className="rounded-2xl border border-stone-200 bg-white/95 p-4 shadow-lg backdrop-blur">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                      {t.current} • {getStepLabel(activePlan, Math.max(0, stepIndex), script)}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-stone-800">{(currentStep as { content_darija?: string }).content_darija}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-stone-200 bg-stone-50/70 p-4">
              <div className="mb-3 flex flex-wrap gap-2">
                <button
                  onClick={() => startIntent("explain")}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${intent === "explain" && started ? "bg-amber-500 text-white shadow-sm" : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"}`}
                >
                  ✦ {t.chipExplain}
                </button>
                <button
                  onClick={() => startIntent("correct")}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${intent === "correct" && started ? "bg-teal-700 text-white shadow-sm" : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"}`}
                >
                  ✓ {t.chipCorrect}
                </button>
                <button
                  onClick={handleHint}
                  className="rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"
                >
                  ? {t.chipHint}
                </button>
                <button
                  onClick={handlePractice}
                  className={`rounded-full px-4 py-2 text-sm font-medium ring-1 transition ${showPractice ? "bg-stone-900 text-white ring-stone-900" : "bg-white text-stone-700 ring-stone-200 hover:bg-stone-50"}`}
                >
                  ↻ {t.chipPractice}
                </button>
              </div>

              <div className="grid gap-3 lg:grid-cols-[1fr_1fr_auto]">
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-stone-500">{t.problemLabel}</span>
                  <input
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                    placeholder={t.problemPlaceholder}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-stone-500">{t.attemptLabel}</span>
                  <input
                    value={attempt}
                    onChange={(e) => setAttempt(e.target.value)}
                    className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                    placeholder={t.attemptPlaceholder}
                  />
                </label>
                <div className="flex items-end">
                  <button
                    onClick={continueStep}
                    className="w-full rounded-2xl bg-stone-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 lg:w-auto"
                  >
                    {atEnd && started ? t.done : t.continue}
                    <span className="ml-2 text-stone-300">→</span>
                  </button>
                </div>
              </div>
              <p className="mt-2 text-xs text-stone-500">
                {script === "latin"
                  ? "Astuce: khtar chi chip, wmen b3d rkiz 3la 'Kmel' bach t-chouf step b step."
                  : "نصيحة: ختار شي chip، ومن بعد ركّز على 'كمل' باش تشوف خطوة بخطوة."}
              </p>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-[24px] border border-stone-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-stone-900">{t.profCard}</h2>
                <span className="text-xs text-stone-400">{t.confidence}: {Math.round(correction.confidence * 100)}%</span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-2xl bg-stone-50 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">{t.current}</p>
                  <p className="mt-1 text-sm leading-6 text-stone-800">
                    {currentStep ? (currentStep as { content_darija?: string }).content_darija : t.ready}
                  </p>
                </div>

                {intent === "correct" ? (
                  <>
                    <div className="rounded-2xl border border-green-200 bg-green-50 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-green-700">{t.whatRight}</p>
                      <ul className="mt-2 space-y-1 text-sm text-green-900">
                        {correction.correct_parts.map((p) => (
                          <li key={p.step_ref} className="flex gap-2"><span className="mt-0.5">✓</span><span>{p.note}</span></li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-700">{t.whyLabel}</p>
                      <p className="mt-2 text-sm leading-6 text-amber-950">
                        {correction.mistake?.why_wrong_darija}
                      </p>
                      {correction.mistake && (
                        <p className="mt-2 rounded-xl bg-white/70 px-3 py-2 font-mono text-xs text-amber-900">
                          {correction.mistake.correct_rule_fr}
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="rounded-2xl border border-teal-200 bg-teal-50 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">{t.ruleLabel}</p>
                    <p className="mt-2 text-sm leading-6 text-teal-950">{lesson.title}</p>
                    <p className="mt-2 text-sm font-medium text-teal-900">{t.finalAnswer}: {lesson.final_answer}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-[24px] border border-stone-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-stone-900">{t.hintLabel}</h3>
                <button onClick={handleHint} className="text-xs font-medium text-teal-700 hover:text-teal-800">
                  {t.revealHint}
                </button>
              </div>
              <div className="mt-3 space-y-2">
                {visibleHints.map((h) => (
                  <div key={h.level} className="rounded-2xl bg-stone-50 px-3 py-2.5 text-sm text-stone-700">
                    <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-stone-200 text-[11px] font-semibold text-stone-700">
                      {h.level}
                    </span>
                    {h.hint}
                  </div>
                ))}
              </div>
            </div>

            <div className={`rounded-[24px] border p-4 shadow-sm transition ${showPractice ? "border-teal-200 bg-teal-50/40" : "border-stone-200 bg-white"}`}>
              <h3 className="text-sm font-semibold text-stone-900">{t.practiceLabel}</h3>
              <p className="mt-2 text-sm leading-6 text-stone-700">
                <span className="font-medium text-stone-500">{t.practicePrompt} </span>
                {practiceText}
              </p>
              {showPractice && (
                <p className="mt-3 text-xs text-teal-700">
                  {script === "latin" ? "Welleh mzyan — 7awel t7ello f lboard." : "مزيان — حاول تحلو ف اللوحة."}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
