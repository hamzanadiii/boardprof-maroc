import type { CorrectionPlan, LessonPlan } from "@/types/tutor";

export const m1LessonLatin: LessonPlan = {
  type: "lesson_plan",
  meta: {
    level: "2BAC",
    filiere: "PC",
    subject: "Math",
    chapter: "D\u00e9rivation et \u00e9tude des fonctions",
    objective: "D1.2",
    language_mode: "darija_fr",
    darija_script: "latin",
  },
  title: "Kifach n7sbo la d\u00e9riv\u00e9e (r\u00e8gle de la puissance)",
  prerequisites: ["Fonctions usuelles", "R\u00e8gle de puissance"],
  steps: [
    {
      id: "s1",
      kind: "intro",
      content_darija: "3ndna had la fonction. Lhadaf: n7sbo la d\u00e9riv\u00e9e dyalha.",
      board_actions: [
        { action: "write_text", text: "M1 / D\u00e9rivation", x: 120, y: 80, color: "#78716c", size: 20 },
        { action: "write_latex", latex: "f(x) = 3x^{2} + 2x", x: 160, y: 150, color: "#1c1917", size: 40 },
      ],
    },
    {
      id: "s2",
      kind: "rule",
      content_darija: "Kanst3mlo la r\u00e8gle dyal la d\u00e9riv\u00e9e dyal puissance: (x^n)' = n\u00b7x^(n-1).",
      board_actions: [
        { action: "note", text: "R\u00e8gle", x: 160, y: 250, color: "#0f766e", size: 18 },
        { action: "write_latex", latex: "(x^{n})' = n \\cdot x^{n-1}", x: 240, y: 248, color: "#0f766e", size: 32 },
        { action: "draw_box", x: 225, y: 232, w: 360, h: 68, color: "#0f766e" },
      ],
    },
    {
      id: "s3",
      kind: "compute",
      content_darija: "Kan appliquiwha 3la 3x\u00b2: kandiro 2 \u00d7 3 = 6, o l'exposant kayn9es b 1.",
      board_actions: [
        { action: "write_latex", latex: "(3x^{2})' = 2 \\cdot 3 \\cdot x^{2-1} = 6x", x: 160, y: 360, color: "#1d4ed8", size: 32 },
      ],
    },
    {
      id: "s4",
      kind: "compute",
      content_darija: "Hada terme sahl: la d\u00e9riv\u00e9e dyal 2x hiya 2.",
      board_actions: [
        { action: "write_latex", latex: "(2x)' = 2", x: 160, y: 440, color: "#1d4ed8", size: 32 },
      ],
    },
    {
      id: "s5",
      kind: "summary",
      content_darija: "Donc kanjm3o les r\u00e9sultats: f'(x) = 6x + 2. Safi, hadchi howa l7al.",
      board_actions: [
        { action: "write_latex", latex: "f'(x) = 6x + 2", x: 160, y: 540, color: "#15803d", size: 40 },
        { action: "draw_box", x: 140, y: 520, w: 320, h: 80, color: "#15803d" },
        { action: "note", text: "\u2713 r\u00e9sultat final", x: 490, y: 552, color: "#15803d", size: 18 },
      ],
    },
  ],
  final_answer: "f'(x) = 6x + 2",
  common_mistakes: [
    "Nsa yderb f l'exposant (D-PWR-01)",
    "Nsa la constante katweli 0 (D-CONST-01)",
  ],
  practice: {
    prompt: "7seb la d\u00e9riv\u00e9e dyal g(x) = 4x\u00b3 + x",
    expected_answer: "g'(x) = 12x\u00b2 + 1",
  },
};

export const m1LessonArabic: LessonPlan = {
  ...m1LessonLatin,
  meta: { ...m1LessonLatin.meta, darija_script: "arabic" },
  title: "\u0643\u064a\u0641\u0627\u0634 \u0646\u062d\u0633\u0628\u0648 la d\u00e9riv\u00e9e (\u0642\u0627\u0639\u062f\u0629 puissance)",
  steps: [
    {
      id: "s1",
      kind: "intro",
      content_darija: "\u0639\u0646\u062f\u0646\u0627 \u0647\u0627\u062f \u0627\u0644\u062f\u0627\u0644\u0629. \u0627\u0644\u0647\u062f\u0641: \u0646\u062d\u0633\u0628\u0648 la d\u00e9riv\u00e9e \u062f\u064a\u0627\u0644\u0647\u0627.",
      board_actions: [
        { action: "write_text", text: "M1 / D\u00e9rivation", x: 120, y: 80, color: "#78716c", size: 20 },
        { action: "write_latex", latex: "f(x) = 3x^{2} + 2x", x: 160, y: 150, color: "#1c1917", size: 40 },
      ],
    },
    {
      id: "s2",
      kind: "rule",
      content_darija: "\u0643\u0646\u0633\u062a\u0639\u0645\u0644\u0648 \u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u062f\u064a\u0627\u0644 la d\u00e9riv\u00e9e \u062f\u064a\u0627\u0644 puissance: (x^n)' = n\u00b7x^(n-1).",
      board_actions: [
        { action: "note", text: "\u0627\u0644\u0642\u0627\u0639\u062f\u0629", x: 160, y: 250, color: "#0f766e", size: 18 },
        { action: "write_latex", latex: "(x^{n})' = n \\cdot x^{n-1}", x: 260, y: 248, color: "#0f766e", size: 32 },
        { action: "draw_box", x: 245, y: 232, w: 360, h: 68, color: "#0f766e" },
      ],
    },
    {
      id: "s3",
      kind: "compute",
      content_darija: "\u0643\u0646\u0637\u0628\u0651\u0642\u0648\u0647\u0627 \u0639\u0644\u0649 3x\u00b2: \u0643\u0646\u062f\u064a\u0631\u0648 2 \u00d7 3 = 6\u060c \u0648 l'exposant \u0643\u064a\u0646\u0642\u0635 \u0628 1.",
      board_actions: [
        { action: "write_latex", latex: "(3x^{2})' = 2 \\cdot 3 \\cdot x^{2-1} = 6x", x: 160, y: 360, color: "#1d4ed8", size: 32 },
      ],
    },
    {
      id: "s4",
      kind: "compute",
      content_darija: "\u0647\u0627\u062f terme \u0633\u0627\u0647\u0644: la d\u00e9riv\u00e9e \u062f\u064a\u0627\u0644 2x \u0647\u064a 2.",
      board_actions: [
        { action: "write_latex", latex: "(2x)' = 2", x: 160, y: 440, color: "#1d4ed8", size: 32 },
      ],
    },
    {
      id: "s5",
      kind: "summary",
      content_darija: "\u0625\u0630\u0646 \u0643\u0646\u062c\u0645\u0639\u0648 les r\u00e9sultats: f'(x) = 6x + 2. \u0635\u0627\u0641\u064a\u060c \u0647\u0627\u062f\u0634\u064a \u0647\u0648 \u0627\u0644\u062d\u0644.",
      board_actions: [
        { action: "write_latex", latex: "f'(x) = 6x + 2", x: 160, y: 540, color: "#15803d", size: 40 },
        { action: "draw_box", x: 140, y: 520, w: 320, h: 80, color: "#15803d" },
        { action: "note", text: "\u2713 \u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u0627\u0644\u0646\u0647\u0627\u0626\u064a\u0629", x: 490, y: 552, color: "#15803d", size: 18 },
      ],
    },
  ],
  practice: {
    prompt: "\u062d\u0633\u0628 la d\u00e9riv\u00e9e \u062f\u064a\u0627\u0644 g(x) = 4x\u00b3 + x",
    expected_answer: "g'(x) = 12x\u00b2 + 1",
  },
};

export const m1CorrectionLatin: CorrectionPlan = {
  type: "correction_plan",
  meta: {
    level: "2BAC",
    filiere: "PC",
    subject: "Math",
    chapter: "D\u00e9rivation et \u00e9tude des fonctions",
    objective: "D1.2",
    language_mode: "darija_fr",
    darija_script: "latin",
  },
  problem: "7seb la d\u00e9riv\u00e9e dyal f(x) = 3x\u00b2 + 2x",
  student_attempt_summary: "f'(x) = 3x + 2",
  verdict: "incorrect",
  confidence: 0.97,
  correct_parts: [
    { step_ref: "s4", note: "La d\u00e9riv\u00e9e de 2x \u0635\u062d\u064a\u062d\u0629." },
  ],
  mistake: {
    step_ref: "s3",
    type: "rule_application",
    what_is_wrong: "Khassk tderb f l'exposant 2 (power rule).",
    why_wrong_darija: "Katban lik: f'(x) = 3x + 2. Walakin f 3x\u00b2, khass tderb f l'exposant: 2 \u00d7 3 = 6, o men b3d tn9es l'exposant b 1.",
    correct_rule_fr: "(x^n)' = n\u00b7x^(n-1)",
  },
  fix_steps: [
    {
      id: "f1",
      content_darija: "Hna fin khassna ndiro l'attention: 3x\u00b2 (exposant = 2). Had 2 khass yderd yedreb.",
      board_actions: [
        { action: "write_text", text: "3x\u00b2  \u2190  exposant = 2", x: 160, y: 150, color: "#dc2626", size: 34 },
      ],
    },
    {
      id: "f2",
      content_darija: "N appliquiw la r\u00e8gle: (3x\u00b2)' = 2 \u00d7 3 \u00d7 x\u00b9 = 6x. Daba s7i7.",
      board_actions: [
        { action: "write_latex", latex: "(3x^{2})' = 2 \\cdot 3 \\cdot x^{1} = 6x", x: 160, y: 250, color: "#1d4ed8", size: 34 },
        { action: "draw_box", x: 145, y: 235, w: 440, h: 72, color: "#1d4ed8" },
      ],
    },
    {
      id: "f3",
      content_darija: "Donc la d\u00e9riv\u00e9e s7i7a hiya: f'(x) = 6x + 2.",
      board_actions: [
        { action: "write_latex", latex: "f'(x) = 6x + 2", x: 160, y: 370, color: "#15803d", size: 40 },
        { action: "draw_box", x: 140, y: 350, w: 320, h: 84, color: "#15803d" },
        { action: "note", text: "\u2713 r\u00e9sultat correct", x: 490, y: 382, color: "#15803d", size: 18 },
      ],
    },
  ],
  hint_ladder: [
    { level: 1, hint: "Chof l'exposant dyal x\u00b2. Wach derti bih chi 7aja?" },
    { level: 2, hint: "F la r\u00e8gle (x^n)' = n\u00b7x^(n-1), l'exposant kaynzel yedreb f l'coefficient." },
    { level: 3, hint: "Donc (3x\u00b2)' = 2 \u00d7 3 \u00d7 x = 6x." },
  ],
  similar_exercise: {
    prompt: "7seb la d\u00e9riv\u00e9e dyal g(x) = 5x\u00b2 - 4x",
    expected_answer: "g'(x) = 10x - 4",
  },
  needs_confirmation: false,
  confirmation_prompt: null,
};

export const m1CorrectionArabic: CorrectionPlan = {
  ...m1CorrectionLatin,
  meta: { ...m1CorrectionLatin.meta, darija_script: "arabic" },
  problem: "\u062d\u0633\u0628 la d\u00e9riv\u00e9e \u062f\u064a\u0627\u0644 f(x) = 3x\u00b2 + 2x",
  student_attempt_summary: "f'(x) = 3x + 2",
  correct_parts: [
    { step_ref: "s4", note: "La d\u00e9riv\u00e9e \u062f\u064a\u0627\u0644 2x \u0635\u062d\u064a\u062d\u0629." },
  ],
  mistake: {
    step_ref: "s3",
    type: "rule_application",
    what_is_wrong: "\u062e\u0627\u0635\u0643 \u062a\u0636\u0631\u0628 \u0641 l'exposant 2 (power rule).",
    why_wrong_darija: "\u0643\u062a\u0628\u062a\u064a: f'(x) = 3x + 2. \u0648\u0644\u0627\u0643\u0646 \u0641 3x\u00b2\u060c \u062e\u0627\u0635 \u062a\u0636\u0631\u0628 \u0641 l'exposant: 2 \u00d7 3 = 6\u060c \u0648 \u0645\u0646 \u0628\u0639\u062f \u062a\u0646\u0642\u0635 l'exposant \u0628 1.",
    correct_rule_fr: "(x^n)' = n\u00b7x^(n-1)",
  },
  fix_steps: [
    {
      id: "f1",
      content_darija: "\u0647\u0646\u0627 \u0641\u064a\u0646 \u062e\u0627\u0635\u0646\u0627 \u0646\u062f\u064a\u0631\u0648 l'attention: 3x\u00b2 (exposant = 2). \u0647\u0627\u062f 2 \u062e\u0627\u0635 \u064a\u0646\u0632\u0644 \u064a\u0636\u0631\u0628.",
      board_actions: [
        { action: "write_text", text: "3x\u00b2  \u2190  exposant = 2", x: 160, y: 150, color: "#dc2626", size: 34 },
      ],
    },
    {
      id: "f2",
      content_darija: "\u0646\u0637\u0628\u0651\u0642\u0648 \u0627\u0644\u0642\u0627\u0639\u062f\u0629: (3x\u00b2)' = 2 \u00d7 3 \u00d7 x\u00b9 = 6x. \u062f\u0627\u0628\u0627 \u0635\u062d\u064a\u062d.",
      board_actions: [
        { action: "write_latex", latex: "(3x^{2})' = 2 \\cdot 3 \\cdot x^{1} = 6x", x: 160, y: 250, color: "#1d4ed8", size: 34 },
        { action: "draw_box", x: 145, y: 235, w: 440, h: 72, color: "#1d4ed8" },
      ],
    },
    {
      id: "f3",
      content_darija: "\u0625\u0630\u0646 la d\u00e9riv\u00e9e \u0627\u0644\u0635\u062d\u064a\u062d\u0629 \u0647\u064a: f'(x) = 6x + 2.",
      board_actions: [
        { action: "write_latex", latex: "f'(x) = 6x + 2", x: 160, y: 370, color: "#15803d", size: 40 },
        { action: "draw_box", x: 140, y: 350, w: 320, h: 84, color: "#15803d" },
        { action: "note", text: "\u2713 \u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u0627\u0644\u0635\u062d\u064a\u062d\u0629", x: 490, y: 382, color: "#15803d", size: 18 },
      ],
    },
  ],
  hint_ladder: [
    { level: 1, hint: "\u0634\u0648\u0641 l'exposant \u062f\u064a\u0627\u0644 x\u00b2. \u0648\u0627\u0634 \u062f\u0631\u062a\u064a \u0628\u064a\u0647 \u0634\u064a \u062d\u0627\u062c\u0629\u061f" },
    { level: 2, hint: "\u0641 \u0627\u0644\u0642\u0627\u0639\u062f\u0629 (x^n)' = n\u00b7x^(n-1)\u060c l'exposant \u0643\u064a\u0646\u0632\u0644 \u064a\u0636\u0631\u0628 \u0641 coefficient." },
    { level: 3, hint: "\u0625\u0630\u0646 (3x\u00b2)' = 2 \u00d7 3 \u00d7 x = 6x." },
  ],
  similar_exercise: {
    prompt: "\u062d\u0633\u0628 la d\u00e9riv\u00e9e \u062f\u064a\u0627\u0644 g(x) = 5x\u00b2 - 4x",
    expected_answer: "g'(x) = 10x - 4",
  },
  needs_confirmation: false,
  confirmation_prompt: null,
};

export function getM1Lesson(script: "latin" | "arabic"): LessonPlan {
  return script === "latin" ? m1LessonLatin : m1LessonArabic;
}

export function getM1Correction(script: "latin" | "arabic"): CorrectionPlan {
  return script === "latin" ? m1CorrectionLatin : m1CorrectionArabic;
}

export type PracticeDifficulty = "easy" | "medium" | "hard";

export type PracticeExercise = {
  id: string;
  chapter: "M1";
  objective: string;
  difficulty: PracticeDifficulty;
  prompt: string;
  expectedAnswer: string;
  answerFormat?: string;
  correction: CorrectionPlan;
};

function makeCorrection(
  script: "latin" | "arabic",
  problem: string,
  studentAttemptSummary: string,
  wrong: string,
  whyWrong: string,
  rule: string,
  fixLatex: string[],
  finalAnswer: string,
  hints: [string, string, string],
): CorrectionPlan {
  const meta = {
    level: "2BAC" as const,
    filiere: "PC" as const,
    subject: "Math" as const,
    chapter: "D\u00e9rivation et \u00e9tude des fonctions",
    objective: "D1.2",
    language_mode: "darija_fr" as const,
    darija_script: script,
  };
  return {
    type: "correction_plan",
    meta,
    problem,
    student_attempt_summary: studentAttemptSummary,
    verdict: "incorrect",
    confidence: 0.95,
    correct_parts: [],
    mistake: {
      step_ref: "s1",
      type: "rule_application",
      what_is_wrong: wrong,
      why_wrong_darija: whyWrong,
      correct_rule_fr: rule,
    },
    fix_steps: [
      {
        id: "f1",
        content_darija:
          script === "latin"
            ? "Nfhmou l'mochkil: chno khassna ndiro? N appliquiw la r\u00e8gle, step by step."
            : "\u0646\u0641\u0647\u0645\u0648 \u0627\u0644\u0645\u0634\u0643\u0644: \u0634\u0646\u0648 \u062e\u0627\u0635\u0646\u0627 \u0646\u062f\u064a\u0631\u0648\u061f \u0646\u0637\u0628\u0651\u0642\u0648 \u0627\u0644\u0642\u0627\u0639\u062f\u0629\u060c \u062e\u0637\u0648\u0629 \u0628\u062e\u0637\u0648\u0629.",
        board_actions: [
          { action: "write_text", text: problem, x: 160, y: 150, color: "#1c1917", size: 30 },
        ],
      },
      {
        id: "f2",
        content_darija:
          script === "latin"
            ? "N appliquiw la r\u00e8gle dyal d\u00e9riv\u00e9e terme b terme."
            : "\u0646\u0637\u0628\u0651\u0642\u0648 \u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u062f\u064a\u0627\u0644 d\u00e9riv\u00e9e \u062d\u062f\u0651 \u0628\u062d\u062f\u0651.",
        board_actions: [
          { action: "write_latex", latex: fixLatex[0], x: 160, y: 260, color: "#1d4ed8", size: 34 },
          { action: "draw_box", x: 145, y: 245, w: 460, h: 72, color: "#1d4ed8" },
        ],
      },
      {
        id: "f3",
        content_darija:
          script === "latin"
            ? `Donc la r\u00e9ponse s7i7a hiya: ${finalAnswer}`
            : `\u0625\u0630\u0646 \u0627\u0644\u062c\u0648\u0627\u0628 \u0627\u0644\u0635\u062d\u064a\u062d \u0647\u0648: ${finalAnswer}`,
        board_actions: [
          { action: "write_latex", latex: fixLatex[1] ?? fixLatex[0], x: 160, y: 380, color: "#15803d", size: 38 },
          { action: "draw_box", x: 145, y: 365, w: 420, h: 78, color: "#15803d" },
          { action: "note", text: script === "latin" ? "\u2713 natiija s7i7a" : "\u2713 \u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u0635\u062d\u064a\u062d\u0629", x: 590, y: 395, color: "#15803d", size: 18 },
        ],
      },
    ],
    hint_ladder: [
      { level: 1, hint: hints[0] },
      { level: 2, hint: hints[1] },
      { level: 3, hint: hints[2] },
    ],
    similar_exercise: { prompt: problem, expected_answer: finalAnswer },
    needs_confirmation: false,
    confirmation_prompt: null,
  };
}

export function getM1PracticeExercises(script: "latin" | "arabic"): PracticeExercise[] {
  const latin = script === "latin";
  return [
    {
      id: "ex-easy-1",
      chapter: "M1",
      objective: "D1.2",
      difficulty: "easy",
      prompt: latin ? "7seb la d\u00e9riv\u00e9e dyal f(x) = x\u00b3" : "\u062d\u0633\u0628 d\u00e9riv\u00e9e \u062f\u064a\u0627\u0644 f(x) = x\u00b3",
      expectedAnswer: "f'(x) = 3x\u00b2",
      correction: makeCorrection(script,
        "f(x) = x\u00b3",
        "f'(x) = x\u00b2",
        latin ? "L'exposant khass yenzel yedreb." : "\u0627\u0644\u0623\u0633\u0651 \u062e\u0627\u0635\u0648 \u064a\u0646\u0632\u0644 \u064a\u0636\u0631\u0628.",
        latin ? "F la r\u00e8gle (x^n)' = n\u00b7x^(n-1), l'exposant 3 kaynzel yedreb: 3\u00b7x\u00b2." : "\u0641 \u0627\u0644\u0642\u0627\u0639\u062f\u0629 (x^n)' = n\u00b7x^(n-1)\u060c \u0627\u0644\u0623\u0633\u0651 3 \u0643\u064a\u0646\u0632\u0644 \u064a\u0636\u0631\u0628: 3\u00b7x\u00b2.",
        "(x^n)' = n\u00b7x^(n-1)",
        ["(x^{3})' = 3x^{2}", "f'(x) = 3x^{2}"],
        "f'(x) = 3x\u00b2",
        [
          latin ? "Chno hiya r\u00e8gle dyal x^n ?" : "\u0634\u0646\u0648 \u0647\u064a \u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u062f\u064a\u0627\u0644 x^n \u061f",
          latin ? "L'exposant kaynzel l9eddam o kayn9es b 1." : "\u0627\u0644\u0623\u0633\u0651 \u0643\u064a\u0646\\u0632\\u0644 \\u0627\\u0644\\u0642\\u062f\\u0651\\u0627\\u0645 \\u0648\\u0643\\u064a\\u0646\\u0642\\u0635 \\u0628 1.",
          latin ? "Donc (x\u00b3)' = 3x\u00b2." : "\u0625\u0630\\u0646 (x\u00b3)' = 3x\u00b2.",
        ]),
    },
    {
      id: "ex-easy-2",
      chapter: "M1",
      objective: "D1.2",
      difficulty: "easy",
      prompt: latin ? "7seb la d\u00e9riv\u00e9e dyal f(x) = 5x" : "\u062d\u0633\u0628 d\u00e9riv\u00e9e \u062f\u064a\u0627\u0644 f(x) = 5x",
      expectedAnswer: "f'(x) = 5",
      correction: makeCorrection(script,
        "f(x) = 5x",
        "f'(x) = 0",
        latin ? "5x machi constante." : "5x \u0645\u0627\u0634\u064a constante.",
        latin ? "x dyal degr\u00e9 1. D\u00e9riv\u00e9e dyal a\u00b7x hiya a. Donc (5x)' = 5." : "x \\u062f\\u0631\\u062c\\u0629 1. d\u00e9riv\u00e9e \\u062f\\u064a\\u0627\\u0644 a\u00b7x \\u0647\\u064a a. \\u0625\\u0630\\u0646 (5x)' = 5.",
        "(a\u00b7x)' = a",
        ["(5x)' = 5", "f'(x) = 5"],
        "f'(x) = 5",
        [
          latin ? "Wach 5x constante wla terme b x?" : "\\u0648\\u0627\\u0634 5x \\u062b\\u0627\\u0628\\u062a \\u0648\\u0644\\u0627 \\u062d\\u062f\\u0651 \\u0641\\u064a\\u0647 x\\u061f",
          latin ? "La d\u00e9riv\u00e9e dyal x hiya 1." : "d\u00e9riv\u00e9e \\u062f\\u064a\\u0627\\u0644 x \\u0647\\u064a 1.",
          latin ? "Donc (5x)' = 5\u00b71 = 5." : "\\u0625\\u0630\\u0646 (5x)' = 5\u00b71 = 5.",
        ]),
    },
    {
      id: "ex-easy-3",
      chapter: "M1",
      objective: "D1.2",
      difficulty: "easy",
      prompt: latin ? "7seb la d\u00e9riv\u00e9e dyal f(x) = 7x\u00b2" : "\\u062d\\u0633\\u0628 d\u00e9riv\u00e9e \\u062f\\u064a\\u0627\\u0644 f(x) = 7x\u00b2",
      expectedAnswer: "f'(x) = 14x",
      correction: makeCorrection(script,
        "f(x) = 7x^2",
        "f'(x) = 7x",
        latin ? "Khass tderb f l'exposant." : "\\u062e\\u0627\\u0635 \\u062a\\u0636\\u0631\\u0628 \\u0641 \\u0627\\u0644\\u0623\\u0633\\u0651.",
        latin ? "D\u00e9riv\u00e9e dyal 7x\u00b2: 2 \\u00d7 7 = 14, donc 14x." : "\\u0645\\u0634\\u062a\\u0642\\u0629 7x\u00b2: 2 \\u00d7 7 = 14\\u060c \\u0625\\u0630\\u0646 14x.",
        "(a\u00b7x^n)' = a\u00b7n\u00b7x^(n-1)",
        ["(7x^{2})' = 2 \\\\cdot 7 \\\\cdot x = 14x", "f'(x) = 14x"],
        "f'(x) = 14x",
        [
          latin ? "Chno exposant dyal x\u00b2?" : "\\u0634\\u0646\\u0648 \\u0623\\u0633\\u0651 x\u00b2\\u061f",
          latin ? "Dreb l'exposant f coefficient: 2\u00d77." : "\\u0636\\u0631\\u0628 \\u0627\\u0644\\u0623\\u0633\\u0651 \\u0641 \\u0627\\u0644\\u0645\\u0639\\u0627\\u0645\\u0644: 2\u00d77.",
          latin ? "Donc (7x\u00b2)' = 14x." : "\\u0625\\u0630\\u0646 (7x\u00b2)' = 14x.",
        ]),
    },
    {
      id: "ex-med-1",
      chapter: "M1",
      objective: "D1.2",
      difficulty: "medium",
      prompt: latin ? "7seb la d\u00e9riv\u00e9e dyal f(x) = 4x\u00b3 - 2x + 7" : "\\u062d\\u0633\\u0628 d\u00e9riv\u00e9e \\u062f\\u064a\\u0627\\u0644 f(x) = 4x\u00b3 - 2x + 7",
      expectedAnswer: "f'(x) = 12x\u00b2 - 2",
      correction: makeCorrection(script,
        "f(x) = 4x\u00b3 - 2x + 7",
        "f'(x) = 12x\u00b2 - 2 + 7",
        latin ? "La constante 7 katweli 0." : "\\u0627\\u0644\\u062b\\u0627\\u0628\\u062a 7 \\u0643\\u064a\\u0648\\u0648\\u0644\\u064a 0.",
        latin ? "Kol terme kayt d\u00e9riva bo7do. (4x\u00b3)'=12x\u00b2, (-2x)'=-2, o (7)'=0." : "\\u0643\\u0644 \\u062d\\u062f\\u0651 \\u0643\\u064a\\u062a\\u0634\\u062a\\u0642 \\u0628\\u0648\\u062d\\u062f\\u0648. (4x\u00b3)'=12x\u00b2\\u060c (-2x)'=-2\\u060c \\u0648 (7)'=0.",
        "(c)' = 0",
        ["(4x^{3} - 2x + 7)' = 12x^{2} - 2", "f'(x) = 12x^{2} - 2"],
        "f'(x) = 12x\u00b2 - 2",
        [
          latin ? "Chno katsawi d\u00e9riv\u00e9e dyal constante?" : "\\u0634\\u062d\\u0627\\u0644 \\u0643\\u062a\\u0633\\u0627\\u0648\\u064a d\u00e9riv\u00e9e \\u062f\\u064a\\u0627\\u0644 \\u062b\\u0627\\u0628\\u062a\\u061f",
          latin ? "7 constante => d\u00e9riv\u00e9e dyalha 0." : "7 \\u062b\\u0627\\u0628\\u062a => \\u0645\\u0634\\u062a\\u0642\\u062a\\u0648 0.",
          latin ? "Natiija: 12x\u00b2 - 2." : "\\u0627\\u0644\\u0646\\u062a\\u064a\\u062c\\u0629: 12x\u00b2 - 2.",
        ]),
    },
    {
      id: "ex-med-2",
      chapter: "M1",
      objective: "D1.2",
      difficulty: "medium",
      prompt: latin ? "7seb la d\u00e9riv\u00e9e dyal g(x) = -2x\u00b2 + 5x - 1" : "\\u062d\\u0633\\u0628 d\u00e9riv\u00e9e \\u062f\\u064a\\u0627\\u0644 g(x) = -2x\u00b2 + 5x - 1",
      expectedAnswer: "g'(x) = -4x + 5",
      correction: makeCorrection(script,
        "g(x) = -2x\u00b2 + 5x - 1",
        "g'(x) = -2x + 5",
        latin ? "Nsiti tderb f l'exposant." : "\\u0646\\u0633\\u064a\\u062a\\u064a \\u062a\\u0636\\u0631\\u0628 \\u0641 \\u0627\\u0644\\u0623\\u0633\\u0651.",
        latin ? "(-2x\u00b2)' = 2\u00b7(-2)\u00b7x = -4x. Machi -2x." : "(-2x\u00b2)' = 2\u00b7(-2)\u00b7x = -4x. \\u0645\\u0627\\u0634\\u064a -2x.",
        "(a\u00b7x^n)' = a\u00b7n\u00b7x^(n-1)",
        ["(-2x^{2})' = 2 \\\\cdot (-2) \\\\cdot x = -4x", "g'(x) = -4x + 5"],
        "g'(x) = -4x + 5",
        [
          latin ? "Chno l'exposant dyal x\u00b2?" : "\\u0634\\u0646\\u0648 \\u0627\\u0644\\u0623\\u0633\\u0651 \\u062f\\u064a\\u0627\\u0644 x\u00b2\\u061f",
          latin ? "Dreb 2 f -2." : "\\u0636\\u0631\\u0628 2 \\u0641 -2.",
          latin ? "Donc (-2x\u00b2)' = -4x." : "\\u0625\\u0630\\u0646 (-2x\u00b2)' = -4x.",
        ]),
    },
    {
      id: "ex-med-3",
      chapter: "M1",
      objective: "D1.2",
      difficulty: "medium",
      prompt: latin ? "7seb la d\u00e9riv\u00e9e dyal f(x) = x\u00b3 + 4x\u00b2 - 3" : "\\u062d\\u0633\\u0628 d\u00e9riv\u00e9e \\u062f\\u064a\\u0627\\u0644 f(x) = x\u00b3 + 4x\u00b2 - 3",
      expectedAnswer: "f'(x) = 3x\u00b2 + 8x",
      correction: makeCorrection(script,
        "f(x) = x^3 + 4x^2 - 3",
        "f'(x) = 3x^2 + 8x - 3",
        latin ? "Constante -3 katmchi (katweli 0)." : "\\u0627\\u0644\\u062b\\u0627\\u0628\\u062a -3 \\u0643\\u064a\\u0645\\u0634\\u064a (\\u0643\\u064a\\u0648\\u0648\\u0644\\u064a 0).",
        latin ? "(x\u00b3)'=3x\u00b2, (4x\u00b2)'=8x, (-3)'=0. Donc ma kaybqach -3." : "(x\u00b3)'=3x\u00b2\\u060c (4x\u00b2)'=8x\\u060c (-3)'=0. \\u0625\\u0630\\u0646 \\u0645\\u0627 \\u0643\\u064a\\u0628\\u0642\\u0627\\u0634 -3.",
        "(c)' = 0",
        ["f'(x) = 3x^{2} + 8x + 0", "f'(x) = 3x^{2} + 8x"],
        "f'(x) = 3x\u00b2 + 8x",
        [
          latin ? "Chno katsawi d\u00e9riv\u00e9e dyal -3?" : "\\u0634\\u062d\\u0627\\u0644 \\u0643\\u062a\\u0633\\u0627\\u0648\\u064a \\u0645\\u0634\\u062a\\u0642\\u0629 -3\\u061f",
          latin ? "Constante => 0." : "\\u062b\\u0627\\u0628\\u062a => 0.",
          latin ? "Natiija: 3x\u00b2 + 8x." : "\\u0627\\u0644\\u0646\\u062a\\u064a\\u062c\\u0629: 3x\u00b2 + 8x.",
        ]),
    },
    {
      id: "ex-hard-1",
      chapter: "M1",
      objective: "D1.2",
      difficulty: "hard",
      prompt: latin ? "7seb la d\u00e9riv\u00e9e dyal h(x) = (1/2)x\u2074 - 3x\u00b2 + x - 8" : "\\u062d\\u0633\\u0628 d\u00e9riv\u00e9e \\u062f\\u064a\\u0627\\u0644 h(x) = (1/2)x\u2074 - 3x\u00b2 + x - 8",
      expectedAnswer: "h'(x) = 2x\u00b3 - 6x + 1",
      correction: makeCorrection(script,
        "h(x) = (1/2)x^4 - 3x^2 + x - 8",
        "h'(x) = 2x^3 - 6x",
        latin ? "Tensa (x)' = 1." : "\\u062a\\u0646\\u0633\\u0649 (x)' = 1.",
        latin ? "D\u00e9rivi terme b terme: (1/2\u00b7x\u2074)'=2x\u00b3, (-3x\u00b2)'=-6x, (x)'=1, (-8)'=0." : "\\u0634\\u062a\\u0642 \\u062d\\u062f\\u0651 \\u0628\\u062d\\u062f\\u0651: (1/2\u00b7x\u2074)'=2x\u00b3\\u060c (-3x\u00b2)'=-6x\\u060c (x)'=1\\u060c (-8)'=0.",
        "(x)' = 1, (c)' = 0",
        ["h'(x) = 4\\\\cdot \\\\frac{1}{2}x^{3} - 6x + 1", "h'(x) = 2x^{3} - 6x + 1"],
        "h'(x) = 2x\u00b3 - 6x + 1",
        [
          latin ? "D\u00e9rivi kol terme bo7do, 7ta x." : "\\u0634\\u062a\\u0642 \\u0643\\u0644 \\u062d\\u062f\\u0651 \\u0628\\u0648\\u062d\\u062f\\u0648\\u060c \\u062d\\u062a\\u0649 x.",
          latin ? "(x)' = 1, ma tnsach." : "(x)' = 1\\u060c \\u0645\\u0627 \\u062a\\u0646\\u0633\\u0627\\u0634.",
          latin ? "Natiija kamla: 2x\u00b3 - 6x + 1." : "\\u0627\\u0644\\u0646\\u062a\\u064a\\u062c\\u0629 \\u0643\\u0627\\u0645\\u0644\\u0629: 2x\u00b3 - 6x + 1.",
        ]),
    },
    {
      id: "ex-hard-2",
      chapter: "M1",
      objective: "D1.2",
      difficulty: "hard",
      prompt: latin ? "7seb la d\u00e9riv\u00e9e dyal g(x) = 3x\u2074 - x\u00b3 + 2x\u00b2 - 9x + 1" : "\\u062d\\u0633\\u0628 d\u00e9riv\u00e9e \\u062f\\u064a\\u0627\\u0644 g(x) = 3x\u2074 - x\u00b3 + 2x\u00b2 - 9x + 1",
      expectedAnswer: "g'(x) = 12x\u00b3 - 3x\u00b2 + 4x - 9",
      correction: makeCorrection(script,
        "g(x) = 3x^4 - x^3 + 2x^2 - 9x + 1",
        "g'(x) = 12x^3 - 3x^2 + 4x - 9 + 1",
        latin ? "Constante +1 katmchi." : "\\u0627\\u0644\\u062b\\u0627\\u0628\\u062a +1 \\u0643\\u064a\\u0645\\u0634\\u064a.",
        latin ? "Kol terme kayt d\u00e9riva: 12x\u00b3 - 3x\u00b2 + 4x - 9, o +1 katweli 0." : "\\u0643\\u0644 \\u062d\\u062f\\u0651 \\u0643\\u064a\\u062a\\u0634\\u062a\\u0642: 12x\u00b3 - 3x\u00b2 + 4x - 9\\u060c \\u0648 +1 \\u0643\\u064a\\u0648\\u0648\\u0644\\u064a 0.",
        "(x^n)' = n\u00b7x^(n-1), (c)' = 0",
        ["g'(x) = 12x^{3} - 3x^{2} + 4x - 9", "g'(x) = 12x^{3} - 3x^{2} + 4x - 9"],
        "g'(x) = 12x\u00b3 - 3x\u00b2 + 4x - 9",
        [
          latin ? "D\u00e9rivi terme b terme, b tartib." : "\\u0634\\u062a\\u0642 \\u062d\\u062f\\u0651 \\u0628\\u062d\\u062f\\u0651\\u060c \\u0628\\u0627\\u0644\\u062a\\u0631\\u062a\\u064a\\u0628.",
          latin ? "3x\u2074\u219212x\u00b3, -x\u00b3\u2192-3x\u00b2, 2x\u00b2\u21924x, -9x\u2192-9." : "3x\u2074\u219212x\u00b3, -x\u00b3\u2192-3x\u00b2, 2x\u00b2\u21924x, -9x\u2192-9.",
          latin ? "Constante +1 katweli 0." : "\\u0627\\u0644\\u062b\\u0627\\u0628\\u062a +1 \\u0643\\u064a\\u0648\\u0648\\u0644\\u064a 0.",
        ]),
    },
  ];
}
