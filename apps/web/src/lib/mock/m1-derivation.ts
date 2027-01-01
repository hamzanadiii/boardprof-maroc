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
