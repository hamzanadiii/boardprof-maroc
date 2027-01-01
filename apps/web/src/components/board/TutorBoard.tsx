"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BoardAction, CorrectionPlan, DarijaScript, LessonPlan } from "@/types/tutor";
import { getM1Correction, getM1Lesson } from "@/lib/mock/m1-derivation";
import { BoardStage } from "@/components/board/BoardStage";
import { layoutStepActions, type RenderItem } from "@/lib/board/layout";
import { displayTextForAction } from "@/lib/board/latex";

type SessionIntent = "explain" | "correct";

type UI = {
  brand: string;
  explain: string;
  correct: string;
  continue: string;
  replay: string;
  clear: string;
  readyTitle: string;
  readyBody: string;
  step: string;
  of: string;
  writing: string;
  done: string;
  yourAnswer: string;
  problem: string;
  showAnswer: string;
  hideAnswer: string;
  answerLabel: string;
  rule: string;
  hint: string;
  nextHint: string;
  practice: string;
  tryOnBoard: string;
};

const ui: Record<DarijaScript, UI> = {
  latin: {
    brand: "BoardProf",
    explain: "Fhemni",
    correct: "S7e7 jawbi",
    continue: "Kmel",
    replay: "3awd",
    clear: "Mse7",
    readyTitle: "Salam! Ana lprof dyalk.",
    readyBody: "Khtar \u00ab Fhemni \u00bb bach nchra7 lik, ola \u00ab S7e7 jawbi \u00bb bach n9ad lik. Ghadi nkteb lik 3la lboard, step by step.",
    step: "Khitwa",
    of: "mn",
    writing: "lprof kaykteb...",
    done: "Safi \u2713",
    yourAnswer: "Jawbk",
    problem: "Lmochkil",
    showAnswer: "Chouf l7al",
    hideAnswer: "Khbbi l7al",
    answerLabel: "L7al s7i7",
    rule: "R\u00e8gle",
    hint: "Tlemih",
    nextHint: "Tlemih okhor",
    practice: "Tamrin",
    tryOnBoard: "Jarrb 7ello f lboard",
  },
  arabic: {
    brand: "BoardProf",
    explain: "\u0641\u0647\u0645\u0646\u064a",
    correct: "\u0635\u062d\u0651\u062d \u062c\u0648\u0627\u0628\u064a",
    continue: "\u0643\u0645\u0651\u0644",
    replay: "\u0639\u0627\u0648\u062f",
    clear: "\u0645\u0633\u062d",
    readyTitle: "\u0633\u0644\u0627\u0645! \u0623\u0646\u0627 \u0627\u0644\u0623\u0633\u062a\u0627\u0630 \u062f\u064a\u0627\u0644\u0643.",
    readyBody: "\u062e\u062a\u0627\u0631 \u00ab \u0641\u0647\u0645\u0646\u064a \u00bb \u0628\u0627\u0634 \u0646\u0634\u0631\u062d \u0644\u064a\u0643\u060c \u0648\u0644\u0627 \u00ab \u0635\u062d\u0651\u062d \u062c\u0648\u0627\u0628\u064a \u00bb \u0628\u0627\u0634 \u0646\u0642\u0627\u062f \u0644\u064a\u0643. \u063a\u0627\u062f\u064a \u0646\u0643\u062a\u0628 \u0644\u064a\u0643 \u0639\u0644\u0649 \u0627\u0644\u0644\u0648\u062d\u0629\u060c \u062e\u0637\u0648\u0629 \u0628\u062e\u0637\u0648\u0629.",
    step: "\u062e\u0637\u0648\u0629",
    of: "\u0645\u0646",
    writing: "\u0627\u0644\u0623\u0633\u062a\u0627\u0630 \u0643\u0627\u064a\u0643\u062a\u0628...",
    done: "\u0635\u0627\u0641\u064a \u2713",
    yourAnswer: "\u062c\u0648\u0627\u0628\u0643",
    problem: "\u0627\u0644\u0645\u0634\u0643\u0644",
    showAnswer: "\u0634\u0648\u0641 \u0627\u0644\u062d\u0644",
    hideAnswer: "\u062e\u0628\u0651\u064a \u0627\u0644\u062d\u0644",
    answerLabel: "\u0627\u0644\u062d\u0644 \u0627\u0644\u0635\u062d\u064a\u062d",
    rule: "\u0627\u0644\u0642\u0627\u0639\u062f\u0629",
    hint: "\u062a\u0644\u0645\u064a\u062d",
    nextHint: "\u062a\u0644\u0645\u064a\u062d \u0622\u062e\u0631",
    practice: "\u062a\u0645\u0631\u064a\u0646",
    tryOnBoard: "\u062c\u0631\u0651\u0628 \u062d\u0644\u0651\u0648 \u0641 \u0627\u0644\u0644\u0648\u062d\u0629",
  },
};

const lessonLabels: Record<DarijaScript, string[]> = {
  latin: ["Nfhmou lmochkil", "La r\u00e8gle", "N'appliquiw", "Nkemlou l7sab", "Ntiija"],
  arabic: ["\u0646\u0641\u0647\u0645\u0648 \u0627\u0644\u0645\u0634\u0643\u0644", "\u0627\u0644\u0642\u0627\u0639\u062f\u0629", "\u0646\u0637\u0628\u0651\u0642\u0648", "\u0646\u0643\u0645\u0644\u0648 \u0627\u0644\u062d\u0633\u0627\u0628", "\u0627\u0644\u0646\u062a\u064a\u062c\u0629"],
};

const correctionLabels: Record<DarijaScript, string[]> = {
  latin: ["Jawab dyalk", "Fin lghalat", "Rappel la r\u00e8gle", "Tashih", "Ntiija s7i7a"],
  arabic: ["\u062c\u0648\u0627\u0628\u0643", "\u0641\u064a\u0646 \u0627\u0644\u063a\u0644\u0637", "\u062a\u0630\u0643\u064a\u0631 \u0628\u0627\u0644\u0642\u0627\u0639\u062f\u0629", "\u0627\u0644\u062a\u0635\u062d\u064a\u062d", "\u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u0627\u0644\u0635\u062d\u064a\u062d\u0629"],
};

function planSteps(plan: LessonPlan | CorrectionPlan) {
  return plan.type === "lesson_plan" ? plan.steps : plan.fix_steps;
}

function getStepLabel(plan: LessonPlan | CorrectionPlan, index: number, script: DarijaScript) {
  const labels = plan.type === "lesson_plan" ? lessonLabels[script] : correctionLabels[script];
  return labels[index] ?? (plan.type === "lesson_plan" ? plan.steps[index]?.kind ?? `Step ${index + 1}` : `Step ${index + 1}`);
}

type Progress = { actionIndex: number; char: number; done: boolean };
type Speed = 0.75 | 1 | 1.5;

function isTextAction(action: BoardAction) {
  return action.action === "write_text" || action.action === "write_latex" || action.action === "note";
}

function actionCharBudget(action: BoardAction) {
  const full = displayTextForAction(action);
  return Math.min(full.length, 42);
}

function actionCharStepMs(action: BoardAction) {
  const full = displayTextForAction(action);
  return full.length > 40 ? 18 : 28;
}

export default function TutorBoard() {
  const [script, setScript] = useState<DarijaScript>("latin");
  const [intent, setIntent] = useState<SessionIntent>("correct");
  const [stepIndex, setStepIndex] = useState(-1);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const [progress, setProgress] = useState<Progress>({ actionIndex: 999, char: 999999, done: true });
  const [speed, setSpeed] = useState<Speed>(1);
  const [paused, setPaused] = useState(false);

  const t = ui[script];
  const lesson = useMemo(() => getM1Lesson(script), [script]);
  const correction = useMemo(() => getM1Correction(script), [script]);
  const activePlan: LessonPlan | CorrectionPlan = intent === "explain" ? lesson : correction;
  const steps = planSteps(activePlan);
  const currentStep = stepIndex >= 0 ? steps[stepIndex] : null;
  const atEnd = stepIndex >= steps.length - 1;

  const runRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const speedRef = useRef<Speed>(1);
  const pausedRef = useRef(false);
  const progressRef = useRef<Progress>({ actionIndex: 999, char: 999999, done: true });

  useEffect(() => { speedRef.current = speed; }, [speed]);
  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { progressRef.current = progress; }, [progress]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const currentActions = useMemo(() => {
    if (stepIndex < 0) return [] as BoardAction[];
    return ((steps[stepIndex] as { board_actions?: BoardAction[] })?.board_actions ?? []).filter((a) => a.action !== "pause");
  }, [steps, stepIndex]);

  const startRun = useCallback((actions: BoardAction[], start: Progress, runId: number) => {
    clearTimers();
    setIsWriting(true);
    let t = 0;
    const scaled = (ms: number) => Math.max(0, Math.round(ms / speedRef.current));
    const gap = () => scaled(420);

    const push = (fn: () => void, ms: number) => {
      t += scaled(ms);
      schedule(() => {
        if (runRef.current !== runId || pausedRef.current) return;
        fn();
      }, t);
    };

    const showActionDone = (j: number) => {
      const action = actions[j];
      if (!action) return;
      if (isTextAction(action)) {
        const full = displayTextForAction(action);
        setProgress({ actionIndex: j, char: full.length, done: false });
      } else {
        setProgress({ actionIndex: j, char: 999999, done: false });
      }
    };

    let j0 = Math.max(0, start.actionIndex);
    if (actions.length === 0) {
      setIsWriting(false);
      setProgress({ actionIndex: 999, char: 999999, done: true });
      return;
    }

    if (start.actionIndex < 0) {
      j0 = 0;
      t = 0;
    }

    // Resume within a text action
    if (start.actionIndex >= 0 && start.actionIndex < actions.length) {
      const a = actions[start.actionIndex];
      const full = isTextAction(a) ? displayTextForAction(a) : "";
      const actionDone = start.done || (isTextAction(a) ? start.char >= full.length : start.char >= 999999);
      if (isTextAction(a) && !actionDone) {
        const total = actionCharBudget(a);
        const stepMs = actionCharStepMs(a);
        const alreadyChars = Math.max(0, Math.min(start.char, full.length));
        const alreadyK = total === 0 ? total : Math.min(total, Math.floor((alreadyChars / Math.max(1, full.length)) * total));
        setProgress({ actionIndex: start.actionIndex, char: alreadyChars, done: false });
        for (let k = alreadyK + 1; k <= total; k++) {
          const chars = Math.ceil((k / total) * full.length);
          push(() => setProgress({ actionIndex: start.actionIndex, char: chars, done: false }), stepMs);
        }
        push(() => showActionDone(start.actionIndex), 0);
        t += gap();
        j0 = start.actionIndex + 1;
      } else {
        j0 = start.actionIndex + 1;
      }
    }

    for (let j = j0; j < actions.length; j++) {
      const action = actions[j];
      if (isTextAction(action)) {
        const full = displayTextForAction(action);
        const total = actionCharBudget(action);
        const stepMs = actionCharStepMs(action);
        push(() => setProgress({ actionIndex: j, char: 0, done: false }), 60);
        for (let k = 1; k <= total; k++) {
          const chars = Math.ceil((k / total) * full.length);
          push(() => setProgress({ actionIndex: j, char: chars, done: false }), stepMs);
        }
        push(() => showActionDone(j), 0);
        t += gap();
      } else {
        push(() => setProgress({ actionIndex: j, char: 999999, done: false }), 0);
        t += gap();
      }
    }

    schedule(() => {
      if (runRef.current !== runId || pausedRef.current) return;
      setIsWriting(false);
      setProgress({ actionIndex: 999, char: 999999, done: true });
    }, t + scaled(80));
  }, [clearTimers, schedule]);

  // Animation: reveal current step action-by-action, typing text actions.
  useEffect(() => {
    if (stepIndex < 0) {
      clearTimers();
      runRef.current++;
      setIsWriting(false);
      setPaused(false);
      setProgress({ actionIndex: 999, char: 999999, done: true });
      return;
    }
    clearTimers();
    const runId = ++runRef.current;
    setIsWriting(true);
    setPaused(false);
    const start: Progress = { actionIndex: -1, char: 0, done: false };
    setProgress(start);
    startRun(currentActions, start, runId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex, intent, script]);

  useEffect(() => {
    setStepIndex(-1);
    setRevealedHints(0);
    setShowAnswer(false);
    clearTimers();
    runRef.current++;
    setIsWriting(false);
    setPaused(false);
  }, [script, clearTimers]);

  const start = (next: SessionIntent) => {
    setIntent(next);
    setRevealedHints(0);
    setShowAnswer(false);
    setStepIndex(0);
  };

  const finishStepNow = useCallback(() => {
    clearTimers();
    runRef.current++;
    setIsWriting(false);
    setPaused(false);
    setProgress({ actionIndex: 999, char: 999999, done: true });
  }, [clearTimers]);

  const goNext = () => {
    if (stepIndex < 0) {
      setStepIndex(0);
      return;
    }
    if (isWriting) {
      finishStepNow();
      return;
    }
    if (stepIndex < steps.length - 1) setStepIndex((s) => s + 1);
  };

  const goReplay = () => {
    if (stepIndex < 0) return;
    const i = stepIndex;
    clearTimers();
    runRef.current++;
    setIsWriting(false);
    setPaused(false);
    setStepIndex(-1);
    window.setTimeout(() => setStepIndex(i), 0);
  };

  const pausePlayback = () => {
    if (!isWriting || paused) return;
    clearTimers();
    pausedRef.current = true;
    setPaused(true);
  };

  const resumePlayback = () => {
    if (!isWriting || !paused) return;
    const runId = ++runRef.current;
    pausedRef.current = false;
    setPaused(false);
    startRun(currentActions, progressRef.current, runId);
  };

  const replayCurrentAction = () => {
    if (stepIndex < 0 || currentActions.length === 0) return;
    const currentIdx = progressRef.current.done
      ? Math.max(0, currentActions.length - 1)
      : Math.max(0, Math.min(progressRef.current.actionIndex, currentActions.length - 1));
    const runId = ++runRef.current;
    clearTimers();
    setPaused(false);
    pausedRef.current = false;
    setIsWriting(true);
    // Keep previous actions visible, then replay the selected one.
    setProgress({ actionIndex: Math.max(-1, currentIdx - 1), char: 999999, done: false });
    startRun(currentActions, { actionIndex: currentIdx - 1, char: 999999, done: false }, runId);
  };

  const goPrevAction = () => {
    if (stepIndex < 0 || currentActions.length === 0) return;
    const target = Math.max(-1, (progressRef.current.done ? currentActions.length - 1 : progressRef.current.actionIndex) - 1);
    clearTimers();
    runRef.current++;
    setPaused(false);
    pausedRef.current = false;
    setIsWriting(false);
    if (target < 0) {
      setProgress({ actionIndex: -1, char: 0, done: false });
      return;
    }
    if (target >= currentActions.length - 1) {
      setProgress({ actionIndex: 999, char: 999999, done: true });
    } else {
      setProgress({ actionIndex: target, char: 999999, done: false });
    }
  };

  const goNextAction = () => {
    if (stepIndex < 0 || currentActions.length === 0) return;
    if (progressRef.current.done) {
      goNext();
      return;
    }
    clearTimers();
    runRef.current++;
    setPaused(false);
    pausedRef.current = false;
    const curr = progressRef.current.actionIndex;
    if (curr < 0) {
      setIsWriting(false);
      if (currentActions.length === 1) setProgress({ actionIndex: 999, char: 999999, done: true });
      else setProgress({ actionIndex: 0, char: 999999, done: false });
      return;
    }
    const action = currentActions[curr];
    const fullLen = action ? displayTextForAction(action).length : 0;
    const isMidText = isTextAction(action) && progressRef.current.char < fullLen;
    if (isMidText) {
      setIsWriting(false);
      if (curr >= currentActions.length - 1) setProgress({ actionIndex: 999, char: 999999, done: true });
      else setProgress({ actionIndex: curr, char: 999999, done: false });
      return;
    }
    const target = Math.min(currentActions.length - 1, curr + 1);
    setIsWriting(false);
    if (target >= currentActions.length - 1) {
      setProgress({ actionIndex: 999, char: 999999, done: true });
    } else {
      setProgress({ actionIndex: target, char: 999999, done: false });
    }
  };

  const onClear = () => {
    clearTimers();
    runRef.current++;
    setIsWriting(false);
    setPaused(false);
    setStepIndex(-1);
  };

  // Build visible render items (completed steps fully + current step partially).
  const { items, focusActions, allActions } = useMemo(() => {
    const out: RenderItem[] = [];
    const allVisible: BoardAction[] = [];
    if (stepIndex < 0) return { items: out, focusActions: [] as BoardAction[], allActions: allVisible };

    for (let i = 0; i < stepIndex; i++) {
      const step = steps[i] as { id?: string; board_actions?: BoardAction[] };
      const acts = step.board_actions ?? [];
      allVisible.push(...acts);
      out.push(...layoutStepActions(step, `s${i}-${(step as { id?: string }).id ?? i}`, acts));
    }

    const current = steps[stepIndex] as { id?: string; board_actions?: BoardAction[] };
    const acts = (current?.board_actions ?? []).filter((a) => a.action !== "pause");
    const currentFull = layoutStepActions(current ?? {}, `s${stepIndex}-${(current as { id?: string } | undefined)?.id ?? stepIndex}`, acts);

    // determine which actions of current step are visible based on progress
    const visibleActionCount = progress.done ? acts.length : Math.max(0, progress.actionIndex + 1);
    const visibleActs = acts.slice(0, visibleActionCount);
    allVisible.push(...visibleActs);

    const visible = currentFull
      .filter((it) => {
        const actionIdx = Number(it.id.split(":").pop());
        return actionIdx < visibleActionCount;
      })
      .map((it) => {
        const actionIdx = Number(it.id.split(":").pop());
        if (!progress.done && actionIdx === progress.actionIndex && (it.kind === "text" || it.kind === "math" || it.kind === "note")) {
          return { ...it, text: displayTextForAction(it.action).slice(0, progress.char) };
        }
        return it;
      });

    out.push(...visible);

    // Focus the whole current step (stable framing; avoids camera jumps between actions).
    const focus = acts.length > 0 ? acts : visibleActs;
    return { items: out, focusActions: focus, allActions: allVisible };
  }, [steps, stepIndex, progress]);

  const visibleHints = correction.hint_ladder.slice(0, revealedHints);
  const actionCount = currentActions.length;
  const shownActionCount = progress.done ? actionCount : Math.max(0, Math.min(actionCount, progress.actionIndex + 1));
  const currentActionNumber = actionCount === 0 ? 0 : Math.max(1, Math.min(actionCount, shownActionCount || 1));

  return (
    <main className="h-screen w-screen overflow-hidden bg-[#f7f6f3] text-stone-900" dir={script === "arabic" ? "rtl" : "ltr"}>
      <div className="flex h-full flex-col">
        {/* Top bar */}
        <header className="z-30 flex min-h-[56px] shrink-0 items-center justify-between gap-2 border-b border-[#e7e5e0] bg-[#fbfaf7]/95 px-3 py-2 backdrop-blur-md sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-white shadow-[0_1px_2px_rgba(28,25,23,0.18)]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 7.5 12 3l8 4.5-8 4.5-8-4.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  <path d="m7 9.3 5 2.8 5-2.8v4.9c0 .4-.2.8-.6 1L13 17c-.6.3-1.4.3-2 0l-3.4-1.8c-.4-.2-.6-.6-.6-1V9.3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="min-w-0">
                <span className="block truncate text-[15px] font-semibold leading-tight tracking-[-0.01em] text-stone-900">{t.brand}</span>
                <span className="hidden text-[11px] text-stone-400 sm:block">Math · 2BAC PC</span>
              </div>
            </div>
            <span className="hidden h-6 w-px shrink-0 bg-stone-200 md:block" />
            <div className="hidden min-w-0 items-center gap-2 md:flex">
              <span className="shrink-0 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[10px] font-semibold tracking-[0.06em] text-stone-500">2BAC PC</span>
              <span className="truncate text-[13px] text-stone-500">{"Dérivation et étude des fonctions"}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {stepIndex < 0 && (
              <div className="flex items-center gap-1 sm:gap-1.5">
                <button
                  onClick={() => start("explain")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-2.5 py-2 text-[12px] font-semibold text-amber-900 transition hover:bg-amber-100/80 sm:px-3"
                  title={t.explain}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                  <span className="hidden sm:inline">{t.explain}</span>
                  <span className="sm:hidden">{script === "latin" ? "Fhem" : "افهم"}</span>
                </button>
                <button
                  onClick={() => start("correct")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200/80 bg-teal-50/70 px-2.5 py-2 text-[12px] font-semibold text-teal-900 transition hover:bg-teal-100/80 sm:px-3"
                  title={t.correct}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-500" aria-hidden="true" />
                  <span className="hidden sm:inline">{t.correct}</span>
                  <span className="sm:hidden">{script === "latin" ? "S7e7" : "صحّح"}</span>
                </button>
              </div>
            )}
            <div className="flex items-center rounded-xl border border-stone-200/90 bg-stone-100/70 p-0.5">
              <button
                onClick={() => setScript("latin")}
                className={`rounded-[10px] px-2 py-1.5 text-[12px] font-medium transition sm:px-3 ${script === "latin" ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-200/60" : "text-stone-500 hover:text-stone-800"}`}
                aria-pressed={script === "latin"}
              >
                <span className="sm:hidden">La</span><span className="hidden sm:inline">Latina</span>
              </button>
              <button
                onClick={() => setScript("arabic")}
                className={`rounded-[10px] px-2 py-1.5 text-[12px] font-medium transition sm:px-3 ${script === "arabic" ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-200/60" : "text-stone-500 hover:text-stone-800"}`}
                aria-pressed={script === "arabic"}
              >
                {"العربية"}
              </button>
            </div>
            <button
              onClick={onClear}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
              title={t.clear}
              aria-label={t.clear}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 7h16M9 7V5h6v2M7 7l1 12h8l1-12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </header>

        {/* Board-first workspace */}
        <div className="relative min-h-0 flex-1">
          <div dir="ltr" className="absolute inset-0 z-0">
            <BoardStage items={items} focusActions={focusActions} allActions={allActions} followKey={stepIndex < 0 ? "ready" : `${intent}-${stepIndex}`} />
          </div>

          {/* Floating problem card (top-right) */}
          {stepIndex >= 0 && (
          <div className="pointer-events-none absolute right-3 top-3 z-20 hidden md:block">
            <div className="pointer-events-auto w-[230px] rounded-2xl border border-stone-200/80 bg-white/95 p-3.5 shadow-[0_6px_24px_rgba(28,25,23,0.08)] backdrop-blur-md">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">{t.problem}</p>
                <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-stone-500">M1</span>
              </div>
              <p className="mt-2 font-mono text-[15px] tracking-tight text-stone-900">{"f(x) = 3x\u00b2 + 2x"}</p>
              <div className="mt-2.5 rounded-xl bg-red-50/80 px-3 py-2 ring-1 ring-red-100">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-red-500/90">{t.yourAnswer}</p>
                <p className="mt-1 font-mono text-[13px] text-stone-800">{"f\u2032(x) = 3x + 2"}</p>
              </div>
              <button
                onClick={() => setShowAnswer((v) => !v)}
                className="mt-2.5 flex w-full items-center justify-between rounded-lg px-1 py-1 text-[12px] text-stone-500 transition hover:text-stone-800"
              >
                <span>{showAnswer ? t.hideAnswer : t.showAnswer}</span>
                <span className="text-stone-400">{showAnswer ? "\u2013" : "+"}</span>
              </button>
              {showAnswer && (
                <div className="mt-1 rounded-xl bg-green-50 px-3 py-2 ring-1 ring-green-100">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-green-600">{t.answerLabel}</p>
                  <p className="mt-1 font-mono text-[13px] text-green-800">{"f\u2032(x) = 6x + 2"}</p>
                </div>
              )}
            </div>
          </div>
          )}

          {/* Step rail (bottom-left, session only) */}
          {stepIndex >= 0 && (
            <div className="pointer-events-none absolute bottom-28 left-3 z-20 hidden lg:block">
              <div className="pointer-events-auto w-[236px] rounded-2xl border border-stone-200/80 bg-white/95 p-2 shadow-[0_6px_24px_rgba(28,25,23,0.08)] backdrop-blur-md">
                <div className="flex items-center justify-between gap-2 px-2 pb-1.5 pt-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                    {t.step} {stepIndex + 1}/{steps.length}
                  </p>
                  <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${intent === "correct" ? "bg-teal-50 text-teal-700" : "bg-amber-50 text-amber-700"}`}>
                    {intent === "correct" ? t.correct : t.explain}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {steps.map((step, index) => {
                    const active = index === stepIndex;
                    const done = index < stepIndex;
                    return (
                      <button
                        key={(step as { id?: string }).id ?? index}
                        onClick={() => {
                          clearTimers();
                          runRef.current++;
                          setIsWriting(false);
                          setPaused(false);
                          pausedRef.current = false;
                          setStepIndex(index);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start transition ${
                          active ? "bg-stone-900 text-white" : "text-stone-500 hover:bg-stone-100 hover:text-stone-800"
                        }`}
                      >
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          active ? "bg-white/20 text-white" : done ? "bg-teal-100 text-teal-700" : "bg-stone-100 text-stone-400"
                        }`}>
                          {done ? "\u2713" : index + 1}
                        </span>
                        <span className="truncate text-[12px]">{getStepLabel(activePlan, index, script)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Ready state: board stays clean; actions are in the top bar. */}

          {currentStep && (
            <div className="pointer-events-none absolute inset-x-2 bottom-2 z-20 sm:inset-x-auto sm:bottom-5 sm:left-1/2 sm:w-[min(760px,calc(100%-2rem))] sm:-translate-x-1/2" dir={script === "arabic" ? "rtl" : "ltr"}>
              <div className="pointer-events-auto rounded-[22px] border border-stone-200/80 bg-[#fcfcfa]/96 p-3 shadow-[0_10px_40px_rgba(28,25,23,0.12)] backdrop-blur-md sm:rounded-[24px] sm:p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-600 text-[12px] font-bold text-white shadow-sm sm:h-9 sm:w-9 sm:text-[13px]">
                      {stepIndex + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700">
                          {getStepLabel(activePlan, stepIndex, script)}
                        </p>
                        <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-500">
                          {currentActionNumber}/{Math.max(1, actionCount)}
                        </span>
                        {isWriting && (
                          <span className="inline-flex items-center gap-1.5 text-[11px] text-stone-400">
                            <span className={`inline-block h-1.5 w-1.5 rounded-full ${paused ? "bg-amber-500" : "animate-pulse bg-teal-500"}`} />
                            {paused ? "Pause" : t.writing}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[14px] leading-6 text-stone-800 sm:text-[17px] sm:leading-8">
                        {(currentStep as { content_darija?: string }).content_darija}
                      </p>

                      {visibleHints.length > 0 && (
                        <div className="mt-3 space-y-1.5 border-t border-stone-100 pt-3">
                          {visibleHints.map((h) => (
                            <div key={h.level} className="flex gap-2 text-[13px] leading-6 text-stone-600">
                              <span className="font-mono text-[11px] text-amber-600">{h.level}.</span>
                              <span>{h.hint}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5 self-end sm:max-w-[280px] sm:self-start sm:ps-1">
                    <div className="mr-auto flex items-center gap-1 sm:mr-0">
                      <button
                        onClick={goPrevAction}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
                        title="Action pr?c?dente"
                        aria-label="Action pr?c?dente"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </button>
                      <button
                        onClick={() => (paused ? resumePlayback() : pausePlayback())}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition ${paused ? "bg-amber-50 text-amber-700 hover:bg-amber-100" : "text-stone-500 hover:bg-stone-100 hover:text-stone-800"}`}
                        title={paused ? "Reprendre" : "Pause"}
                        aria-label={paused ? "Reprendre" : "Pause"}
                      >
                        {paused ? (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7V5z"/></svg>
                        ) : (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>
                        )}
                      </button>
                      <button
                        onClick={goNextAction}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
                        title="Action suivante"
                        aria-label="Action suivante"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </button>
                    </div>

                    <div className="flex items-center rounded-xl border border-stone-200/90 bg-stone-100/60 p-0.5">
                      {([0.75, 1, 1.5] as Speed[]).map((s) => (
                        <button
                          key={s}
                          onClick={() => {
                            if (s === speed) return;
                            setSpeed(s);
                            speedRef.current = s;
                            if (isWriting && !pausedRef.current && stepIndex >= 0) {
                              const runId = ++runRef.current;
                              startRun(currentActions, progressRef.current, runId);
                            }
                          }}
                          className={`rounded-[9px] px-2 py-1.5 text-[11px] font-semibold transition ${speed === s ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-200/60" : "text-stone-500 hover:text-stone-800"}`}
                          aria-pressed={speed === s}
                          title={`Vitesse ${s}x`}
                        >
                          {s}x
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setRevealedHints((h) => Math.min(correction.hint_ladder.length, h + 1))}
                      className="rounded-xl px-2.5 py-2 text-[12px] font-medium text-amber-700 transition hover:bg-amber-50"
                      title={t.hint}
                    >
                      {"\uD83D\uDCA1"}
                    </button>
                    <button
                      onClick={goReplay}
                      className="rounded-xl px-2.5 py-2 text-[13px] font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
                      title={t.replay}
                    >
                      {"\u21BA"}
                    </button>
                    <button
                      onClick={replayCurrentAction}
                      className="rounded-xl px-2 py-2 text-[11px] font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
                      title="Rejouer l'action"
                      aria-label="Rejouer l'action"
                    >
                      {"? action"}
                    </button>
                    <button
                      onClick={goNext}
                      className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-3.5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-stone-800 active:scale-[0.99] sm:px-4"
                    >
                      {atEnd && !isWriting ? t.done : t.continue}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="opacity-70" aria-hidden="true">
                        <path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-1.5 ps-0 sm:ps-11">
                    {steps.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          clearTimers();
                          runRef.current++;
                          setIsWriting(false);
                          setPaused(false);
                          pausedRef.current = false;
                          setStepIndex(i);
                        }}
                        className={`h-1.5 rounded-full transition-all ${
                          i === stepIndex ? "w-7 bg-teal-600" : i < stepIndex ? "w-3 bg-stone-700" : "w-3 bg-stone-200 hover:bg-stone-300"
                        }`}
                        aria-label={`Step ${i + 1}`}
                      />
                    ))}
                  </div>

                  {actionCount > 0 && (
                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {currentActions.map((_, i) => {
                        const shown = progress.done || i < shownActionCount;
                        const active = !progress.done && i === progress.actionIndex;
                        return (
                          <button
                            key={i}
                            onClick={() => {
                              clearTimers();
                              runRef.current++;
                              setPaused(false);
                              pausedRef.current = false;
                              setIsWriting(false);
                              const isLast = i >= currentActions.length - 1;
                              setProgress(isLast ? { actionIndex: 999, char: 999999, done: true } : { actionIndex: i, char: 999999, done: false });
                            }}
                            className={`h-6 min-w-6 shrink-0 rounded-md px-1 text-[10px] font-semibold transition ${active ? "bg-teal-600 text-white" : shown ? "bg-stone-200 text-stone-700 hover:bg-stone-300" : "bg-stone-100 text-stone-400 hover:bg-stone-200"}`}
                            title={`Action ${i + 1}`}
                            aria-label={`Action ${i + 1}`}
                          >
                            {i + 1}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}







