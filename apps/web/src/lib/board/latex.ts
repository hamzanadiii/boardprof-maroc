import type { BoardAction } from "@/types/tutor";

const SUPERSCRIPTS: Record<string, string> = {
  "0": "\u2070", "1": "\u00b9", "2": "\u00b2", "3": "\u00b3", "4": "\u2074",
  "5": "\u2075", "6": "\u2076", "7": "\u2077", "8": "\u2078", "9": "\u2079",
  "+": "\u207a", "-": "\u207b", "=": "\u207c", "(": "\u207d", ")": "\u207e",
  n: "\u207f", i: "\u2071", x: "\u02e3", y: "\u02b8",
};

function toSup(s: string): string {
  let out = "";
  for (const ch of s) out += SUPERSCRIPTS[ch] ?? ch;
  return out;
}

export function latexToReadable(latex: string): string {
  return latex
    .replace(/\\cdot/g, "\u00b7")
    .replace(/\\times/g, "\u00d7")
    .replace(/\\left|\\right/g, "")
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^{}]+)\}/g, "\u221a($1)")
    .replace(/\^\{([^{}]+)\}/g, (_, exp: string) => toSup(exp))
    .replace(/\^([0-9n+\-])/g, (_, d: string) => toSup(d))
    .replace(/_\{([^{}]+)\}/g, (_, sub: string) => sub)
    .replace(/[{}]/g, "")
    .replace(/\\[, ]/g, " ")
    .replace(/\\/g, "")
    .replace(/'/g, "\u2032")
    .replace(/\s+/g, " ")
    .trim();
}

export function displayTextForAction(action: BoardAction): string {
  if (action.action === "write_latex") return latexToReadable(action.latex ?? "");
  return action.text ?? "";
}

export type InkColor = "ink" | "blue" | "green" | "red" | "teal" | "muted" | "amber";

export function inkColor(color?: string): string {
  if (!color) return "#1c1917";
  const c = color.toLowerCase();
  if (c.includes("166534") || c.includes("15803d") || c.includes("16a34a") || c.includes("22c55e")) return "#15803d";
  if (c.includes("dc2626") || c.includes("ef4444") || c.includes("b91c1c")) return "#dc2626";
  if (c.includes("0f766e") || c.includes("0d9488") || c.includes("14b8a6")) return "#0f766e";
  if (c.includes("1d4ed8") || c.includes("2563eb") || c.includes("3b82f6")) return "#1d4ed8";
  if (c.includes("d97706") || c.includes("f59e0b") || c.includes("b45309")) return "#b45309";
  if (c.includes("6b7280") || c.includes("9ca3af") || c.includes("78716c")) return "#78716c";
  return "#1c1917";
}
