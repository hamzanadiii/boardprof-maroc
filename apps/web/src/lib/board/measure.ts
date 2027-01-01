import type { BoardAction } from "@/types/tutor";
import { displayTextForAction } from "./latex";

export type Rect = { x: number; y: number; w: number; h: number };

export function estimateTextWidth(text: string, fontSize: number, mono = false): number {
  // Heuristic width: mono is wider/more regular; Arabic/latin mixed is approximated.
  const factor = mono ? 0.6 : 0.56;
  const lines = text.split("\n");
  const maxLen = Math.max(1, ...lines.map((l) => [...l].length));
  return Math.max(fontSize * 1.5, maxLen * fontSize * factor);
}

export function textBlockSize(text: string, fontSize: number, mono = false) {
  const lines = text.split("\n");
  const lineHeight = fontSize * 1.35;
  const w = estimateTextWidth(text, fontSize, mono);
  const h = Math.max(lineHeight, lines.length * lineHeight);
  return { w, h, lineHeight };
}

export function actionNaturalBounds(action: BoardAction): Rect | null {
  const x = action.x ?? 0;
  const y = action.y ?? 0;
  switch (action.action) {
    case "write_text":
    case "note": {
      const size = action.size ?? (action.action === "note" ? 20 : 30);
      const t = action.text ?? "";
      const { w, h } = textBlockSize(t, size, false);
      return { x, y, w: Math.max(120, w), h: Math.max(size * 1.4, h) };
    }
    case "write_latex": {
      const size = action.size ?? 34;
      const t = displayTextForAction(action);
      const { w, h } = textBlockSize(t, size, true);
      return { x, y, w: Math.max(140, w), h: Math.max(size * 1.6, h) };
    }
    case "draw_box":
      return { x, y, w: action.w ?? 220, h: action.h ?? 60 };
    case "circle": {
      const r = action.r ?? 30;
      return { x: x - r, y: y - r, w: r * 2, h: r * 2 };
    }
    case "draw_arrow": {
      const x2 = action.to?.x ?? x + 120;
      const y2 = action.to?.y ?? y;
      const minX = Math.min(x, x2);
      const minY = Math.min(y, y2);
      return { x: minX, y: minY, w: Math.max(20, Math.abs(x2 - x)), h: Math.max(20, Math.abs(y2 - y)) };
    }
    case "math_widget": {
      const w = action.w ?? (action.widget?.kind === "function_graph" ? 560 : 560);
      const h = action.h ?? (action.widget?.kind === "function_graph" ? 360 : 240);
      return { x, y, w, h };
    }
    default:
      return null;
  }
}

export function unionRects(rects: Rect[]): Rect | null {
  if (rects.length === 0) return null;
  const minX = Math.min(...rects.map((r) => r.x));
  const minY = Math.min(...rects.map((r) => r.y));
  const maxX = Math.max(...rects.map((r) => r.x + r.w));
  const maxY = Math.max(...rects.map((r) => r.y + r.h));
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

export function padRect(r: Rect, pad: number | { l?: number; r?: number; t?: number; b?: number }): Rect {
  const p = typeof pad === "number" ? { l: pad, r: pad, t: pad, b: pad } : { l: pad.l ?? 0, r: pad.r ?? 0, t: pad.t ?? 0, b: pad.b ?? 0 };
  return { x: r.x - p.l, y: r.y - p.t, w: r.w + p.l + p.r, h: r.h + p.t + p.b };
}

export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}
