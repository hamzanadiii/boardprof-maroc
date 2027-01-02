"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BoardAction, CorrectionPlan, DarijaScript, LessonPlan } from "@/types/tutor";
import { getM1Lesson, getM1PracticeExercises, type PracticeDifficulty, type PracticeExercise } from "@/lib/mock/m1-derivation";
import { BoardStage } from "@/components/board/BoardStage";
import { layoutStepActions, type RenderItem } from "@/lib/board/layout";
import { displayTextForAction } from "@/lib/board/latex";

type Mode = "fhemni" | "s7e7";

type UI = {
  brand: string;
  fhemni: string;
  s7e7: string;
  continue: string;
  replay: string;
  step: string;
  writing: string;
  done: string;
  yourAnswer: string;
  problem: string;
  showAnswer: string;
  hideAnswer: string;
  answerLabel: string;
  hint: string;
  readyTitle: string;
  readyBodyFhemni: string;
  readyBodyS7e7: string;
  pickExercise: string;
  easy: string;
  medium: string;
  hard: string;
  all: string;
  checkAnswer: string;
  solveTogether: string;
  tryAgain: string;
  correctMsg: string;
  incorrectMsg: string;
  typeAnswer: string;
  uploadPhoto: string;
  photoAdded: string;
  onBoard: string;
  lessonMode: string;
  exerciseMode: string;
  writeHere: string;
  answerPlaceholder: string;
  needAnswer: string;
  nextExercise: string;
  startLesson: string;
  onBoardHint: string;
  removePhoto: string;
  showSolution: string;
  yourTry: string;
  boardReady: string;
  lessonDone: string;
  practiceThis: string;
};

const ui: Record<DarijaScript, UI> = {
  latin: {
    brand: "BoardProf",
    fhemni: "Fhemni",
    s7e7: "S7e7 liya",
    continue: "Kmel",
    replay: "3awd",
    step: "Khitwa",
    writing: "lprof kaykteb...",
    done: "Safi ?",
    yourAnswer: "Jawbk",
    problem: "Lmochkil",
    showAnswer: "Chouf l7al",
    hideAnswer: "Khbbi l7al",
    answerLabel: "L7al s7i7",
    hint: "Tlemih",
    readyTitle: "Salam! Ana lprof dyalk.",
    readyBodyFhemni: "Ghadi nfhmk d-dars b l-amthila, step by step, 7ta yban lik koulchi.",
    readyBodyS7e7: "Hna fin katjarrb. Khtar tamrin, 7ellou f l-board ola kteb/ssowwer jawabk, o ana ns7e7 lik.",
    pickExercise: "Khtar tamrin",
    easy: "Sahl",
    medium: "Moyen",
    hard: "S3ib",
    all: "Koulchi",
    checkAnswer: "S7e7 liya",
    solveTogether: "N7ello m3a b3d",
    tryAgain: "3awd jarrb",
    correctMsg: "S7i7! Mzyan bzaf. Bghiti tamrin okhor?",
    incorrectMsg: "Mazal chwiya. Mashi mochkil — yallah n7elloha m3a b3d.",
    typeAnswer: "Kteb jawabk",
    uploadPhoto: "Sifet tswira",
    photoAdded: "Tswira tzadet",
    onBoard: "7ell f l-board",
    lessonMode: "Fhemni (dars)",
    exerciseMode: "S7e7 liya (tmrinat)",
    writeHere: "Kteb hna...",
    answerPlaceholder: "matalan: f'(x) = 6x + 2",
    needAnswer: "Kteb jawabk (ola sifet tswira) bach ns7e7 lik.",
    nextExercise: "Tamrin jdid",
    startLesson: "Bda d-dars",
    onBoardHint: "Kteb l-jawab dyalk direct f l-board, ola zed tswira.",
    removePhoto: "7iyyed",
    showSolution: "Chouf l7al",
    yourTry: "Daba jarrb nta",
    boardReady: "L-board wajed. Kteb, rsm, w 7ell b ra7tek.",
    lessonDone: "Kmlna d-dars! Daba jarrb tamrin bach tfixi.",
    practiceThis: "Jarrb hada",
  },
  arabic: {
    brand: "BoardProf",
    fhemni: "\u0641\u0647\u0645\u0646\u064a",
    s7e7: "\u0635\u062d\u0651\u062d \u0644\u064a\u0627",
    continue: "\u0643\u0645\u0651\u0644",
    replay: "\u0639\u0627\u0648\u062f",
    step: "\u062e\u0637\u0648\u0629",
    writing: "\u0627\u0644\u0623\u0633\u062a\u0627\u0630 \u0643\u0627\u064a\u0643\u062a\u0628...",
    done: "\u0635\u0627\u0641\u064a \u2713",
    yourAnswer: "\u062c\u0648\u0627\u0628\u0643",
    problem: "\u0627\u0644\u0645\u0634\u0643\u0644",
    showAnswer: "\u0634\u0648\u0641 \u0627\u0644\u062d\u0644",
    hideAnswer: "\u062e\u0628\u0651\u064a \u0627\u0644\u062d\u0644",
    answerLabel: "\u0627\u0644\u062d\u0644 \u0627\u0644\u0635\u062d\u064a\u062d",
    hint: "\u062a\u0644\u0645\u064a\u062d",
    readyTitle: "\u0633\u0644\u0627\u0645! \u0623\u0646\u0627 \u0627\u0644\u0623\u0633\u062a\u0627\u0630 \u062f\u064a\u0627\u0644\u0643.",
    readyBodyFhemni: "\u063a\u0627\u062f\u064a \u0646\u0641\u0647\u0645\u0643 \u0627\u0644\u062f\u0631\u0633 \u0628\u0627\u0644\u0623\u0645\u062b\u0644\u0629\u060c \u062e\u0637\u0648\u0629 \u0628\u062e\u0637\u0648\u0629\u060c \u062d\u062a\u0649 \u064a\u0628\u0627\u0646 \u0644\u064a\u0643 \u0643\u0644\u0634\u064a.",
    readyBodyS7e7: "\u0647\u0646\u0627 \u0641\u064a\u0646 \u0643\u0627\u062a\u062c\u0631\u0651\u0628. \u062e\u062a\u0627\u0631 \u062a\u0645\u0631\u064a\u0646\u060c \u062d\u0644\u0651\u0648 \u0641 \u0627\u0644\u0644\u0648\u062d\u0629 \u0648\u0644\u0627 \u0635\u0648\u0651\u0631 \u062c\u0648\u0627\u0628\u0643\u060c \u0648\u0623\u0646\u0627 \u0646\u0635\u062d\u0651\u062d \u0644\u064a\u0643.",
    pickExercise: "\u062e\u062a\u0627\u0631 \u062a\u0645\u0631\u064a\u0646",
    easy: "\u0633\u0627\u0647\u0644",
    medium: "\u0645\u062a\u0648\u0633\u0637",
    hard: "\u0635\u0639\u064a\u0628",
    all: "\u0627\u0644\u0643\u0644",
    checkAnswer: "\u0635\u062d\u0651\u062d \u0644\u064a\u0627",
    solveTogether: "\u0646\u062d\u0644\u0651\u0648 \u0645\u0639 \u0628\u0639\u0636",
    tryAgain: "\u0639\u0627\u0648\u062f \u062c\u0631\u0651\u0628",
    correctMsg: "\u0635\u062d\u064a\u062d! \u0645\u0632\u064a\u0627\u0646 \u0628\u0632\u0627\u0641. \u0628\u063a\u064a\u062a\u064a \u062a\u0645\u0631\u064a\u0646 \u0622\u062e\u0631\u061f",
    incorrectMsg: "\u0645\u0627\u0632\u0627\u0644 \u0634\u0648\u064a\u0629. \u0645\u0627\u0634\u064a \u0645\u0634\u0643\u0644 \u2014 \u064a\u0627\u0644\u0644\u0627\u0647 \u0646\u062d\u0644\u0651\u0648\u0647\u0627 \u0645\u0639 \u0628\u0639\u0636.",
    typeAnswer: "\u0643\u062a\u0628 \u062c\u0648\u0627\u0628\u0643",
    uploadPhoto: "\u0632\u064a\u062f \u062a\u0635\u0648\u064a\u0631\u0629 \u0641\u0627\u0644\u0644\u0648\u062d\u0629",
    photoAdded: "\u0627\u0644\u062a\u0635\u0648\u064a\u0631\u0629 \u062a\u0632\u0627\u062f\u062a",
    onBoard: "\u062d\u0644\u0651 \u0641 \u0627\u0644\u0644\u0648\u062d\u0629",
    lessonMode: "\u0641\u0647\u0645\u0646\u064a (\u062f\u0631\u0633)",
    exerciseMode: "\u0635\u062d\u0651\u062d \u0644\u064a\u0627 (\u062a\u0645\u0627\u0631\u064a\u0646)",
    writeHere: "\u0643\u062a\u0628 \u0647\u0646\u0627...",
    answerPlaceholder: "\u0645\u062b\u0627\u0644: f'(x) = 6x + 2",
    needAnswer: "\u0643\u062a\u0628 \u062c\u0648\u0627\u0628\u0643 \u0641 \u0627\u0644\u0644\u0648\u062d\u0629 (\u0648\u0644\u0627 \u0632\u064a\u062f \u062a\u0635\u0648\u064a\u0631\u0629) \u0628\u0627\u0634 \u0646\u0635\u062d\u0651\u062d \u0644\u064a\u0643.",
    nextExercise: "\u062a\u0645\u0631\u064a\u0646 \u062c\u062f\u064a\u062f",
    startLesson: "\u0628\u062f\u0627 \u0627\u0644\u062f\u0631\u0633",
    onBoardHint: "\u0643\u062a\u0628 \u0627\u0644\u062c\u0648\u0627\u0628 \u062f\u064a\u0627\u0644\u0643 \u0645\u0628\u0627\u0634\u0631\u0629 \u0641\u0648\u0642 \u0627\u0644\u0644\u0648\u062d\u0629\u060c \u0648\u0644\u0627 \u0632\u064a\u062f \u062a\u0635\u0648\u064a\u0631\u0629.",
    removePhoto: "\u062d\u064a\u0651\u062f",
    showSolution: "\u0634\u0648\u0641 \u0627\u0644\u062d\u0644",
    yourTry: "\u062f\u0627\u0628\u0627 \u062c\u0631\u0651\u0628 \u0646\u062a\u0627",
    boardReady: "\u0627\u0644\u0644\u0648\u062d\u0629 \u0648\u0627\u062c\u062f\u0629. \u0643\u062a\u0628\u060c \u0631\u0633\u0645\u060c \u0648\u062d\u0644\u0651 \u0628\u0631\u0627\u062d\u062a\u0643.",
    lessonDone: "\u0643\u0645\u0644\u0646\u0627 \u0627\u0644\u062f\u0631\u0633! \u062f\u0627\u0628\u0627 \u062c\u0631\u0651\u0628 \u062a\u0645\u0631\u064a\u0646 \u0628\u0627\u0634 \u062a\u062b\u0628\u0651\u062a.",
    practiceThis: "\u062c\u0631\u0651\u0628 \u0647\u0627\u062f\u0627",
  },
};

const lessonLabels: Record<DarijaScript, string[]> = {
  latin: ["Nfhmou lmochkil", "La r\u00e8gle", "N'appliquiw", "Nkemlou l7sab", "Ntiija"],
  arabic: ["\u0646\u0641\u0647\u0645\u0648 \u0627\u0644\u0645\u0634\u0643\u0644", "\u0627\u0644\u0642\u0627\u0639\u062f\u0629", "\u0646\u0637\u0628\u0651\u0642\u0648", "\u0646\u0643\u0645\u0644\u0648 \u0627\u0644\u062d\u0633\u0627\u0628", "\u0627\u0644\u0646\u062a\u064a\u062c\u0629"],
};

const correctionLabels: Record<DarijaScript, string[]> = {
  latin: ["Chno gal", "Fin lghalat", "Rappel la r\u00e8gle", "N7ello m3a b3d", "Ntiija s7i7a"],
  arabic: ["\u0634\u0646\u0648 \u0642\u0627\u0644", "\u0641\u064a\u0646 \u0627\u0644\u063a\u0644\u0637", "\u062a\u0630\u0643\u064a\u0631 \u0628\u0627\u0644\u0642\u0627\u0639\u062f\u0629", "\u0646\u062d\u0644\u0651\u0648 \u0645\u0639 \u0628\u0639\u0636", "\u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u0627\u0644\u0635\u062d\u064a\u062d\u0629"],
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
  // slower, more "prof writing" feel
  return full.length > 40 ? 34 : 48;
}

function normalizeAnswer(s: string) {
  return s
    .toLowerCase()
    .replace(/[\u2019\u2018`]/g, "'")
    .replace(/\s+/g, "")
    .replace(/[\u2212\u2013]/g, "-")
    .replace(/[\u00d7\u00b7*]/g, "*")
    .replace(/\u00b2/g, "^2")
    .replace(/\u00b3/g, "^3")
    .replace(/\u2074/g, "^4")
    .replace(/\u2032/g, "'");
}
function answersMatch(student: string, expected: string) {
  const a = normalizeAnswer(student);
  const b = normalizeAnswer(expected);
  if (!a || !b) return false;
  if (a === b) return true;
  const stripPrefix = (x: string) => x.replace(/^[a-z]\s*'?\s*\(\s*x\s*\)\s*=\s*/i, "");
  return stripPrefix(a) === stripPrefix(b);
}

function buildProblemActions(ex: PracticeExercise, script: DarijaScript): BoardAction[] {
  const title = script === "latin" ? "Tamrin" : "\u062a\u0645\u0631\u064a\u0646";
  const prompt = script === "latin" ? "7seb la d\u00e9riv\u00e9e:" : "\u062d\u0633\u0628 \u0627\u0644\u0645\u0634\u062a\u0642\u0629:";
  const expr = ex.prompt.replace(/^.*?(?=[fgh]\s*\(\s*x\s*\)\s*=)/i, "").trim() || ex.prompt;
  return [
    { action: "write_text", text: `${title} · ${ex.difficulty.toUpperCase()}`, x: 120, y: 90, color: "#78716c", size: 20 },
    { action: "write_text", text: prompt, x: 160, y: 150, color: "#1c1917", size: 28 },
    { action: "write_latex", latex: expr, x: 160, y: 210, color: "#1c1917", size: 40 },
    { action: "draw_box", x: 140, y: 130, w: 620, h: 150, color: "#0f766e" },
    { action: "note", text: script === "latin" ? "Kteb jawabk f l-board, men b3d dir \"S7e7 liya\"." : "\u0643\u062a\u0628 \u062c\u0648\u0627\u0628\u0643 \u0641 \u0627\u0644\u0644\u0648\u062d\u0629\u060c \u0645\u0646 \u0628\u0639\u062f \u062f\u064a\u0631 \"\u0635\u062d\u0651\u062d \u0644\u064a\u0627\".", x: 160, y: 330, color: "#78716c", size: 18 },
  ];
}

function diffBadge(diff: PracticeDifficulty, t: UI) {
  if (diff === "easy") return { label: t.easy, cls: "bg-emerald-50 text-emerald-700 ring-emerald-200/80" };
  if (diff === "medium") return { label: t.medium, cls: "bg-amber-50 text-amber-700 ring-amber-200/80" };
  return { label: t.hard, cls: "bg-rose-50 text-rose-700 ring-rose-200/80" };
}

export default function TutorBoard() {
  const [script, setScript] = useState<DarijaScript>("latin");
  const [mode, setMode] = useState<Mode>("fhemni");
  const [stepIndex, setStepIndex] = useState(-1);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const [progress, setProgress] = useState<Progress>({ actionIndex: 999, char: 999999, done: true });
  const [speed, setSpeed] = useState<Speed>(1);
  const [paused, setPaused] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // S7e7 liya state
  const [difficulty, setDifficulty] = useState<PracticeDifficulty | "all">("all");
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [studentAnswer, setStudentAnswer] = useState("");
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<"idle" | "correct" | "incorrect" | "need_answer">("idle");
  const [correctionStepIndex, setCorrectionStepIndex] = useState(-1);
  const [correctionPlaying, setCorrectionPlaying] = useState(false);

  const t = ui[script];
  const lesson = useMemo(() => getM1Lesson(script), [script]);
  const exercises = useMemo(() => getM1PracticeExercises(script), [script]);

  const filteredExercises = useMemo(
    () => (difficulty === "all" ? exercises : exercises.filter((e) => e.difficulty === difficulty)),
    [exercises, difficulty],
  );

  const selectedExercise = useMemo(
    () => exercises.find((e) => e.id === selectedExerciseId) ?? filteredExercises[0] ?? exercises[0] ?? null,
    [exercises, filteredExercises, selectedExerciseId],
  );

  useEffect(() => {
    if (!selectedExerciseId && exercises[0]) setSelectedExerciseId(exercises[0].id);
  }, [exercises, selectedExerciseId]);

  useEffect(() => {
    // keep selection valid when script changes
    if (selectedExerciseId && !exercises.some((e) => e.id === selectedExerciseId)) {
      setSelectedExerciseId(exercises[0]?.id ?? null);
    }
  }, [exercises, selectedExerciseId]);

  // Fhemni plan
  const activePlan: LessonPlan | CorrectionPlan = lesson;
  const fhemniSteps = planSteps(activePlan);
  const currentFhemniStep = stepIndex >= 0 ? fhemniSteps[stepIndex] : null;
  const fhemniAtEnd = stepIndex >= fhemniSteps.length - 1;

  // S7e7 correction plan
  const correctionPlan: CorrectionPlan | null = selectedExercise?.correction ?? null;
  const correctionSteps = correctionPlan ? planSteps(correctionPlan) : [];
  const currentCorrectionStep = correctionStepIndex >= 0 ? correctionSteps[correctionStepIndex] : null;
  const correctionAtEnd = correctionStepIndex >= correctionSteps.length - 1;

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

  // Which actions are we animating?
  const activeActions = useMemo(() => {
    if (mode === "fhemni") {
      if (stepIndex < 0) return [] as BoardAction[];
      return ((fhemniSteps[stepIndex] as { board_actions?: BoardAction[] })?.board_actions ?? []).filter((a) => a.action !== "pause");
    }
    // s7e7
    if (!correctionPlaying || correctionStepIndex < 0) return [] as BoardAction[];
    return ((correctionSteps[correctionStepIndex] as { board_actions?: BoardAction[] })?.board_actions ?? []).filter((a) => a.action !== "pause");
  }, [mode, stepIndex, fhemniSteps, correctionPlaying, correctionStepIndex, correctionSteps]);

  const startRun = useCallback((actions: BoardAction[], start: Progress, runId: number) => {
    clearTimers();
    setIsWriting(true);
    let t = 0;
    const scaled = (ms: number) => Math.max(0, Math.round(ms / speedRef.current));
    const gap = () => scaled(550);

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
        push(() => setProgress({ actionIndex: j, char: 0, done: false }), 140);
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
    }, t + scaled(120));
  }, [clearTimers, schedule]);

  // Animation trigger (fhemni steps or s7e7 correction steps)
  useEffect(() => {
    const shouldPlay = mode === "fhemni" ? stepIndex >= 0 : (correctionPlaying && correctionStepIndex >= 0);
    if (!shouldPlay) {
      clearTimers();
      runRef.current++;
      setIsWriting(false);
      setPaused(false);
      if (mode === "fhemni" && stepIndex < 0) setProgress({ actionIndex: 999, char: 999999, done: true });
      return;
    }
    clearTimers();
    const runId = ++runRef.current;
    setIsWriting(true);
    setPaused(false);
    const start: Progress = { actionIndex: -1, char: 0, done: false };
    setProgress(start);
    startRun(activeActions, start, runId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, stepIndex, correctionStepIndex, correctionPlaying, script, selectedExerciseId]);

  useEffect(() => {
    // reset on script change
    setStepIndex(-1);
    setCorrectionStepIndex(-1);
    setCorrectionPlaying(false);
    setRevealedHints(0);
    setShowAnswer(false);
    clearTimers();
    runRef.current++;
    setIsWriting(false);
    setPaused(false);
    setCheckResult("idle");
  }, [script, clearTimers]);

  const startFhemni = () => {
    setMode("fhemni");
    setRevealedHints(0);
    setShowAnswer(false);
    setStepIndex(0);
    setCorrectionPlaying(false);
    setCorrectionStepIndex(-1);
  };

  const startS7e7 = () => {
    setMode("s7e7");
    setStepIndex(-1);
    setCorrectionStepIndex(-1);
    setCorrectionPlaying(false);
    setRevealedHints(0);
    setCheckResult("idle");
  };

  const finishStepNow = useCallback(() => {
    clearTimers();
    runRef.current++;
    setIsWriting(false);
    setPaused(false);
    setProgress({ actionIndex: 999, char: 999999, done: true });
  }, [clearTimers]);

  const goReplay = () => {
    clearTimers();
    runRef.current++;
    setPaused(false);
    pausedRef.current = false;
    setRevealedHints(0);
    if (mode === "fhemni") {
      setStepIndex((i) => (i < 0 ? 0 : i));
    } else {
      setCorrectionStepIndex((i) => (i < 0 ? 0 : i));
      setCorrectionPlaying(true);
    }
  };

  const pausePlayback = () => {
    if (!isWriting || pausedRef.current) return;
    clearTimers();
    runRef.current++;
    setPaused(true);
    pausedRef.current = true;
    setIsWriting(false);
  };

  const resumePlayback = () => {
    if (!pausedRef.current) return;
    setPaused(false);
    pausedRef.current = false;
    const runId = ++runRef.current;
    startRun(activeActions, progressRef.current, runId);
  };

  const replayCurrentAction = () => {
    const actionIdx = progressRef.current.actionIndex;
    const idx = mode === "fhemni" ? stepIndex : correctionStepIndex;
    if (idx < 0 || actionIdx < 0 || actionIdx >= activeActions.length) {
      goReplay();
      return;
    }
    clearTimers();
    runRef.current++;
    setPaused(false);
    pausedRef.current = false;
    setIsWriting(true);
    const runId = runRef.current;
    startRun(activeActions, { actionIndex: actionIdx, char: 0, done: false }, runId);
  };

  const goPrevAction = () => {
    const idx = mode === "fhemni" ? stepIndex : correctionStepIndex;
    if (idx < 0 || activeActions.length === 0) return;
    clearTimers();
    runRef.current++;
    setPaused(false);
    pausedRef.current = false;
    setIsWriting(false);
    const curr = progressRef.current.actionIndex;
    const target = Math.max(-1, (progressRef.current.done ? activeActions.length - 1 : curr) - 1);
    if (target < 0) {
      setProgress({ actionIndex: -1, char: 0, done: false });
      return;
    }
    if (target >= activeActions.length - 1) {
      setProgress({ actionIndex: 999, char: 999999, done: true });
    } else {
      setProgress({ actionIndex: target, char: 999999, done: false });
    }
  };

  const goNextAction = () => {
    const idx = mode === "fhemni" ? stepIndex : correctionStepIndex;
    if (idx < 0 || activeActions.length === 0) return;
    if (progressRef.current.done) {
      if (mode === "fhemni") goNextFhemni();
      else goNextCorrection();
      return;
    }
    clearTimers();
    runRef.current++;
    setPaused(false);
    pausedRef.current = false;
    const curr = progressRef.current.actionIndex;
    if (curr < 0) {
      setIsWriting(false);
      if (activeActions.length === 1) setProgress({ actionIndex: 999, char: 999999, done: true });
      else setProgress({ actionIndex: 0, char: 999999, done: false });
      return;
    }
    const action = activeActions[curr];
    const fullLen = action ? displayTextForAction(action).length : 0;
    const isMidText = isTextAction(action) && progressRef.current.char < fullLen;
    if (isMidText) {
      setIsWriting(false);
      if (curr >= activeActions.length - 1) setProgress({ actionIndex: 999, char: 999999, done: true });
      else setProgress({ actionIndex: curr, char: 999999, done: false });
      return;
    }
    const target = Math.min(activeActions.length - 1, curr + 1);
    setIsWriting(false);
    if (target >= activeActions.length - 1) {
      setProgress({ actionIndex: 999, char: 999999, done: true });
    } else {
      setProgress({ actionIndex: target, char: 999999, done: false });
    }
  };

  const goNextFhemni = () => {
    if (stepIndex < 0) {
      setStepIndex(0);
      return;
    }
    if (!progressRef.current.done) {
      finishStepNow();
      return;
    }
    setStepIndex((i) => Math.min(fhemniSteps.length - 1, i + 1));
  };

  const goNextCorrection = () => {
    if (correctionStepIndex < 0) {
      setCorrectionStepIndex(0);
      return;
    }
    if (!progressRef.current.done) {
      finishStepNow();
      return;
    }
    setCorrectionStepIndex((i) => Math.min(correctionSteps.length - 1, i + 1));
  };

  // S7e7 actions
  const checkAnswerNow = () => {
    if (!selectedExercise) return;
    const hasText = studentAnswer.trim().length > 0;
    const hasPhoto = !!uploadedPhoto;
    if (hasText && answersMatch(studentAnswer, selectedExercise.expectedAnswer)) {
      setCheckResult("correct");
      setCorrectionPlaying(false);
      setCorrectionStepIndex(-1);
      return;
    }
    // No typed answer: student may have written/drawn on the board or placed a photo on it.
    // We can't auto-grade board drawings here, so open guided correction together.
    if (!hasText && !hasPhoto) {
      setCheckResult("incorrect");
      setCorrectionPlaying(true);
      setCorrectionStepIndex(0);
      setRevealedHints(0);
      return;
    }
    // Photo-only or wrong typed text: go to guided correction.
    setCheckResult("incorrect");
    setCorrectionPlaying(true);
    setCorrectionStepIndex(0);
    setRevealedHints(0);
  };

  const openExercise = (ex: PracticeExercise) => {
    setMode("s7e7");
    setSelectedExerciseId(ex.id);
    setStudentAnswer("");
    setUploadedPhoto(null);
    setCheckResult("idle");
    setCorrectionPlaying(false);
    setCorrectionStepIndex(-1);
    setRevealedHints(0);
    setStepIndex(-1);
    clearTimers();
    runRef.current++;
    setIsWriting(false);
    setPaused(false);
    setProgress({ actionIndex: 999, char: 999999, done: true });
    setDrawerOpen(false);
  };

  const onPickPhoto = (file: File | null) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPhoto((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    // Put the picture directly on the board so the student can point/annotate it.
    window.dispatchEvent(new CustomEvent("boardprof:add-image", { detail: { file } }));
  };

  // Build visible render items for the board.
  const { items, focusActions, allActions } = useMemo(() => {
    const out: RenderItem[] = [];
    const allVisible: BoardAction[] = [];

    if (mode === "fhemni") {
      if (stepIndex < 0) return { items: out, focusActions: [] as BoardAction[], allActions: allVisible };

      for (let i = 0; i < stepIndex; i++) {
        const step = fhemniSteps[i] as { id?: string; board_actions?: BoardAction[] };
        const acts = step.board_actions ?? [];
        allVisible.push(...acts);
        out.push(...layoutStepActions(step, `s${i}-${(step as { id?: string }).id ?? i}`, acts));
      }

      const current = fhemniSteps[stepIndex] as { id?: string; board_actions?: BoardAction[] };
      const acts = (current?.board_actions ?? []).filter((a) => a.action !== "pause");
      const currentFull = layoutStepActions(current ?? {}, `s${stepIndex}-${(current as { id?: string } | undefined)?.id ?? stepIndex}`, acts);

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
      const focus = acts.length > 0 ? acts : visibleActs;
      return { items: out, focusActions: focus, allActions: allVisible };
    }

    // S7E7 mode
    if (!selectedExercise) return { items: out, focusActions: [] as BoardAction[], allActions: allVisible };

    // Always show the problem on the board
    const problemActs = buildProblemActions(selectedExercise, script);
    allVisible.push(...problemActs);
    out.push(...layoutStepActions({ id: selectedExercise.id }, `p-${selectedExercise.id}`, problemActs));

    // Show student's typed answer on board (as a note/text) if present
    if (studentAnswer.trim()) {
      const ansActs: BoardAction[] = [
        { action: "note", text: (script === "latin" ? "Jawbk: " : "\u062c\u0648\u0627\u0628\u0643: ") + studentAnswer.trim(), x: 160, y: 380, color: checkResult === "correct" ? "#15803d" : "#1d4ed8", size: 22 },
      ];
      allVisible.push(...ansActs);
      out.push(...layoutStepActions({ id: "ans" }, `ans-${selectedExercise.id}`, ansActs));
    }

    // If correction is playing, animate correction steps below
    if (correctionPlaying && correctionStepIndex >= 0) {
      for (let i = 0; i < correctionStepIndex; i++) {
        const step = correctionSteps[i] as { id?: string; board_actions?: BoardAction[] };
        const acts = step.board_actions ?? [];
        const shiftedActs = acts.map((a) => ({ ...a, y: (a.y ?? 0) + 320, to: a.to ? { ...a.to, y: a.to.y + 320 } : a.to, from: a.from ? { ...a.from, y: a.from.y + 320 } : a.from }));
        allVisible.push(...shiftedActs);
        out.push(...layoutStepActions(step, `c${i}-${(step as { id?: string }).id ?? i}`, shiftedActs));
      }

      const current = correctionSteps[correctionStepIndex] as { id?: string; board_actions?: BoardAction[] };
      const acts = (current?.board_actions ?? []).filter((a) => a.action !== "pause");
      const shiftedActs = acts.map((a) => ({ ...a, y: (a.y ?? 0) + 320, to: a.to ? { ...a.to, y: a.to.y + 320 } : a.to, from: a.from ? { ...a.from, y: a.from.y + 320 } : a.from }));
      const currentFull = layoutStepActions(current ?? {}, `c${correctionStepIndex}-${(current as { id?: string } | undefined)?.id ?? correctionStepIndex}`, shiftedActs);

      const visibleActionCount = progress.done ? shiftedActs.length : Math.max(0, progress.actionIndex + 1);
      const visibleActs = shiftedActs.slice(0, visibleActionCount);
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
      const focus = shiftedActs.length > 0 ? shiftedActs : visibleActs;
      // focus should include the problem too
      return { items: out, focusActions: [...problemActs, ...focus], allActions: allVisible };
    }

    return { items: out, focusActions: problemActs, allActions: allVisible };
  }, [mode, stepIndex, fhemniSteps, progress, selectedExercise, script, studentAnswer, checkResult, correctionPlaying, correctionStepIndex, correctionSteps]);

  const visibleHints = correctionPlan ? correctionPlan.hint_ladder.slice(0, revealedHints) : [];
  const actionCount = activeActions.length;
  const shownActionCount = progress.done ? actionCount : Math.max(0, Math.min(actionCount, progress.actionIndex + 1));
  const currentActionNumber = actionCount === 0 ? 0 : Math.max(1, Math.min(actionCount, shownActionCount || 1));

  const activeStepLabel = mode === "fhemni"
    ? (stepIndex >= 0 ? getStepLabel(activePlan, stepIndex, script) : "")
    : (correctionStepIndex >= 0 && correctionPlan ? getStepLabel(correctionPlan, correctionStepIndex, script) : t.solveTogether);

  const activeStepContent = mode === "fhemni"
    ? ((currentFhemniStep as { content_darija?: string } | null)?.content_darija ?? "")
    : ((currentCorrectionStep as { content_darija?: string } | null)?.content_darija ?? "");

  const showBottomPanel = mode === "fhemni" ? stepIndex >= 0 : (correctionPlaying && correctionStepIndex >= 0);
  const atEnd = mode === "fhemni" ? fhemniAtEnd : correctionAtEnd;
  const goNext = mode === "fhemni" ? goNextFhemni : goNextCorrection;
  const activeStepCount = mode === "fhemni" ? fhemniSteps.length : correctionSteps.length;
  const activeStepIdx = mode === "fhemni" ? stepIndex : correctionStepIndex;

  return (
    <main className="h-screen w-screen overflow-hidden bg-[#f3f1ec] text-stone-900" dir={script === "arabic" ? "rtl" : "ltr"}>
      <div className="flex h-full flex-col">
        {/* Header */}
        <header className="z-30 flex min-h-[60px] shrink-0 items-center justify-between gap-2 border-b border-[#ddd9d2] bg-[#faf8f4]/95 px-3 py-2 backdrop-blur-md sm:px-5">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1f3d36] text-[#f6f4ef] shadow-[0_1px_2px_rgba(28,25,23,0.18)]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 7.5 12 3l8 4.5-8 4.5-8-4.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  <path d="m7 9.3 5 2.8 5-2.8v4.9c0 .4-.2.8-.6 1L13 17c-.6.3-1.4.3-2 0l-3.4-1.8c-.4-.2-.6-.6-.6-1V9.3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="min-w-0">
                <span className="block truncate text-[15px] font-semibold leading-tight tracking-[-0.01em] text-stone-900">{t.brand}</span>
                <span className="hidden text-[11px] text-stone-500 sm:block">Math · 2BAC PC</span>
              </div>
            </div>

            <span className="hidden h-7 w-px shrink-0 bg-stone-200 md:block" />

            <div className="hidden items-center rounded-2xl border border-stone-200 bg-white/80 p-1 shadow-sm md:flex">
              <button
                onClick={() => { setMode("fhemni"); setDrawerOpen(false); }}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition ${mode === "fhemni" ? "bg-[#efe6d8] text-[#6b4a1f] shadow-sm ring-1 ring-[#e4d2b5]" : "text-stone-500 hover:text-stone-800"}`}
                aria-pressed={mode === "fhemni"}
              >
                <span className={`h-2 w-2 rounded-full ${mode === "fhemni" ? "bg-[#c47a2c]" : "bg-stone-300"}`} />
                {t.fhemni}
              </button>
              <button
                onClick={() => { setMode("s7e7"); setDrawerOpen(true); }}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition ${mode === "s7e7" ? "bg-[#e4efea] text-[#1f5f56] shadow-sm ring-1 ring-[#cfe1d9]" : "text-stone-500 hover:text-stone-800"}`}
                aria-pressed={mode === "s7e7"}
              >
                <span className={`h-2 w-2 rounded-full ${mode === "s7e7" ? "bg-[#2f7d6d]" : "bg-stone-300"}`} />
                {t.s7e7}
              </button>
            </div>

            <button
              onClick={() => setDrawerOpen(true)}
              className="hidden min-w-0 items-center gap-2 rounded-xl px-1.5 py-1 text-left transition hover:bg-stone-100/80 lg:flex"
              title="Dérivation et étude des fonctions"
            >
              <span className="shrink-0 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[10px] font-semibold tracking-[0.06em] text-stone-500">D1.2</span>
              <span className="truncate text-[13px] text-stone-500">Dérivation et étude des fonctions</span>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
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
              onClick={() => setDrawerOpen((v) => !v)}
              className={`inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl border px-2.5 transition ${drawerOpen ? "border-stone-900 bg-stone-900 text-white shadow-sm" : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50 hover:text-stone-900"}`}
              aria-label="Leçons et exercices"
              aria-pressed={drawerOpen}
              title="Leçons et exercices"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3.5" y="4.5" width="17" height="15" rx="3" stroke="currentColor" strokeWidth="1.7"/>
                <path d="M14 5v14" stroke="currentColor" strokeWidth="1.7"/>
              </svg>
              <span className="hidden text-[12px] font-semibold sm:inline">{mode === "s7e7" ? t.pickExercise : "Leçons"}</span>
            </button>
          </div>
        </header>

        {/* Mobile mode switch */}
        <div className="z-20 flex shrink-0 items-center gap-2 border-b border-[#e6e2db] bg-[#faf8f4] px-3 py-2 md:hidden">
          <div className="flex w-full items-center rounded-2xl border border-stone-200 bg-white p-1 shadow-sm">
            <button
              onClick={() => { setMode("fhemni"); setDrawerOpen(false); }}
              className={`flex-1 rounded-xl px-3 py-2 text-[13px] font-semibold transition ${mode === "fhemni" ? "bg-[#efe6d8] text-[#6b4a1f]" : "text-stone-500"}`}
              aria-pressed={mode === "fhemni"}
            >
              {t.fhemni}
            </button>
            <button
              onClick={() => { setMode("s7e7"); setDrawerOpen(true); }}
              className={`flex-1 rounded-xl px-3 py-2 text-[13px] font-semibold transition ${mode === "s7e7" ? "bg-[#e4efea] text-[#1f5f56]" : "text-stone-500"}`}
              aria-pressed={mode === "s7e7"}
            >
              {t.s7e7}
            </button>
          </div>
        </div>

        <div className="relative min-h-0 flex-1">
          <div dir="ltr" className="absolute inset-0 z-0">
            <BoardStage
              items={items}
              focusActions={focusActions}
              allActions={allActions}
              followKey={mode === "fhemni" ? (stepIndex < 0 ? "ready-f" : `f-${stepIndex}`) : (correctionPlaying ? `c-${selectedExercise?.id}-${correctionStepIndex}` : `p-${selectedExercise?.id ?? "none"}`)}
            />
          </div>

          {/* Top-left context chip */}
          <div className="pointer-events-none absolute left-3 top-3 z-20 flex max-w-[min(320px,calc(100%-1.5rem))] flex-col items-start gap-2" data-board-ui="true">
            <div className="pointer-events-auto inline-flex items-center gap-2 rounded-2xl border border-stone-200/80 bg-white/92 px-2.5 py-2 shadow-[0_6px_24px_rgba(28,25,23,0.08)] backdrop-blur-md">
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${mode === "s7e7" ? "bg-[#e8f3ef] text-[#1f5f56]" : "bg-[#f6ebdc] text-[#7a5324]"}`}>
                {mode === "s7e7" ? t.s7e7 : t.fhemni}
              </span>
              <span className="truncate text-[12px] text-stone-600">
                {mode === "s7e7"
                  ? (selectedExercise ? `${selectedExercise.difficulty === "easy" ? t.easy : selectedExercise.difficulty === "medium" ? t.medium : t.hard} · D1.2` : "D1.2")
                  : (stepIndex >= 0 ? `${t.step} ${stepIndex + 1}/${fhemniSteps.length}` : "D1.2 · Dérivation")}
              </span>
            </div>

            {mode === "s7e7" && selectedExercise && (
              <div className="pointer-events-auto w-full rounded-2xl border border-stone-200/80 bg-white/94 p-3 shadow-[0_8px_28px_rgba(28,25,23,0.08)] backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">{t.problem}</p>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${diffBadge(selectedExercise.difficulty, t).cls}`}>
                    {diffBadge(selectedExercise.difficulty, t).label}
                  </span>
                </div>
                <p className="mt-2 font-mono text-[13px] leading-6 text-stone-800 break-words">{selectedExercise.prompt}</p>
                <button
                  onClick={() => setShowAnswer((v) => !v)}
                  className="mt-2 text-[12px] font-medium text-stone-500 underline decoration-stone-300 underline-offset-2 hover:text-stone-800"
                >
                  {showAnswer ? t.hideAnswer : t.showSolution}
                </button>
                {showAnswer && (
                  <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 font-mono text-[12px] text-emerald-800 ring-1 ring-emerald-100">{selectedExercise.expectedAnswer}</p>
                )}
              </div>
            )}
          </div>

          {/* Right drawer */}
          {drawerOpen && (
            <div className="pointer-events-none absolute inset-0 z-30" data-board-ui="true">
              <button
                className="pointer-events-auto absolute inset-0 bg-stone-900/10"
                aria-label="Fermer"
                onClick={() => setDrawerOpen(false)}
              />
              <aside
                className="pointer-events-auto absolute inset-y-2 right-2 flex w-[min(360px,calc(100vw-1rem))] flex-col overflow-hidden rounded-[24px] border border-stone-200/90 bg-[#fcfcfa]/97 shadow-[0_18px_60px_rgba(28,25,23,0.18)] backdrop-blur-md sm:inset-y-3 sm:right-3"
                dir={script === "arabic" ? "rtl" : "ltr"}
              >
                <div className="border-b border-stone-200/80 px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">Parcours</p>
                      <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.01em] text-stone-900">2BAC PC · Math</h2>
                      <p className="mt-0.5 text-[12px] text-stone-500">Dérivation et étude des fonctions</p>
                    </div>
                    <button
                      onClick={() => setDrawerOpen(false)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
                      aria-label="Fermer"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
                    </button>
                  </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
                  <div className="space-y-3">
                    {/* Fhemni lesson */}
                    <div className="rounded-2xl border border-stone-200 bg-white p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#efe6d8] px-2 text-[11px] font-bold text-[#7a5324]">F</span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-stone-900">{t.fhemni}</p>
                            <p className="text-[11px] text-stone-500">{lesson.title}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => { startFhemni(); setDrawerOpen(false); }}
                          className="rounded-lg bg-[#1f3d36] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#18312b]"
                        >
                          {t.startLesson}
                        </button>
                      </div>
                      {mode === "fhemni" && stepIndex >= 0 && (
                        <div className="mt-3 space-y-1">
                          {fhemniSteps.map((step, index) => {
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
                                  setDrawerOpen(false);
                                }}
                                className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-start transition ${active ? "bg-stone-900 text-white shadow-sm" : "text-stone-600 hover:bg-stone-50 hover:text-stone-900"}`}
                              >
                                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${active ? "bg-white/15 text-white ring-1 ring-white/20" : done ? "bg-teal-100 text-teal-700" : "bg-stone-100 text-stone-400"}`}>
                                  {done ? "?" : index + 1}
                                </span>
                                <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{getStepLabel(activePlan, index, script)}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* S7e7 liya exercises */}
                    <div className="rounded-2xl border border-stone-200 bg-white p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#e4efea] px-2 text-[11px] font-bold text-[#1f5f56]">S</span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-stone-900">{t.s7e7}</p>
                            <p className="text-[11px] text-stone-500">{t.pickExercise}</p>
                          </div>
                        </div>
                        <span className="rounded-full bg-stone-100 px-2 py-1 text-[10px] font-semibold text-stone-500">{exercises.length}</span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(["all", "easy", "medium", "hard"] as const).map((d) => {
                          const label = d === "all" ? t.all : d === "easy" ? t.easy : d === "medium" ? t.medium : t.hard;
                          const active = difficulty === d;
                          return (
                            <button
                              key={d}
                              onClick={() => setDifficulty(d)}
                              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${active ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"}`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-3 space-y-1.5">
                        {filteredExercises.map((ex, idx) => {
                          const active = selectedExercise?.id === ex.id && mode === "s7e7";
                          const badge = diffBadge(ex.difficulty, t);
                          return (
                            <button
                              key={ex.id}
                              onClick={() => openExercise(ex)}
                              className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-start transition ${active ? "border-[#bfd8ce] bg-[#f3f8f6]" : "border-stone-200 bg-stone-50/40 hover:bg-stone-50"}`}
                            >
                              <span className={`mt-0.5 inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 text-[10px] font-bold ${active ? "bg-[#1f5f56] text-white" : "bg-stone-200 text-stone-600"}`}>{idx + 1}</span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold ring-1 ${badge.cls}`}>{badge.label}</span>
                                </div>
                                <p className="mt-1 truncate font-mono text-[12px] text-stone-800">{ex.prompt}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-dashed border-stone-200 bg-white/60 p-3">
                      <p className="text-[12px] font-semibold text-stone-700">Prochains chapitres</p>
                      <div className="mt-2 space-y-1.5">
                        {[
                          { code: "M2", title: "Limites et continuit?" },
                          { code: "M3", title: "Suites numériques" },
                          { code: "M4", title: "Fonctions logarithmiques" },
                        ].map((c) => (
                          <div key={c.code} className="flex items-center gap-2 rounded-xl px-2 py-2 text-stone-400">
                            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-stone-100 px-1.5 text-[10px] font-semibold text-stone-500">{c.code}</span>
                            <span className="truncate text-[12px]">{c.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          )}

          {/* Main panel: Fhemni lesson player OR S7e7 exercise workspace */}
          {mode === "fhemni" ? (
            showBottomPanel ? (
              <div className="pointer-events-none absolute inset-x-2 bottom-2 z-20 sm:inset-x-auto sm:bottom-5 sm:left-1/2 sm:w-[min(860px,calc(100%-2rem))] sm:-translate-x-1/2" dir={script === "arabic" ? "rtl" : "ltr"}>
                <div className="pointer-events-auto rounded-[24px] border border-stone-200/80 bg-[#fcfcfa]/96 p-3.5 shadow-[0_12px_44px_rgba(28,25,23,0.14)] backdrop-blur-md sm:p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c47a2c] text-[13px] font-bold text-white shadow-sm">
                        {stepIndex + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a5a24]">{activeStepLabel}</p>
                          <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-500">{currentActionNumber}/{Math.max(1, actionCount)}</span>
                          {isWriting && (
                            <span className="inline-flex items-center gap-1.5 text-[11px] text-stone-400">
                              <span className={`inline-block h-1.5 w-1.5 rounded-full ${paused ? "bg-amber-500" : "animate-pulse bg-[#c47a2c]"}`} />
                              {paused ? "Pause" : t.writing}
                            </span>
                          )}
                        </div>
                        <p className="mt-2 text-[15px] leading-7 text-stone-800 sm:text-[18px] sm:leading-8">
                          {activeStepContent}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5 self-end sm:max-w-[260px] sm:self-start">
                      <div className="mr-auto flex items-center gap-1 sm:mr-0">
                        <IconBtn onClick={goPrevAction} label="Précédent" icon="prev" />
                        <IconBtn onClick={() => (paused ? resumePlayback() : pausePlayback())} label={paused ? "Reprendre" : "Pause"} icon={paused ? "play" : "pause"} active={paused} />
                        <IconBtn onClick={goNextAction} label="Suivant" icon="next" />
                      </div>
                      <SpeedPicker speed={speed} setSpeed={setSpeed} onChange={(s) => { setSpeed(s); speedRef.current = s; if (isWriting && !pausedRef.current && stepIndex >= 0) { const runId = ++runRef.current; startRun(activeActions, progressRef.current, runId); } }} />
                      <button onClick={goReplay} className="rounded-xl px-2.5 py-2 text-[13px] font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-800" title={t.replay}>↺</button>
                      <button onClick={goNext} className="inline-flex items-center gap-2 rounded-xl bg-[#1f3d36] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#18312b]">
                        {atEnd && !isWriting ? t.done : t.continue}
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="opacity-70" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-1.5 sm:ps-12">
                      {fhemniSteps.map((_, i) => (
                        <button key={i} onClick={() => { clearTimers(); runRef.current++; setIsWriting(false); setPaused(false); pausedRef.current = false; setStepIndex(i); }} className={`h-1.5 rounded-full transition-all ${i === stepIndex ? "w-7 bg-[#c47a2c]" : i < stepIndex ? "w-3 bg-stone-700" : "w-3 bg-stone-200 hover:bg-stone-300"}`} aria-label={`Step ${i + 1}`} />
                      ))}
                    </div>
                    {actionCount > 0 && (
                      <div className="flex items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {activeActions.map((_, i) => {
                          const shown = progress.done || i < shownActionCount;
                          const active = !progress.done && i === progress.actionIndex;
                          return (
                            <button key={i} onClick={() => { clearTimers(); runRef.current++; setPaused(false); pausedRef.current = false; setIsWriting(false); const isLast = i >= activeActions.length - 1; setProgress(isLast ? { actionIndex: 999, char: 999999, done: true } : { actionIndex: i, char: 999999, done: false }); }} className={`h-6 min-w-6 shrink-0 rounded-md px-1 text-[10px] font-semibold transition ${active ? "bg-[#c47a2c] text-white" : shown ? "bg-stone-200 text-stone-700 hover:bg-stone-300" : "bg-stone-100 text-stone-400 hover:bg-stone-200"}`} title={`Action ${i + 1}`}>{i + 1}</button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {stepIndex >= 0 && fhemniAtEnd && progress.done && (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5">
                      <p className="text-[13px] font-medium text-emerald-900">{t.lessonDone}</p>
                      <button onClick={() => { setMode("s7e7"); setDrawerOpen(true); }} className="shrink-0 rounded-xl bg-emerald-700 px-3 py-2 text-[12px] font-semibold text-white hover:bg-emerald-800">{t.practiceThis}</button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="pointer-events-none absolute inset-x-3 bottom-4 z-20 flex justify-center sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2">
                <div className="pointer-events-auto flex max-w-[min(760px,calc(100vw-1.5rem))] flex-col items-center gap-3 rounded-[24px] border border-stone-200/80 bg-[#fcfcfa]/95 p-5 text-center shadow-[0_12px_44px_rgba(28,25,23,0.12)] backdrop-blur-md">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8a5a24]">M1 · Dérivation</p>
                  <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-stone-900 sm:text-[28px]">{lesson.title}</h2>
                  <p className="max-w-[560px] text-[14px] leading-7 text-stone-600">{t.readyBodyFhemni}</p>
                  <button onClick={startFhemni} className="inline-flex items-center gap-2 rounded-2xl bg-[#1f3d36] px-5 py-3 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#18312b]">
                    {t.startLesson}
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </button>
                </div>
              </div>
            )
          ) : (
            /* S7e7 mode: exercise + answer workspace */
            <div className="pointer-events-none absolute inset-x-2 bottom-2 z-20 sm:inset-x-auto sm:bottom-4 sm:left-1/2 sm:w-[min(920px,calc(100%-2rem))] sm:-translate-x-1/2" dir={script === "arabic" ? "rtl" : "ltr"}>
              <div className="pointer-events-auto rounded-[24px] border border-stone-200/80 bg-[#fcfcfa]/96 p-3.5 shadow-[0_12px_44px_rgba(28,25,23,0.14)] backdrop-blur-md sm:p-4">
                {selectedExercise ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1f5f56]">{t.yourTry}</span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${diffBadge(selectedExercise.difficulty, t).cls}`}>{diffBadge(selectedExercise.difficulty, t).label}</span>
                        </div>
                        <p className="mt-1 text-[13px] text-stone-500">{t.onBoardHint}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setDrawerOpen(true)} className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-[12px] font-medium text-stone-600 hover:bg-stone-50">{t.pickExercise}</button>
                      </div>
                    </div>

                    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
                      <label className="block">
                        <span className="mb-1.5 block text-[12px] font-medium text-stone-600">{t.typeAnswer}</span>
                        <div className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-3 py-2 shadow-sm focus-within:border-[#7fb3a7] focus-within:ring-2 focus-within:ring-[#dcebe7]">
                          <span className="font-mono text-[12px] text-stone-400">f′(x)=</span>
                          <input
                            value={studentAnswer}
                            onChange={(e) => { setStudentAnswer(e.target.value); if (checkResult !== "idle") setCheckResult("idle"); }}
                            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); checkAnswerNow(); } }}
                            placeholder={t.answerPlaceholder}
                            className="min-w-0 flex-1 bg-transparent text-[14px] text-stone-900 outline-none placeholder:text-stone-300"
                            dir="ltr"
                          />
                        </div>
                      </label>

                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("boardprof:set-tool", { detail: { tool: "pen" } }))} className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-[12px] font-semibold text-stone-700 hover:bg-stone-50" title={t.onBoardHint}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20l3.5-1 9.8-9.8a1 1 0 0 0 0-1.4L15.2 5.7a1 1 0 0 0-1.4 0L4 15.5 3 19zM12.5 7 17 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          {t.onBoard}
                        </button>
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-[12px] font-semibold text-stone-700 hover:bg-stone-50">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h3l2-2h6l2 2h3v12H4V7Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><circle cx="12" cy="13" r="3" stroke="currentColor" strokeWidth="1.6"/></svg>
                          {uploadedPhoto ? t.photoAdded : t.uploadPhoto}
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => { onPickPhoto(e.target.files?.[0] ?? null); e.currentTarget.value = ""; }} />
                        </label>
                        <button onClick={checkAnswerNow} className="inline-flex items-center gap-2 rounded-xl bg-[#1f5f56] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#184d46]">
                          {t.checkAnswer}
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12 4 4 10-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </button>
                      </div>
                    </div>

                    {uploadedPhoto && (
                      <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white px-3 py-2">
                        <img src={uploadedPhoto} alt="Réponse" className="h-14 w-14 rounded-lg object-cover ring-1 ring-stone-200" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[12px] font-medium text-stone-700">{t.photoAdded}</p>
                          <p className="text-[11px] text-stone-400">{t.onBoardHint}</p>
                        </div>
                        <button onClick={() => { if (uploadedPhoto) URL.revokeObjectURL(uploadedPhoto); setUploadedPhoto(null); }} className="rounded-lg px-2 py-1 text-[12px] text-stone-500 hover:bg-stone-100">{t.removePhoto}</button>
                      </div>
                    )}

                    {checkResult !== "idle" && (
                      <div className={`rounded-2xl px-4 py-3 ring-1 ${checkResult === "correct" ? "bg-emerald-50 text-emerald-900 ring-emerald-200" : checkResult === "need_answer" ? "bg-amber-50 text-amber-900 ring-amber-200" : "bg-[#f8f3ee] text-stone-800 ring-[#eadfce]"}`}>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-[14px] font-medium">
                            {checkResult === "correct" ? t.correctMsg : checkResult === "need_answer" ? t.needAnswer : t.incorrectMsg}
                          </p>
                          <div className="flex items-center gap-2">
                            {checkResult !== "correct" && (
                              <button onClick={() => { setCorrectionPlaying(true); setCorrectionStepIndex(0); setCheckResult("incorrect"); setRevealedHints(0); }} className="rounded-xl bg-[#1f3d36] px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#18312b]">
                                {t.solveTogether}
                              </button>
                            )}
                            {checkResult === "correct" && (
                              <button onClick={() => { const idx = filteredExercises.findIndex((e) => e.id === selectedExercise.id); const next = filteredExercises[(idx + 1) % filteredExercises.length]; if (next) openExercise(next); }} className="rounded-xl bg-emerald-700 px-3 py-2 text-[12px] font-semibold text-white hover:bg-emerald-800">
                                {t.nextExercise}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Correction playback (inside S7e7) */}
                    {correctionPlaying && correctionStepIndex >= 0 && (
                      <div className="rounded-2xl border border-stone-200 bg-white/90 p-3">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                          <div className="flex min-w-0 flex-1 items-start gap-3">
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1f5f56] text-[12px] font-bold text-white">{correctionStepIndex + 1}</div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1f5f56]">{activeStepLabel}</p>
                                <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-500">{currentActionNumber}/{Math.max(1, actionCount)}</span>
                                {isWriting && <span className="inline-flex items-center gap-1.5 text-[11px] text-stone-400"><span className={`inline-block h-1.5 w-1.5 rounded-full ${paused ? "bg-amber-500" : "animate-pulse bg-[#1f5f56]"}`} />{paused ? "Pause" : t.writing}</span>}
                              </div>
                              <p className="mt-1.5 text-[14px] leading-7 text-stone-800 sm:text-[16px]">{activeStepContent}</p>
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
                          <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                            <IconBtn onClick={goPrevAction} label="Précédent" icon="prev" />
                            <IconBtn onClick={() => (paused ? resumePlayback() : pausePlayback())} label={paused ? "Reprendre" : "Pause"} icon={paused ? "play" : "pause"} active={paused} />
                            <IconBtn onClick={goNextAction} label="Suivant" icon="next" />
                            <button onClick={() => setRevealedHints((h) => Math.min(correctionPlan?.hint_ladder.length ?? 0, h + 1))} className="rounded-xl px-2.5 py-2 text-[12px] font-medium text-amber-700 transition hover:bg-amber-50" title={t.hint}>\U0001F4A1</button>
                            <button onClick={goReplay} className="rounded-xl px-2.5 py-2 text-[13px] font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-800" title={t.replay}>↺</button>
                            <button onClick={goNext} className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-3.5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-stone-800">
                              {atEnd && !isWriting ? t.done : t.continue}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-8 text-center">
                    <p className="text-[15px] font-medium text-stone-800">{t.pickExercise}</p>
                    <p className="mt-1 text-[13px] text-stone-500">{t.readyBodyS7e7}</p>
                    <button onClick={() => setDrawerOpen(true)} className="mt-4 rounded-xl bg-[#1f5f56] px-4 py-2.5 text-[13px] font-semibold text-white">{t.pickExercise}</button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function IconBtn({ onClick, label, icon, active = false }: { onClick: () => void; label: string; icon: "prev" | "next" | "play" | "pause"; active?: boolean }) {
  return (
    <button onClick={onClick} className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition ${active ? "bg-amber-50 text-amber-700 hover:bg-amber-100" : "text-stone-500 hover:bg-stone-100 hover:text-stone-800"}`} title={label} aria-label={label}>
      {icon === "prev" && <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      {icon === "next" && <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      {icon === "play" && <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7V5z"/></svg>}
      {icon === "pause" && <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>}
    </button>
  );
}

function SpeedPicker({ speed, setSpeed, onChange }: { speed: Speed; setSpeed: (s: Speed) => void; onChange: (s: Speed) => void }) {
  return (
    <div className="flex items-center rounded-xl border border-stone-200/90 bg-stone-100/60 p-0.5">
      {([0.75, 1, 1.5] as Speed[]).map((s) => (
        <button key={s} onClick={() => { if (s === speed) return; onChange(s); }} className={`rounded-[9px] px-2 py-1.5 text-[11px] font-semibold transition ${speed === s ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-200/60" : "text-stone-500 hover:text-stone-800"}`} aria-pressed={speed === s} title={`Vitesse ${s}x`}>
          {s}x
        </button>
      ))}
    </div>
  );
}
