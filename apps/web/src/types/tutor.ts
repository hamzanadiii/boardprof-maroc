export type DarijaScript = "latin" | "arabic";
export type LanguageMode = "darija_fr" | "fr";
export type TutorMode = "explain" | "correct" | "hint" | "practice";

export type MathWidgetKind = "sign_table" | "variation_table" | "function_graph";

export interface SignTableRow {
  label: string;
  signs?: string[];
  values?: string[];
}

export interface VariationTableRow {
  label: string;
  items: string[];
}

export interface GraphPoint {
  x: number;
  y: number;
  label?: string;
}

export interface SignTableWidget {
  kind: "sign_table";
  variable?: string;
  bounds: string[];
  rows: SignTableRow[];
  title?: string;
}

export interface VariationTableWidget {
  kind: "variation_table";
  variable?: string;
  bounds: string[];
  rows: VariationTableRow[];
  title?: string;
}

export interface FunctionGraphWidget {
  kind: "function_graph";
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  points?: GraphPoint[];
  markers?: GraphPoint[];
  showGrid?: boolean;
  xLabel?: string;
  yLabel?: string;
  title?: string;
}

export type MathWidgetSpec = SignTableWidget | VariationTableWidget | FunctionGraphWidget;

export interface BoardAction {
  action:
    | "write_text"
    | "write_latex"
    | "draw_arrow"
    | "draw_box"
    | "circle"
    | "highlight"
    | "strike"
    | "note"
    | "pause"
    | "math_widget";
  text?: string;
  latex?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  r?: number;
  from?: { x: number; y: number };
  to?: { x: number; y: number };
  target?: string;
  color?: string;
  size?: number;
  ms?: number;
  widget?: MathWidgetSpec;
}

export interface LessonStep {
  id: string;
  kind: "intro" | "rule" | "compute" | "check" | "warning" | "summary";
  content_darija: string;
  board_actions: BoardAction[];
  narration_hint?: string;
}

export interface LessonPlan {
  type: "lesson_plan";
  meta: {
    level: "2BAC";
    filiere: "PC";
    subject: "Math";
    chapter: string;
    objective: string;
    language_mode: LanguageMode;
    darija_script: DarijaScript;
  };
  title: string;
  prerequisites?: string[];
  steps: LessonStep[];
  final_answer?: string;
  common_mistakes?: string[];
  practice?: { prompt: string; expected_answer?: string };
}

export interface CorrectionPlan {
  type: "correction_plan";
  meta: LessonPlan["meta"];
  problem: string;
  student_attempt_summary: string;
  verdict: "correct" | "partial" | "incorrect" | "unclear";
  confidence: number;
  correct_parts: Array<{ step_ref: string; note: string }>;
  mistake: null | {
    step_ref: string;
    type: string;
    what_is_wrong: string;
    why_wrong_darija: string;
    correct_rule_fr: string;
  };
  fix_steps: Array<{ id: string; content_darija: string; board_actions: BoardAction[] }>;
  hint_ladder: Array<{ level: 1 | 2 | 3; hint: string }>;
  similar_exercise: { prompt: string; expected_answer?: string };
  needs_confirmation: boolean;
  confirmation_prompt: string | null;
}
