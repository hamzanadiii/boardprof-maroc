import type { CorrectionPlan, LessonPlan } from "@/types/tutor";

export const m1LessonLatin: LessonPlan = {
  type: "lesson_plan",
  meta: {
    level: "2BAC",
    filiere: "PC",
    subject: "Math",
    chapter: "Dérivation et étude des fonctions",
    objective: "D1.2",
    language_mode: "darija_fr",
    darija_script: "latin",
  },
  title: "Kifach n7sbo la dérivée (règle dyal puissance)",
  prerequisites: ["Fonctions usuelles", "Règle de puissance"],
  steps: [
    {
      id: "s1",
      kind: "intro",
      content_darija: "Daba 3ndna had la fonction. L'hadaf: n7sbo la dérivée dyalha.",
      board_actions: [
        { action: "write_text", text: "M1 / Dérivation", x: 40, y: 30, color: "#6b7280", size: 18 },
        { action: "write_latex", latex: "f(x)=3x^2+2x", x: 80, y: 90, color: "#1f2937", size: 34 },
      ],
    },
    {
      id: "s2",
      kind: "rule",
      content_darija: "Kanst3mlo la règle dyal la dérivée dyal puissance: (x^n)' = n*x^(n-1).",
      board_actions: [
        { action: "note", text: "Règle", x: 80, y: 170, color: "#0f766e", size: 16 },
        { action: "write_latex", latex: "(x^n)' = n\\cdot x^{n-1}", x: 160, y: 170, color: "#0f766e", size: 30 },
        { action: "draw_box", x: 145, y: 155, w: 280, h: 60, color: "#0f766e" },
      ],
    },
    {
      id: "s3",
      kind: "compute",
      content_darija: "Kan appliquiwha 3la 3x^2: kandirou 2*3 = 6, o l'exposant kayn9es b 1.",
      board_actions: [
        { action: "write_latex", latex: "(3x^2)' = 2\\cdot 3x^{2-1} = 6x", x: 80, y: 260, color: "#1d4ed8", size: 30 },
      ],
    },
    {
      id: "s4",
      kind: "compute",
      content_darija: "Hada terme sahl: la dérivée dyal 2x hiya 2.",
      board_actions: [
        { action: "write_latex", latex: "(2x)' = 2", x: 80, y: 330, color: "#1d4ed8", size: 30 },
      ],
    },
    {
      id: "s5",
      kind: "summary",
      content_darija: "Donc kanjm3o resultats: f'(x)=6x+2. Hadchi howa l'mochkil m7loul.",
      board_actions: [
        { action: "write_latex", latex: "f'(x)=6x+2", x: 80, y: 410, color: "#166534", size: 36 },
        { action: "draw_box", x: 65, y: 395, w: 240, h: 70, color: "#166534" },
        { action: "note", text: "✅ résultat final", x: 330, y: 420, color: "#166534", size: 16 },
      ],
    },
  ],
  final_answer: "f'(x)=6x+2",
  common_mistakes: [
    "Nsa ydirb f l'exposant (D-PWR-01)",
    "Nsa la constante katweli 0 (D-CONST-01)",
  ],
  practice: {
    prompt: "7seb la dérivée dyal g(x)=4x^3 + x",
    expected_answer: "g'(x)=12x^2+1",
  },
};

export const m1LessonArabic: LessonPlan = {
  ...m1LessonLatin,
  meta: { ...m1LessonLatin.meta, darija_script: "arabic" },
  title: "كيفاش نحسبو la dérivée (قاعدة puissance)",
  steps: [
    {
      id: "s1",
      kind: "intro",
      content_darija: "دابا عندنا هاد la fonction. الهدف: نحسبو la dérivée ديالها.",
      board_actions: [
        { action: "write_text", text: "M1 / Dérivation", x: 40, y: 30, color: "#6b7280", size: 18 },
        { action: "write_latex", latex: "f(x)=3x^2+2x", x: 80, y: 90, color: "#1f2937", size: 34 },
      ],
    },
    {
      id: "s2",
      kind: "rule",
      content_darija: "كنستعملو la règle ديال la dérivée ديال puissance: (x^n)' = n*x^(n-1).",
      board_actions: [
        { action: "note", text: "Règle", x: 80, y: 170, color: "#0f766e", size: 16 },
        { action: "write_latex", latex: "(x^n)' = n\\cdot x^{n-1}", x: 160, y: 170, color: "#0f766e", size: 30 },
        { action: "draw_box", x: 145, y: 155, w: 280, h: 60, color: "#0f766e" },
      ],
    },
    {
      id: "s3",
      kind: "compute",
      content_darija: "كنطبقوها على 3x^2: كنديرو 2*3 = 6، و l'exposant كينقص ب 1.",
      board_actions: [
        { action: "write_latex", latex: "(3x^2)' = 2\\cdot 3x^{2-1} = 6x", x: 80, y: 260, color: "#1d4ed8", size: 30 },
      ],
    },
    {
      id: "s4",
      kind: "compute",
      content_darija: "هاد المصطلح ساهل: la dérivée ديال 2x هي 2.",
      board_actions: [
        { action: "write_latex", latex: "(2x)' = 2", x: 80, y: 330, color: "#1d4ed8", size: 30 },
      ],
    },
    {
      id: "s5",
      kind: "summary",
      content_darija: "إذن كنجمعو النتائج: f'(x)=6x+2. هادشي هو الحل.",
      board_actions: [
        { action: "write_latex", latex: "f'(x)=6x+2", x: 80, y: 410, color: "#166534", size: 36 },
        { action: "draw_box", x: 65, y: 395, w: 240, h: 70, color: "#166534" },
        { action: "note", text: "✅ النتيجة النهائية", x: 330, y: 420, color: "#166534", size: 16 },
      ],
    },
  ],
  common_mistakes: [
    "نسي يضرب ف l'exposant (D-PWR-01)",
    "نسي la constante كاتولي 0 (D-CONST-01)",
  ],
  practice: {
    prompt: "حسب la dérivée ديال g(x)=4x^3 + x",
    expected_answer: "g'(x)=12x^2+1",
  },
};

export const m1CorrectionLatin: CorrectionPlan = {
  type: "correction_plan",
  meta: {
    level: "2BAC",
    filiere: "PC",
    subject: "Math",
    chapter: "Dérivation et étude des fonctions",
    objective: "D1.2",
    language_mode: "darija_fr",
    darija_script: "latin",
  },
  problem: "7seb la dérivée dyal f(x)=3x^2+2x",
  student_attempt_summary: "f'(x)=3x+2",
  verdict: "partial",
  confidence: 0.93,
  correct_parts: [
    { step_ref: "term_2", note: "(2x)' = 2 s7i7a. Mzyan." },
  ],
  mistake: {
    step_ref: "term_1",
    type: "D-PWR-01",
    what_is_wrong: "Ktebti (3x^2)' = 3x",
    why_wrong_darija: "Nsiti tderb f l'exposant. La règle dyal la dérivée: (x^n)' = n*x^(n-1), donc khassna ndirou 2*3.",
    correct_rule_fr: "(x^n)' = n*x^(n-1)",
  },
  fix_steps: [
    {
      id: "f1",
      content_darija: "Nchoufou jawab dyalk: (2x)' = 2 s7i7a, walakin kayn ghalat f terme louwel.",
      board_actions: [
        { action: "write_text", text: "Jawab dyalk:", x: 70, y: 70, color: "#6b7280", size: 18 },
        { action: "write_latex", latex: "f'(x)=3x+2", x: 80, y: 110, color: "#1f2937", size: 34 },
        { action: "note", text: "✅ (2x)' = 2", x: 360, y: 120, color: "#166534", size: 16 },
      ],
    },
    {
      id: "f2",
      content_darija: "Hna fin kayn lghalat: f (3x^2)' ma derbtich f l'exposant.",
      board_actions: [
        { action: "circle", x: 132, y: 132, r: 42, color: "#dc2626" },
        { action: "note", text: "❌ ghalat hna", x: 360, y: 90, color: "#dc2626", size: 16 },
      ],
    },
    {
      id: "f3",
      content_darija: "N appliquiw la règle dyal la dérivée: (x^n)' = n*x^(n-1).",
      board_actions: [
        { action: "write_text", text: "Règle:", x: 70, y: 210, color: "#0f766e", size: 18 },
        { action: "write_latex", latex: "(x^n)' = n\\cdot x^{n-1}", x: 150, y: 205, color: "#0f766e", size: 30 },
      ],
    },
    {
      id: "f4",
      content_darija: "Donc (3x^2)' = 2 * 3 * x^(2-1) = 6x.",
      board_actions: [
        { action: "write_latex", latex: "(3x^2)' = 2\\cdot 3x^{1}=6x", x: 80, y: 290, color: "#1d4ed8", size: 30 },
      ],
    },
    {
      id: "f5",
      content_darija: "O la réponse s7i7a hiya: f'(x)=6x+2.",
      board_actions: [
        { action: "write_latex", latex: "f'(x)=6x+2", x: 80, y: 380, color: "#166534", size: 36 },
        { action: "draw_box", x: 65, y: 365, w: 240, h: 70, color: "#166534" },
      ],
    },
  ],
  hint_ladder: [
    { level: 1, hint: "Rje3 l la règle dyal la dérivée dyal x^n." },
    { level: 2, hint: "F 3x^2, chno khassek tdir b l'exposant 2?" },
    { level: 3, hint: "Khassek tderb 2*3 o tn9es 1 mn l'exposant: 2*3*x^(1)=6x." },
  ],
  similar_exercise: {
    prompt: "7seb la dérivée dyal g(x)=4x^3 + x",
    expected_answer: "g'(x)=12x^2+1",
  },
  needs_confirmation: false,
  confirmation_prompt: null,
};

export const m1CorrectionArabic: CorrectionPlan = {
  ...m1CorrectionLatin,
  meta: { ...m1CorrectionLatin.meta, darija_script: "arabic" },
  problem: "حسب la dérivée ديال f(x)=3x^2+2x",
  student_attempt_summary: "f'(x)=3x+2",
  correct_parts: [
    { step_ref: "term_2", note: "(2x)' = 2 صحيحة. مزيان." },
  ],
  mistake: {
    step_ref: "term_1",
    type: "D-PWR-01",
    what_is_wrong: "كتبتي (3x^2)' = 3x",
    why_wrong_darija: "نسيتي تضرب ف l'exposant. la règle ديال la dérivée: (x^n)' = n*x^(n-1)، إذن خاصنا نديرو 2*3.",
    correct_rule_fr: "(x^n)' = n*x^(n-1)",
  },
  fix_steps: [
    {
      id: "f1",
      content_darija: "نشوفو جوابك: (2x)' = 2 صحيحة، ولكن كاين غلط ف المصطلح الأول.",
      board_actions: [
        { action: "write_text", text: "جوابك:", x: 70, y: 70, color: "#6b7280", size: 18 },
        { action: "write_latex", latex: "f'(x)=3x+2", x: 80, y: 110, color: "#1f2937", size: 34 },
        { action: "note", text: "✅ (2x)' = 2", x: 360, y: 120, color: "#166534", size: 16 },
      ],
    },
    {
      id: "f2",
      content_darija: "هنا فين كاين الغلط: ف (3x^2)' ما ضربتيش ف l'exposant.",
      board_actions: [
        { action: "circle", x: 132, y: 132, r: 42, color: "#dc2626" },
        { action: "note", text: "❌ غلط هنا", x: 360, y: 90, color: "#dc2626", size: 16 },
      ],
    },
    {
      id: "f3",
      content_darija: "كنطبقو la règle ديال la dérivée: (x^n)' = n*x^(n-1).",
      board_actions: [
        { action: "write_text", text: "Règle:", x: 70, y: 210, color: "#0f766e", size: 18 },
        { action: "write_latex", latex: "(x^n)' = n\\cdot x^{n-1}", x: 150, y: 205, color: "#0f766e", size: 30 },
      ],
    },
    {
      id: "f4",
      content_darija: "إذن (3x^2)' = 2 * 3 * x^(2-1) = 6x.",
      board_actions: [
        { action: "write_latex", latex: "(3x^2)' = 2\\cdot 3x^{1}=6x", x: 80, y: 290, color: "#1d4ed8", size: 30 },
      ],
    },
    {
      id: "f5",
      content_darija: "و الجواب الصحيح هو: f'(x)=6x+2.",
      board_actions: [
        { action: "write_latex", latex: "f'(x)=6x+2", x: 80, y: 380, color: "#166534", size: 36 },
        { action: "draw_box", x: 65, y: 365, w: 240, h: 70, color: "#166534" },
      ],
    },
  ],
  hint_ladder: [
    { level: 1, hint: "رجع ل la règle ديال la dérivée ديال x^n." },
    { level: 2, hint: "ف 3x^2، شنو خاصك تدير ب l'exposant 2؟" },
    { level: 3, hint: "خاصك تضرب 2*3 و تنقص 1 من l'exposant: 2*3*x^(1)=6x." },
  ],
  similar_exercise: {
    prompt: "حسب la dérivée ديال g(x)=4x^3 + x",
    expected_answer: "g'(x)=12x^2+1",
  },
  needs_confirmation: false,
  confirmation_prompt: null,
};

export function getM1Lesson(script: "latin" | "arabic") {
  return script === "arabic" ? m1LessonArabic : m1LessonLatin;
}

export function getM1Correction(script: "latin" | "arabic") {
  return script === "arabic" ? m1CorrectionArabic : m1CorrectionLatin;
}
