

export type SketchTool = "hand" | "select" | "pen" | "line" | "arrow" | "rect" | "ellipse" | "text" | "eraser";

export type Point = { x: number; y: number };

export type SketchBase = {
  id: string;
  color: string;
  width: number;
};

export type PenElement = SketchBase & {
  kind: "pen";
  points: Point[];
};

export type LineElement = SketchBase & {
  kind: "line" | "arrow";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type RectElement = SketchBase & {
  kind: "rect" | "ellipse";
  x: number;
  y: number;
  w: number;
  h: number;
  fill: "none" | "soft";
};

export type TextElement = SketchBase & {
  kind: "text";
  x: number;
  y: number;
  text: string;
  fontSize: number;
};

export type ImageElement = SketchBase & {
  kind: "image";
  x: number;
  y: number;
  w: number;
  h: number;
  src: string; // data URL or object URL
  name?: string;
};

export type SketchElement = PenElement | LineElement | RectElement | TextElement | ImageElement;

export type SketchBounds = { x: number; y: number; w: number; h: number };

export const SKETCH_COLORS = [
  { id: "ink", value: "#1c1917", label: "Ink" },
  { id: "red", value: "#dc2626", label: "Red" },
  { id: "blue", value: "#2563eb", label: "Blue" },
  { id: "green", value: "#16a34a", label: "Green" },
  { id: "teal", value: "#0f766e", label: "Teal" },
] as const;

export const SKETCH_WIDTHS = [
  { id: "thin", value: 2, label: "S" },
  { id: "med", value: 3.5, label: "M" },
  { id: "thick", value: 6, label: "L" },
] as const;

export function sketchId(): string {
  return `sk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function normalizeRect(x: number, y: number, w: number, h: number) {
  const nx = w < 0 ? x + w : x;
  const ny = h < 0 ? y + h : y;
  return { x: nx, y: ny, w: Math.abs(w), h: Math.abs(h) };
}

export function elementBounds(el: SketchElement): SketchBounds {
  switch (el.kind) {
    case "pen": {
      if (el.points.length === 0) return { x: 0, y: 0, w: 0, h: 0 };
      const xs = el.points.map((p) => p.x);
      const ys = el.points.map((p) => p.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const pad = el.width;
      return { x: minX - pad, y: minY - pad, w: Math.max(1, maxX - minX) + pad * 2, h: Math.max(1, maxY - minY) + pad * 2 };
    }
    case "line":
    case "arrow": {
      const minX = Math.min(el.x1, el.x2);
      const minY = Math.min(el.y1, el.y2);
      return { x: minX - el.width, y: minY - el.width, w: Math.max(1, Math.abs(el.x2 - el.x1)) + el.width * 2, h: Math.max(1, Math.abs(el.y2 - el.y1)) + el.width * 2 };
    }
    case "rect":
    case "ellipse":
      return { x: el.x - el.width, y: el.y - el.width, w: el.w + el.width * 2, h: el.h + el.width * 2 };
    case "text": {
      const lines = el.text.split("\n");
      const maxLen = Math.max(1, ...lines.map((l) => [...l].length));
      const w = Math.max(20, maxLen * el.fontSize * 0.58);
      const h = Math.max(el.fontSize * 1.4, lines.length * el.fontSize * 1.35);
      return { x: el.x - 4, y: el.y - 4, w: w + 8, h: h + 8 };
    }
    case "image":
      return { x: el.x, y: el.y, w: el.w, h: el.h };
  }
}

export function hitTest(el: SketchElement, p: Point, radius = 8): boolean {
  const b = elementBounds(el);
  const pad = radius;
  const inBox = p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad;
  if (!inBox) return false;

  switch (el.kind) {
    case "pen": {
      if (el.points.length === 1) {
        const pt = el.points[0];
        return Math.hypot(pt.x - p.x, pt.y - p.y) <= Math.max(radius, el.width + 4);
      }
      for (let i = 0; i < el.points.length - 1; i++) {
        if (distanceToSegment(p, el.points[i], el.points[i + 1]) <= Math.max(radius, el.width + 4)) return true;
      }
      return false;
    }
    case "line":
    case "arrow":
      return distanceToSegment(p, { x: el.x1, y: el.y1 }, { x: el.x2, y: el.y2 }) <= Math.max(radius, el.width + 4);
    case "rect": {
      if (el.fill !== "none") return inBox;
      const nearLeft = Math.abs(p.x - el.x) <= pad;
      const nearRight = Math.abs(p.x - (el.x + el.w)) <= pad;
      const nearTop = Math.abs(p.y - el.y) <= pad;
      const nearBottom = Math.abs(p.y - (el.y + el.h)) <= pad;
      const withinY = p.y >= el.y - pad && p.y <= el.y + el.h + pad;
      const withinX = p.x >= el.x - pad && p.x <= el.x + el.w + pad;
      return ((nearLeft || nearRight) && withinY) || ((nearTop || nearBottom) && withinX);
    }
    case "ellipse": {
      const cx = el.x + el.w / 2;
      const cy = el.y + el.h / 2;
      const rx = Math.max(1, el.w / 2);
      const ry = Math.max(1, el.h / 2);
      const dx = (p.x - cx) / rx;
      const dy = (p.y - cy) / ry;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (el.fill !== "none") return d <= 1.05;
      return Math.abs(d - 1) <= 0.18;
    }
    case "text":
    case "image":
      return inBox;
  }
}

function distanceToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

export function translateElement(el: SketchElement, dx: number, dy: number): SketchElement {
  switch (el.kind) {
    case "pen":
      return { ...el, points: el.points.map((pt) => ({ x: pt.x + dx, y: pt.y + dy })) };
    case "line":
    case "arrow":
      return { ...el, x1: el.x1 + dx, y1: el.y1 + dy, x2: el.x2 + dx, y2: el.y2 + dy };
    case "rect":
    case "ellipse":
    case "text":
    case "image":
      return { ...el, x: el.x + dx, y: el.y + dy };
  }
}

export function resizeElement(el: SketchElement, handle: string, dx: number, dy: number): SketchElement {
  if (el.kind === "line" || el.kind === "arrow") {
    if (handle === "start") return { ...el, x1: el.x1 + dx, y1: el.y1 + dy };
    if (handle === "end") return { ...el, x2: el.x2 + dx, y2: el.y2 + dy };
    return el;
  }
  if (el.kind === "rect" || el.kind === "ellipse" || el.kind === "image") {
    let { x, y, w, h } = el;
    if (handle.includes("e")) w += dx;
    if (handle.includes("s")) h += dy;
    if (handle.includes("w")) { x += dx; w -= dx; }
    if (handle.includes("n")) { y += dy; h -= dy; }
    const n = normalizeRect(x, y, w, h);
    return { ...el, ...n };
  }
  return translateElement(el, dx, dy);
}

export function resizeElementToBounds(el: SketchElement, bounds: SketchBounds): SketchElement {
  if (el.kind === "rect" || el.kind === "ellipse") {
    return { ...el, x: bounds.x, y: bounds.y, w: bounds.w, h: bounds.h };
  }
  if (el.kind === "line" || el.kind === "arrow") {
    return el;
  }
  if (el.kind === "text") {
    return { ...el, x: bounds.x, y: bounds.y };
  }
  if (el.kind === "image") {
    return { ...el, x: bounds.x, y: bounds.y, w: bounds.w, h: bounds.h };
  }
  // pen: scale points into bounds
  if (el.kind !== "pen") return el;
  const b = elementBounds(el);
  if (b.w === 0 || b.h === 0 || el.points.length === 0) return el;
  const sx = bounds.w / b.w;
  const sy = bounds.h / b.h;
  const scaled: Point[] = el.points.map((p) => ({
    x: bounds.x + (p.x - b.x) * sx,
    y: bounds.y + (p.y - b.y) * sy,
  }));
  return { ...el, points: scaled };
}

export function moveHandle(el: SketchElement, handle: string, dx: number, dy: number): SketchElement {
  if (el.kind === "line" || el.kind === "arrow") return resizeElement(el, handle, dx, dy);
  if (el.kind === "rect" || el.kind === "ellipse" || el.kind === "image") return resizeElement(el, handle, dx, dy);
  return translateElement(el, dx, dy);
}

export function nudgeElement(el: SketchElement, dx: number, dy: number): SketchElement {
  return translateElement(el, dx, dy);
}



