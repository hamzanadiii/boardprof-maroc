"use client";

import { Tldraw, toRichText, type Editor, type TLGeoShape, type TLShapePartial, type TLTextShape } from "tldraw";
import "tldraw/tldraw.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BoardAction, CorrectionPlan, DarijaScript, LessonPlan } from "@/types/tutor";
import { getM1Correction, getM1Lesson } from "@/lib/mock/m1-derivation";

type Mode = "lesson" | "correction";

type ScriptCopy = {
  title: string;
  subtitle: string;
  explain: string;
  correct: string;
  replay: string;
  prev: string;
  next: string;
  play: string;
  pause: string;
  clear: string;
  showWhy: string;
  showFix: string;
  promptPlaceholder: string;
  answerLabel: string;
  whyLabel: string;
  hintLabel: string;
  similarLabel: string;
  confidence: string;
  ready: string;
  loading: string;
  noFix: string;
  youWereRight: string;
};

const ui: Record<DarijaScript, ScriptCopy> = {
  latin: {
    title: "Board de correction (MVP interactif)",
    subtitle: "Chrahli / S7e7 lia b steps f tableau. Darija + termes scientifiques f FranÃ§ais.",
    explain: "Chrahli",
    correct: "S7e7 lia",
    replay: "Replay",
    prev: "Prev",
    next: "Next",
    play: "Play",
    pause: "Pause",
    clear: "Clear board",
    showWhy: "Weri 3lach",
    showFix: "Weri t-se7i7",
    promptPlaceholder: "Ex: 7seb la dÃ©rivÃ©e dyal f(x)=3x^2+2x ...",
    answerLabel: "Jawab/attempt",
    whyLabel: "3lach",
    hintLabel: "Hints",
    similarLabel: "Exercice kif bhalou",
    confidence: "Confidence",
    ready: "Wrek 3la Chrahli ola S7e7 lia.",
    loading: "Board kayt7der...",
    noFix: "Mafinch ghalat kbir hna.",
    youWereRight: "Chno s7i7",
  },
  arabic: {
    title: "Ù„ÙˆØ­Ø© Ø§Ù„ØªØµØ­ÙŠØ­ (MVP ØªÙØ§Ø¹Ù„ÙŠ)",
    subtitle: "Ø´Ø±Ø­ / ØªØµØ­ÙŠØ­ Ø®Ø·ÙˆØ© Ø¨Ø®Ø·ÙˆØ© ÙÙˆÙ‚ tableau. Ø§Ù„Ø¯Ø§Ø±Ø¬Ø© + Ø§Ù„Ù…ØµØ·Ù„Ø­Ø§Øª Ø§Ù„Ø¹Ù„Ù…ÙŠØ© Ø¨Ø§Ù„ÙØ±Ù†Ø³ÙŠØ©.",
    explain: "Ø´Ø±Ø­ Ù„ÙŠØ§",
    correct: "ØµØ­Ø­ Ù„ÙŠØ§",
    replay: "Replay",
    prev: "Prev",
    next: "Next",
    play: "Play",
    pause: "Pause",
    clear: "Ù…Ø³Ø­ Ø§Ù„Ù„ÙˆØ­Ø©",
    showWhy: "ÙˆØ±Ù‘ÙŠ Ø¹Ù„Ø§Ø´",
    showFix: "ÙˆØ±Ù‘ÙŠ Ø§Ù„ØªØµØ­ÙŠØ­",
    promptPlaceholder: "Ù…Ø«Ø§Ù„: Ø­Ø³Ø¨ la dÃ©rivÃ©e Ø¯ÙŠØ§Ù„ f(x)=3x^2+2x ...",
    answerLabel: "Ø§Ù„Ø¬ÙˆØ§Ø¨/attempt",
    whyLabel: "Ø¹Ù„Ø§Ø´",
    hintLabel: "Hints",
    similarLabel: "ØªÙ…Ø±ÙŠÙ† ÙƒÙŠÙ Ø¨Ø­Ø§Ù„Ùˆ",
    confidence: "Confidence",
    ready: "ÙˆØ±Ùƒ Ø¹Ù„Ù‰ Ø´Ø±Ø­ Ù„ÙŠØ§ ÙˆÙ„Ø§ ØµØ­Ø­ Ù„ÙŠØ§.",
    loading: "Ø§Ù„Ù„ÙˆØ­Ø© ÙƒØ§ØªÙˆØ¬Ø¯...",
    noFix: "Ù…Ø§ÙƒØ§ÙŠÙ†Ø´ ØºÙ„Ø· ÙƒØ¨ÙŠØ± Ù‡Ù†Ø§.",
    youWereRight: "Ø´Ù†Ùˆ ØµØ­ÙŠØ­",
  },
};

const STEP_DELAY_MS = 1200;

function toDisplayMath(latex: string) {
  return latex
    .replace(/\\cdot/g, "Â·")
    .replace(/\\,/g, " ")
    .replace(/\\left|\\right/g, "")
    .replace(/\^{([^{}]+)}/g, "^$1")
    .replace(/_{([^{}]+)}/g, "_$1")
    .replace(/[{}]/g, "")
    .replace(/\\/g, "");
}

function shapeBase(id: string, x: number, y: number) {
  return { id: id as unknown as TLShapePartial['id'], type: "text" as const, x, y };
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
      color: colorName(action.color) as unknown as TLTextShape['props']['color'],
      size: size as unknown as TLTextShape['props']['size'],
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
      color: colorName(action.color) as unknown as TLGeoShape['props']['color'],
      size: ((action.size ?? 24) >= 34 ? "xl" : (action.size ?? 24) >= 28 ? "l" : "m") as unknown as TLTextShape['props']['size'],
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
    id: id as unknown as TLShapePartial['id'],
    type: "geo",
    x,
    y,
    props: {
      geo: (isCircle ? "ellipse" : "rectangle") as unknown as TLGeoShape['props']['geo'],
      dash: "draw",
      url: "",
      w,
      h,
      growY: 0,
      scale: 1,
      labelColor: "black",
      color: colorName(action.color) as unknown as TLGeoShape['props']['color'],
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

export default function TutorBoard() {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [script, setScript] = useState<DarijaScript>("latin");
  const [mode, setMode] = useState<Mode>("correction");
  const [problem, setProblem] = useState("f(x)=3x^2+2x");
  const [attempt, setAttempt] = useState("f'(x)=3x+2");
  const [stepIndex, setStepIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [renderedStep, setRenderedStep] = useState(-1);
  const timerRef = useRef<number | null>(null);

  const t = ui[script];
  const lesson = useMemo(() => getM1Lesson(script), [script]);
  const correction = useMemo(() => getM1Correction(script), [script]);
  const activePlan: LessonPlan | CorrectionPlan = mode === "lesson" ? lesson : correction;
  const steps = planSteps(activePlan);
  const currentStep = stepIndex >= 0 ? steps[stepIndex] : null;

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
    if (!isPlaying || !editor) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      setStepIndex((s) => Math.min(s + 1, steps.length - 1));
    }, STEP_DELAY_MS);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [isPlaying, stepIndex, steps.length, editor]);

  useEffect(() => {
    // reset when switching language/mode
    setIsPlaying(false);
    setStepIndex(-1);
    setRenderedStep(-1);
  }, [script, mode]);

  const startLesson = () => {
    setMode("lesson");
    setIsPlaying(true);
    setStepIndex(0);
  };

  const startCorrection = () => {
    setMode("correction");
    setIsPlaying(true);
    setStepIndex(0);
  };

  const visibleHints = correction.hint_ladder.slice(0, Math.max(1, Math.min(3, stepIndex + 1)));

  return (
    <main className="min-h-screen bg-[#fbfaf7] p-3 md:p-5">
      <div className="mx-auto grid max-w-[1800px] gap-4 xl:grid-cols-[290px_minmax(0,1fr)_380px]">
        <aside className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">2BAC PC / Math</p>
          <h2 className="mt-2 text-xl font-semibold text-stone-900">M1 â€” DÃ©rivation</h2>
          <p className="mt-1 text-sm text-stone-500">DÃ©rivation et Ã©tude des fonctions</p>

          <div className="mt-4 space-y-2 text-sm">
            <button className="w-full rounded-lg bg-teal-50 px-3 py-2 text-left font-medium text-teal-900 ring-1 ring-teal-200">
              D1.2 Calculer une dÃ©rivÃ©e
            </button>
            <div className="rounded-lg px-3 py-2 text-stone-500">D1.1 DÃ©rivabilitÃ© / nombre dÃ©rivÃ©</div>
            <div className="rounded-lg px-3 py-2 text-stone-500">D1.4 Tangente</div>
            <div className="rounded-lg px-3 py-2 text-stone-500">D1.5 Variations / extremums</div>
          </div>

          <div className="mt-6 border-t border-stone-200 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">Darija script</p>
            <div className="flex gap-2">
              <button
                onClick={() => setScript("latin")}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${script === "latin" ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-700"}`}
              >
                Latina
              </button>
              <button
                onClick={() => setScript("arabic")}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${script === "arabic" ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-700"}`}
              >
                Ø¹Ø±Ø¨ÙŠØ©
              </button>
            </div>
            <p className="mt-3 text-xs text-stone-500">Mode: Darija + FR (scientifique)</p>
          </div>

          <div className="mt-6 rounded-xl bg-stone-50 p-3 text-sm text-stone-700">
            <p className="font-medium text-stone-900">Demo scenario (M1)</p>
            <p className="mt-1">f(x)=3x^2+2x</p>
            <p className="mt-1">Attempt: f&apos;(x)=3x+2</p>
            <p className="mt-1 text-xs text-stone-500">Mistake: D-PWR-01 (power rule)</p>
          </div>
        </aside>

        <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-3">
            <div>
              <p className="text-xs font-medium text-teal-700">BoardProf Maroc â€¢ 2BAC PC</p>
              <h1 className="text-xl font-semibold text-stone-900">{t.title}</h1>
              <p className="text-sm text-stone-600">{t.subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={startLesson} className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium hover:bg-stone-50">
                {t.explain}
              </button>
              <button onClick={startCorrection} className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800">
                {t.correct}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 bg-stone-50 px-4 py-2 text-sm">
            <span className="rounded-full bg-white px-3 py-1 text-stone-700 ring-1 ring-stone-200">
              {mode === "lesson" ? t.explain : t.correct}
            </span>
            <span className="text-stone-500">
              Step {Math.max(0, stepIndex + 1)}/{steps.length}
            </span>
            <div className="ml-auto flex flex-wrap gap-2">
              <button onClick={() => { setIsPlaying(false); setStepIndex((s) => Math.max(-1, s - 1)); }} className="rounded-md border border-stone-300 bg-white px-2.5 py-1.5 hover:bg-stone-50">{t.prev}</button>
              <button onClick={() => { if (stepIndex < 0) setStepIndex(0); setIsPlaying((p) => !p); }} className="rounded-md border border-stone-300 bg-white px-2.5 py-1.5 hover:bg-stone-50">{isPlaying ? t.pause : t.play}</button>
              <button onClick={() => { setIsPlaying(false); setStepIndex((s) => Math.min(steps.length - 1, s + 1)); }} className="rounded-md border border-stone-300 bg-white px-2.5 py-1.5 hover:bg-stone-50">{t.next}</button>
              <button onClick={() => { setIsPlaying(false); setStepIndex(0); }} className="rounded-md border border-stone-300 bg-white px-2.5 py-1.5 hover:bg-stone-50">{t.replay}</button>
              <button onClick={() => { setIsPlaying(false); clearBoard(); setStepIndex(-1); setRenderedStep(-1); }} className="rounded-md border border-stone-300 bg-white px-2.5 py-1.5 hover:bg-stone-50">{t.clear}</button>
            </div>
          </div>

          <div className="h-[62vh] min-h-[520px] border-b border-stone-200">
            <Tldraw
              onMount={(e) => {
                setEditor(e);
                e.setCurrentTool("hand");
              }}
              hideUi={false}
            />
          </div>

          <div className="grid gap-3 border-t border-stone-100 p-4 md:grid-cols-[1fr_1fr_auto]">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-500">Problem</span>
              <input value={problem} onChange={(e) => setProblem(e.target.value)} className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-600" placeholder={t.promptPlaceholder} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-500">{t.answerLabel}</span>
              <input value={attempt} onChange={(e) => setAttempt(e.target.value)} className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-600" placeholder="f'(x)=..." />
            </label>
            <div className="flex items-end gap-2">
              <button onClick={startLesson} className="rounded-xl border border-stone-300 px-4 py-3 text-sm font-medium hover:bg-stone-50">{t.explain}</button>
              <button onClick={startCorrection} className="rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white hover:bg-stone-800">{t.correct}</button>
            </div>
          </div>
        </section>

        <aside className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-stone-900">Prof panel</h2>
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600">
              {mode === "lesson" ? "Chrahli" : "S7e7 lia"}
            </span>
          </div>

          <div className="mt-4 space-y-3 text-sm">
            <div className="rounded-xl bg-stone-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Step</p>
              <p className="mt-1 text-stone-800">
                {currentStep ? currentStep.content_darija : t.ready}
              </p>
            </div>

            {mode === "correction" ? (
              <>
                <div className="rounded-xl border border-green-200 bg-green-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-green-700">{t.youWereRight}</p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-green-900">
                    {correction.correct_parts.map((p) => (
                      <li key={p.step_ref}>{p.note}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">{t.whyLabel}</p>
                  <p className="mt-1 text-amber-950">
                    {correction.mistake ? correction.mistake.why_wrong_darija : t.noFix}
                  </p>
                  {correction.mistake && (
                    <p className="mt-2 rounded-md bg-white/70 px-2 py-1 font-mono text-xs text-amber-900">
                      {correction.mistake.correct_rule_fr}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-teal-200 bg-teal-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Lesson goal</p>
                <p className="mt-1 text-teal-950">{lesson.title}</p>
                <p className="mt-2 text-teal-900">Final: {lesson.final_answer}</p>
              </div>
            )}

            <div className="rounded-xl border border-stone-200 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{t.hintLabel}</p>
              <ul className="mt-2 space-y-2 text-stone-700">
                {visibleHints.map((h) => (
                  <li key={h.level} className="rounded-lg bg-stone-50 px-2.5 py-2">
                    <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-stone-200 text-xs font-semibold text-stone-700">
                      {h.level}
                    </span>
                    {h.hint}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-stone-200 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{t.similarLabel}</p>
              <p className="mt-1 text-stone-800">{(activePlan.type === "lesson_plan" ? activePlan.practice?.prompt : activePlan.similar_exercise.prompt) ?? ""}</p>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-stone-50 px-3 py-2 text-xs text-stone-500">
              <span>{t.confidence}: {Math.round(correction.confidence * 100)}%</span>
              <span>{script === "latin" ? "Darija + FR" : "Ø§Ù„Ø¯Ø§Ø±Ø¬Ø© + FR"}</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
