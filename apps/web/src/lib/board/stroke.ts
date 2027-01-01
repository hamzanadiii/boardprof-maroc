import type { Point, SketchElement } from "./sketch";
import { sketchId } from "./sketch";

function boundsOf(points: Point[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  if (!Number.isFinite(minX)) return { w: 0, h: 0 };
  return { w: maxX - minX, h: maxY - minY };
}

function perpendicularDistance(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function simplifyRdp(points: Point[], epsilon: number): Point[] {
  if (points.length <= 2) return points.slice();
  let maxD = 0;
  let idx = 0;
  const a = points[0];
  const b = points[points.length - 1];
  for (let i = 1; i < points.length - 1; i++) {
    const d = perpendicularDistance(points[i], a, b);
    if (d > maxD) {
      maxD = d;
      idx = i;
    }
  }
  if (maxD > epsilon) {
    const left = simplifyRdp(points.slice(0, idx + 1), epsilon);
    const right = simplifyRdp(points.slice(idx), epsilon);
    return left.slice(0, -1).concat(right);
  }
  return [a, b];
}

function smoothPoints(points: Point[], iterations = 1): Point[] {
  if (points.length <= 2) return points.slice();
  let pts = points.slice();
  for (let it = 0; it < iterations; it++) {
    const next: Point[] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      next.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
      next.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }
  return pts;
}

/**
 * Light pen cleanup: keeps the stroke feeling natural (handwriting stays handwriting),
 * but removes jitter / excessive point density.
 */
export function smoothPenStroke(points: Point[], color: string, width: number, id?: string): SketchElement {
  const strokeId = id ?? sketchId();
  if (points.length < 2) {
    return { id: strokeId, kind: "pen", points, color, width };
  }
  const b = boundsOf(points);
  const diag = Math.hypot(b.w, b.h);
  const epsilon = Math.max(0.8, diag * 0.006);
  const simplified = simplifyRdp(points, epsilon);
  const smoothed = smoothPoints(simplified.length >= 2 ? simplified : points, 1);
  return { id: strokeId, kind: "pen", points: smoothed.length >= 2 ? smoothed : points, color, width };
}
