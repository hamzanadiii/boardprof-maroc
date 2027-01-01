import type { BoardAction } from "@/types/tutor";
import { actionNaturalBounds, textBlockSize } from "./measure";
import { displayTextForAction } from "./latex";

export type RenderItem =
  | { kind: "text"; id: string; action: BoardAction; text: string }
  | { kind: "math"; id: string; action: BoardAction; text: string }
  | { kind: "note"; id: string; action: BoardAction; text: string }
  | { kind: "box"; id: string; action: BoardAction; rect: { x: number; y: number; w: number; h: number } }
  | { kind: "circle"; id: string; action: BoardAction; cx: number; cy: number; r: number }
  | { kind: "arrow"; id: string; action: BoardAction; from: { x: number; y: number }; to: { x: number; y: number } }
  | { kind: "widget"; id: string; action: BoardAction };

type StepLike = { id?: string; board_actions?: BoardAction[] };

function isTextual(a: BoardAction) {
  return a.action === "write_text" || a.action === "write_latex" || a.action === "note";
}

function fitBoxToText(box: BoardAction, text: BoardAction): { x: number; y: number; w: number; h: number } {
  const tx = text.x ?? 0;
  const ty = text.y ?? 0;
  const fontSize = text.size ?? (text.action === "write_latex" ? 34 : 30);
  const mono = text.action === "write_latex";
  const content = displayTextForAction(text);
  const size = textBlockSize(content, fontSize, mono);
  const padX = Math.max(20, fontSize * 0.75);
  const padY = Math.max(16, fontSize * 0.5);

  // Natural box that snugly fits the text.
  const natural = { x: tx - padX, y: ty - padY, w: size.w + padX * 2, h: size.h + padY * 2 };
  const given = actionNaturalBounds(box);
  if (!given) return natural;

  // Union: keep the author's box but expand it so the text never overflows.
  // This preserves author intent while fixing clipping (e.g. the result box).
  const x = Math.min(given.x, natural.x);
  const y = Math.min(given.y, natural.y);
  const right = Math.max(given.x + given.w, natural.x + natural.w);
  const bottom = Math.max(given.y + given.h, natural.y + natural.h);
  return { x, y, w: right - x, h: bottom - y };
}

export function layoutStepActions(_step: StepLike, stepKey: string, actions: BoardAction[]): RenderItem[] {
  // Pair boxes with the nearest preceding textual action they belong to.
  const boxRects = new Map<number, { x: number; y: number; w: number; h: number }>();
  const textIndexes: number[] = [];
  actions.forEach((a, i) => {
    if (isTextual(a)) textIndexes.push(i);
  });

  actions.forEach((a, i) => {
    if (a.action !== "draw_box") return;
    const candidate = [...textIndexes].reverse().find((ti) => {
      if (ti > i) return false;
      const t = actions[ti];
      const tb = actionNaturalBounds(t);
      const bb = actionNaturalBounds(a);
      if (!tb || !bb) return false;
      const inside = tb.x >= bb.x - 40 && tb.y >= bb.y - 40 && tb.x <= bb.x + bb.w + 40 && tb.y <= bb.y + bb.h + 40;
      const nearNext = i - ti <= 3 && Math.abs(bb.y + bb.h / 2 - (tb.y + tb.h / 2)) < 140;
      return inside || nearNext;
    });
    if (candidate !== undefined) {
      boxRects.set(i, fitBoxToText(a, actions[candidate]));
    } else {
      const b = actionNaturalBounds(a);
      if (b) boxRects.set(i, b);
    }
  });

  // Anchor notes to the right edge of the fitted box they belong to.
  const noteOverrides = new Map<number, { x: number; y: number }>();
  actions.forEach((a, i) => {
    if (a.action !== "note") return;
    let bestRect: { x: number; y: number; w: number; h: number } | null = null;
    for (const [, rect] of boxRects) {
      const noteY = a.y ?? 0;
      const noteSize = a.size ?? 18;
      const verticallyAligned = Math.abs(rect.y + rect.h / 2 - (noteY + noteSize * 0.6)) < Math.max(70, rect.h * 0.85);
      const noteX = a.x ?? 0;
      const isToRight = noteX >= rect.x + rect.w * 0.45;
      if (verticallyAligned && isToRight) {
        if (!bestRect || rect.x + rect.w > bestRect.x + bestRect.w) bestRect = rect;
      }
    }
    if (bestRect) {
      const noteSize = a.size ?? 18;
      noteOverrides.set(i, { x: bestRect.x + bestRect.w + 20, y: bestRect.y + bestRect.h / 2 - noteSize * 0.6 });
    }
  });

  const items: RenderItem[] = [];
  actions.forEach((action, j) => {
    const id = stepKey + ':' + j;
    if (action.action === "write_text") {
      items.push({ kind: "text", id, action, text: displayTextForAction(action) });
    } else if (action.action === "write_latex") {
      items.push({ kind: "math", id, action, text: displayTextForAction(action) });
    } else if (action.action === "note") {
      const o = noteOverrides.get(j);
      const a = o ? { ...action, x: o.x, y: o.y } : action;
      items.push({ kind: "note", id, action: a, text: displayTextForAction(a) });
    } else if (action.action === "draw_box") {
      const rect = boxRects.get(j) ?? (actionNaturalBounds(action) as { x: number; y: number; w: number; h: number });
      items.push({ kind: "box", id, action, rect });
    } else if (action.action === "circle") {
      items.push({ kind: "circle", id, action, cx: action.x ?? 0, cy: action.y ?? 0, r: action.r ?? 30 });
    } else if (action.action === "draw_arrow") {
      items.push({
        kind: "arrow",
        id,
        action,
        from: { x: action.x ?? 0, y: action.y ?? 0 },
        to: { x: action.to?.x ?? (action.x ?? 0) + 120, y: action.to?.y ?? (action.y ?? 0) },
      });
    } else if (action.action === "math_widget") {
      items.push({ kind: "widget", id, action });
    }
    // pause/highlight/strike ignored for now
  });

  return items;
}

export function itemBounds(item: RenderItem): { x: number; y: number; w: number; h: number } | null {
  switch (item.kind) {
    case "text":
    case "math":
    case "note":
      return actionNaturalBounds(item.action);
    case "box":
      return item.rect;
    case "circle":
      return { x: item.cx - item.r, y: item.cy - item.r, w: item.r * 2, h: item.r * 2 };
    case "arrow": {
      const minX = Math.min(item.from.x, item.to.x);
      const minY = Math.min(item.from.y, item.to.y);
      return { x: minX, y: minY, w: Math.max(20, Math.abs(item.to.x - item.from.x)), h: Math.max(20, Math.abs(item.to.y - item.from.y)) };
    }
    case "widget":
      return actionNaturalBounds(item.action);
  }
}
