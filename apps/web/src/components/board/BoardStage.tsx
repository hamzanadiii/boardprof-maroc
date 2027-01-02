import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BoardAction } from "@/types/tutor";
import { clamp, unionRects, type Rect } from "@/lib/board/measure";
import { itemBounds, layoutStepActions, type RenderItem } from "@/lib/board/layout";
import { BoardScene } from "./BoardScene";
import {
  SKETCH_COLORS,
  SKETCH_WIDTHS,
  elementBounds,
  hitTest,
  moveHandle,
  normalizeRect,
  sketchId,
  translateElement,
  type Point,
  type SketchElement,
  type SketchTool,
} from "@/lib/board/sketch";
import { smoothPenStroke } from "@/lib/board/stroke";

export type Camera = { x: number; y: number; z: number };

const DEFAULT_CAMERA: Camera = { x: -120, y: -60, z: 1 };

function boundsForActions(actions: BoardAction[]): Rect | null {
  const items = layoutStepActions({ id: "cam" }, "cam", actions);
  return unionRects(items.map(itemBounds).filter((r): r is Rect => !!r));
}

function computeCamera(viewW: number, viewH: number, actions: BoardAction[], allActions: BoardAction[]): Camera {
  const current = boundsForActions(actions);
  if (!current) return DEFAULT_CAMERA;
  const all = boundsForActions(allActions.length ? allActions : actions) ?? current;

  const padLeft = 140;
  const padRight = 360;
  const padTop = 120;
  const padBottom = 340;
  const minW = 820;
  const minH = 460;

  const fullH = all.h + padTop + padBottom;
  const useFull = fullH <= 900;

  const frame = useFull
    ? { x: all.x, y: all.y, w: all.w, h: all.h }
    : { x: Math.min(all.x, current.x), y: current.y - 220, w: Math.max(all.w, current.w), h: current.h + 220 };

  const targetW = Math.max(frame.w + padLeft + padRight, minW);
  const targetH = Math.max(frame.h + padTop + padBottom, minH);
  const cx = frame.x + frame.w / 2;
  const target = { x: cx - targetW / 2 - 20, y: frame.y - padTop, w: targetW, h: targetH };

  const z = clamp(Math.min(viewW / target.w, viewH / target.h), 0.55, 1.05);
  const x = target.x - (viewW / z - target.w) / 2;
  const y = target.y - (viewH / z - target.h) / 2;
  return { x, y, z };
}

function rectsOverlap(a: Rect, b: Rect, pad = 8): boolean {
  return !(a.x + a.w + pad < b.x || b.x + b.w + pad < a.x || a.y + a.h + pad < b.y || b.y + b.h + pad < a.y);
}

const SNAP_GRID = 20;
function snapValue(v: number, enabled: boolean): number { return enabled ? Math.round(v / SNAP_GRID) * SNAP_GRID : v; }
function snapPoint(p: Point, enabled: boolean): Point { return enabled ? { x: snapValue(p.x, true), y: snapValue(p.y, true) } : p; }

type Selection = { sketchIds: string[]; tutorIds: string[] };
const EMPTY_SELECTION: Selection = { sketchIds: [], tutorIds: [] };
function hasSelection(sel: Selection) { return sel.sketchIds.length > 0 || sel.tutorIds.length > 0; }
function selectionBounds(sel: Selection, sketches: SketchElement[], items: RenderItem[], itemWorldBounds: (it: RenderItem) => Rect | null): Rect | null {
  const rects: Rect[] = [];
  for (const s of sketches) if (sel.sketchIds.includes(s.id)) rects.push(elementBounds(s));
  for (const it of items) if (sel.tutorIds.includes(it.id)) { const b = itemWorldBounds(it); if (b) rects.push(b); }
  return unionRects(rects);
}

type DragState =
  | { kind: "pan"; pointerId: number; startClient: Point; cam: Camera; moved: boolean }
  | { kind: "marquee"; pointerId: number; startWorld: Point; currentWorld: Point; additive: boolean; base: Selection }
  | { kind: "move-selection"; pointerId: number; startWorld: Point; tutorIds: string[]; tutorOrigins: Record<string, { dx: number; dy: number }>; sketchIds: string[]; sketchOrigins: Record<string, SketchElement> }
  | { kind: "resize-sketch"; pointerId: number; id: string; handle: string; startWorld: Point; origin: SketchElement }
  | { kind: "draw-pen"; pointerId: number; id: string }
  | { kind: "draw-shape"; pointerId: number; id: string; tool: "line" | "arrow" | "rect" | "ellipse"; start: Point }
  | { kind: "erase"; pointerId: number };

type EditSnapshot = {
  sketches: SketchElement[];
  offsets: Record<string, { dx: number; dy: number }>;
  hiddenTutorIds: Record<string, boolean>;
};

export function BoardStage({
  items,
  focusActions,
  allActions,
  followKey,
}: {
  items: RenderItem[];
  focusActions: BoardAction[];
  allActions: BoardAction[];
  followKey?: string | number;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [size, setSize] = useState({ w: 1200, h: 800 });
  const [camera, setCamera] = useState<Camera>(DEFAULT_CAMERA);
  const [userPanned, setUserPanned] = useState(false);

  const [tool, setTool] = useState<SketchTool>("select");
  const [toolLocked, setToolLocked] = useState(false);
  const [strokeColor, setStrokeColorState] = useState<string>(SKETCH_COLORS[0].value);
  const [strokeWidth, setStrokeWidthState] = useState<number>(SKETCH_WIDTHS[1].value);
  const [showGrid, setShowGrid] = useState(true);
  const [snapEnabled, setSnapEnabled] = useState(false);
  const [sketches, setSketches] = useState<SketchElement[]>([]);
  const [offsets, setOffsets] = useState<Record<string, { dx: number; dy: number }>>({});
  const [hiddenTutorIds, setHiddenTutorIds] = useState<Record<string, boolean>>({});
  const [selection, setSelection] = useState<Selection>(EMPTY_SELECTION);
  const [marqueeRect, setMarqueeRect] = useState<Rect | null>(null);
  const [spaceDown, setSpaceDown] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [textEditor, setTextEditor] = useState<{ id: string; x: number; y: number; value: string; fontSize: number; color: string } | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const dragRef = useRef<DragState | null>(null);
  const historyRef = useRef<EditSnapshot[]>([]);
  const redoRef = useRef<EditSnapshot[]>([]);
  const activePenPointsRef = useRef<Point[] | null>(null);
  const sketchesRef = useRef<SketchElement[]>([]);
  sketchesRef.current = sketches;

  const effectiveTool: SketchTool = spaceDown ? "hand" : tool;

  const snapshot = useCallback((): EditSnapshot => ({ sketches, offsets, hiddenTutorIds }), [sketches, offsets, hiddenTutorIds]);
  const pushHistory = useCallback((snap?: EditSnapshot) => {
    historyRef.current.push(snap ?? snapshot());
    if (historyRef.current.length > 100) historyRef.current.shift();
    redoRef.current = [];
  }, [snapshot]);

  const restoreSnapshot = useCallback((snap: EditSnapshot) => {
    setSketches(snap.sketches);
    setOffsets(snap.offsets);
    setHiddenTutorIds(snap.hiddenTutorIds);
  }, []);

  const undo = useCallback(() => {
    const prev = historyRef.current.pop();
    if (!prev) return;
    redoRef.current.push(snapshot());
    restoreSnapshot(prev);
    setSelection(EMPTY_SELECTION);
    setMarqueeRect(null);
  }, [restoreSnapshot, snapshot]);

  const redo = useCallback(() => {
    const next = redoRef.current.pop();
    if (!next) return;
    historyRef.current.push(snapshot());
    restoreSnapshot(next);
    setSelection(EMPTY_SELECTION);
    setMarqueeRect(null);
  }, [restoreSnapshot, snapshot]);

  const deleteSelection = useCallback(() => {
    if (!hasSelection(selection)) return;
    pushHistory();
    if (selection.sketchIds.length > 0) {
      const del = new Set(selection.sketchIds);
      setSketches((prev) => prev.filter((s) => !del.has(s.id)));
    }
    if (selection.tutorIds.length > 0) {
      setHiddenTutorIds((prev) => {
        const next = { ...prev };
        for (const id of selection.tutorIds) next[id] = true;
        return next;
      });
    }
    setSelection(EMPTY_SELECTION);
    setMarqueeRect(null);
  }, [selection, pushHistory]);

  const duplicateSelection = useCallback(() => {
    if (selection.sketchIds.length === 0) return;
    pushHistory();
    const offsetDelta = 18;
    const copies: SketchElement[] = [];
    for (const id of selection.sketchIds) {
      const src = sketchesRef.current.find((s) => s.id === id);
      if (!src) continue;
      copies.push(translateElement(cloneSketch({ ...src, id: sketchId() }), offsetDelta, offsetDelta));
    }
    if (copies.length > 0) {
      setSketches((prev) => [...prev, ...copies]);
      setSelection({ sketchIds: copies.map((c) => c.id), tutorIds: [] });
    }
  }, [selection.sketchIds, pushHistory]);

  const bringSelectionForward = useCallback(() => {
    if (selection.sketchIds.length === 0) return;
    pushHistory();
    setSketches((prev) => {
      const selected = new Set(selection.sketchIds);
      const keep: SketchElement[] = [];
      const moved: SketchElement[] = [];
      for (const el of prev) (selected.has(el.id) ? moved : keep).push(el);
      return [...keep, ...moved];
    });
  }, [selection.sketchIds, pushHistory]);

  const sendSelectionBackward = useCallback(() => {
    if (selection.sketchIds.length === 0) return;
    pushHistory();
    setSketches((prev) => {
      const selected = new Set(selection.sketchIds);
      const keep: SketchElement[] = [];
      const moved: SketchElement[] = [];
      for (const el of prev) (selected.has(el.id) ? moved : keep).push(el);
      return [...moved, ...keep];
    });
  }, [selection.sketchIds, pushHistory]);

  const setStrokeColor = useCallback((color: string) => {
    setStrokeColorState(color);
    const ids = selection.sketchIds;
    if (ids.length > 0) {
      pushHistory();
      const idSet = new Set(ids);
      setSketches((prev) => prev.map((sk) => (idSet.has(sk.id) ? ({ ...sk, color } as SketchElement) : sk)));
      if (textEditor && idSet.has(textEditor.id)) setTextEditor((t) => (t ? { ...t, color } : t));
    }
  }, [selection.sketchIds, pushHistory, textEditor]);

  const setStrokeWidth = useCallback((width: number) => {
    setStrokeWidthState(width);
    const ids = selection.sketchIds;
    if (ids.length > 0) {
      pushHistory();
      const idSet = new Set(ids);
      setSketches((prev) => prev.map((sk) => (idSet.has(sk.id) ? ({ ...sk, width } as SketchElement) : sk)));
    }
  }, [selection.sketchIds, pushHistory]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const cr = entries[0]?.contentRect;
      if (cr && cr.width > 0 && cr.height > 0) setSize({ w: cr.width, h: cr.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const focusActionsRef = useRef(focusActions);
  const allActionsRef = useRef(allActions);
  focusActionsRef.current = focusActions;
  allActionsRef.current = allActions;

  // Follow the tutor on explicit step/session changes (not on every animation tick).
  useEffect(() => {
    setUserPanned(false);
    const fa = focusActionsRef.current;
    const aa = allActionsRef.current;
    if (fa.length === 0) {
      setCamera(DEFAULT_CAMERA);
      return;
    }
    setCamera(computeCamera(size.w, size.h, fa, aa.length ? aa : fa));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [followKey]);

  // Reframe on resize (only when user hasn't manually navigated).
  useEffect(() => {
    if (userPanned) return;
    const fa = focusActionsRef.current;
    const aa = allActionsRef.current;
    if (fa.length === 0) return;
    setCamera(computeCamera(size.w, size.h, fa, aa.length ? aa : fa));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.w, size.h, userPanned]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      const typing = tag === "input" || tag === "textarea" || (e.target as HTMLElement | null)?.isContentEditable;
      if (e.code === "Space" && !typing) { e.preventDefault(); setSpaceDown(true); return; }
      if (typing) return;

      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); return; }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "y" || (e.shiftKey && e.key.toLowerCase() === "z"))) { e.preventDefault(); redo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") { e.preventDefault(); duplicateSelection(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key === "]") { e.preventDefault(); bringSelectionForward(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key === "[") { e.preventDefault(); sendSelectionBackward(); return; }
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); deleteSelection(); return; }
      if (e.key === "Escape") { setSelection(EMPTY_SELECTION); setMarqueeRect(null); setTextEditor(null); if (tool !== "hand") setTool("select"); return; }
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        const k = e.key.toLowerCase();
        if (k === "q") { setToolLocked((v) => !v); return; }
        if (k === "v" || k === "1") setTool("select");
        else if (k === "h") setTool("hand");
        else if (k === "p" || k === "7") setTool("pen");
        else if (k === "l" || k === "6") setTool("line");
        else if (k === "a" || k === "5") setTool("arrow");
        else if (k === "r" || k === "2") setTool("rect");
        else if (k === "o" || k === "4") setTool("ellipse");
        else if (k === "t" || k === "8") setTool("text");
        else if (k === "e") setTool("eraser");
        else if (k === "9") imageInputRef.current?.click();
        else if (k === "0") recenter();
        else if (k === "+" || k === "=") zoomBy(1.1);
        else if (k === "-" || k === "_") zoomBy(0.9);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpaceDown(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => { window.removeEventListener("keydown", onKeyDown); window.removeEventListener("keyup", onKeyUp); };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- recenter/zoomBy declared later; handlers read current state via closures
  }, [selection, sketches, pushHistory, undo, redo, tool, duplicateSelection, deleteSelection, bringSelectionForward, sendSelectionBackward]);

  const toWorld = useCallback((clientX: number, clientY: number): Point => {
    const rect = containerRef.current?.getBoundingClientRect();
    const left = rect?.left ?? 0;
    const top = rect?.top ?? 0;
    return { x: camera.x + (clientX - left) / camera.z, y: camera.y + (clientY - top) / camera.z };
  }, [camera]);

  const visibleItems = useMemo(() => items.filter((it) => !hiddenTutorIds[it.id]), [items, hiddenTutorIds]);

  const itemWorldBounds = useCallback((it: RenderItem): Rect | null => {
    const b = itemBounds(it);
    if (!b) return null;
    const off = offsets[it.id] ?? { dx: 0, dy: 0 };
    return { x: b.x + off.dx, y: b.y + off.dy, w: b.w, h: b.h };
  }, [offsets]);

  const hitTutor = useCallback((p: Point): RenderItem | null => {
    for (let i = visibleItems.length - 1; i >= 0; i--) {
      const it = visibleItems[i];
      const bb = itemWorldBounds(it);
      if (!bb) continue;
      const pad = 6;
      if (p.x >= bb.x - pad && p.x <= bb.x + bb.w + pad && p.y >= bb.y - pad && p.y <= bb.y + bb.h + pad) return it;
    }
    return null;
  }, [visibleItems, itemWorldBounds]);

  const hitSketch = useCallback((p: Point): SketchElement | null => {
    for (let i = sketches.length - 1; i >= 0; i--) {
      if (hitTest(sketches[i], p, 8 / camera.z + 4)) return sketches[i];
    }
    return null;
  }, [sketches, camera.z]);

  const tutorClusterIds = useCallback((seed: RenderItem): string[] => {
    // Move connected/overlapping tutor items together (e.g. box + text + note).
    const seedB = itemWorldBounds(seed);
    if (!seedB) return [seed.id];
    const ids = new Set<string>([seed.id]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const it of visibleItems) {
        if (ids.has(it.id)) continue;
        const b = itemWorldBounds(it);
        if (!b) continue;
        for (const id of ids) {
          const other = visibleItems.find((x) => x.id === id);
          const ob = other ? itemWorldBounds(other) : null;
          if (ob && rectsOverlap(b, ob, 10)) {
            ids.add(it.id);
            changed = true;
            break;
          }
        }
      }
    }
    return [...ids];
  }, [visibleItems, itemWorldBounds]);

  const eraseAt = useCallback((p: Point) => {
    const sk = hitSketch(p);
    if (sk) {
      setSketches((prev) => prev.filter((s) => s.id !== sk.id));
      setSelection((sel) => ({ ...sel, sketchIds: sel.sketchIds.filter((id) => id !== sk.id) }));
      return;
    }
    const it = hitTutor(p);
    if (it) {
      const ids = tutorClusterIds(it);
      const del = new Set(ids);
      setHiddenTutorIds((prev) => {
        const next = { ...prev };
        for (const id of ids) next[id] = true;
        return next;
      });
      setSelection((sel) => ({ ...sel, tutorIds: sel.tutorIds.filter((id) => !del.has(id)) }));
    }
  }, [hitSketch, hitTutor, tutorClusterIds]);

  const beginPan = (pointerId: number, clientX: number, clientY: number) => {
    dragRef.current = { kind: "pan", pointerId, startClient: { x: clientX, y: clientY }, cam: camera, moved: false };
    setIsPanning(true);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.button !== 1) return;
    const target = e.target as HTMLElement;
    if (target.closest("[data-board-ui='true']")) return;

    const world = toWorld(e.clientX, e.clientY);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);

    if (e.button === 1) {
      beginPan(e.pointerId, e.clientX, e.clientY);
      return;
    }

    if (effectiveTool === "hand") {
      beginPan(e.pointerId, e.clientX, e.clientY);
      return;
    }

    if (effectiveTool === "eraser") {
      pushHistory();
      dragRef.current = { kind: "erase", pointerId: e.pointerId };
      eraseAt(world);
      setUserPanned(true);
      return;
    }

    if (effectiveTool === "select") {
      // Resize handle for a single selected sketch.
      if (selection.sketchIds.length === 1 && selection.tutorIds.length === 0) {
        const selSketch = sketches.find((s) => s.id === selection.sketchIds[0]);
        if (selSketch) {
          const handle = hitHandle(selSketch, world, 8 / camera.z);
          if (handle) {
            pushHistory();
            dragRef.current = { kind: "resize-sketch", pointerId: e.pointerId, id: selSketch.id, handle, startWorld: world, origin: cloneSketch(selSketch) };
            setUserPanned(true);
            return;
          }
        }
      }

      const sk = hitSketch(world);
      if (sk) {
        const additive = e.shiftKey;
        let nextSel: Selection;
        if (additive) {
          const exists = selection.sketchIds.includes(sk.id);
          nextSel = {
            sketchIds: exists ? selection.sketchIds.filter((id) => id !== sk.id) : [...selection.sketchIds, sk.id],
            tutorIds: selection.tutorIds,
          };
        } else if (selection.sketchIds.includes(sk.id)) {
          nextSel = selection; // keep current (possibly mixed) selection for group drag
        } else {
          nextSel = { sketchIds: [sk.id], tutorIds: [] };
        }
        setSelection(nextSel);
        pushHistory();
        const sketchIds = nextSel.sketchIds.includes(sk.id) ? nextSel.sketchIds : [sk.id];
        const sketchOrigins: Record<string, SketchElement> = {};
        for (const id of sketchIds) {
          const src = sketches.find((s) => s.id === id);
          if (src) sketchOrigins[id] = cloneSketch(src);
        }
        const tutorIds = nextSel.tutorIds;
        const tutorOrigins: Record<string, { dx: number; dy: number }> = {};
        for (const id of tutorIds) tutorOrigins[id] = offsets[id] ?? { dx: 0, dy: 0 };
        dragRef.current = { kind: "move-selection", pointerId: e.pointerId, startWorld: world, tutorIds, tutorOrigins, sketchIds, sketchOrigins };
        setUserPanned(true);
        return;
      }

      const it = hitTutor(world);
      if (it) {
        const ids = tutorClusterIds(it);
        const additive = e.shiftKey;
        let nextSel: Selection;
        if (additive) {
          const allSelected = ids.every((id) => selection.tutorIds.includes(id));
          nextSel = {
            sketchIds: selection.sketchIds,
            tutorIds: allSelected ? selection.tutorIds.filter((id) => !ids.includes(id)) : Array.from(new Set([...selection.tutorIds, ...ids])),
          };
        } else {
          const already = ids.length > 0 && ids.every((id) => selection.tutorIds.includes(id));
          nextSel = already ? selection : { sketchIds: [], tutorIds: ids };
        }
        setSelection(nextSel);
        pushHistory();
        const tutorIds = nextSel.tutorIds.length > 0 ? nextSel.tutorIds : ids;
        const tutorOrigins: Record<string, { dx: number; dy: number }> = {};
        for (const id of tutorIds) tutorOrigins[id] = offsets[id] ?? { dx: 0, dy: 0 };
        const sketchOrigins: Record<string, SketchElement> = {};
        for (const id of nextSel.sketchIds) {
          const src = sketches.find((s) => s.id === id);
          if (src) sketchOrigins[id] = cloneSketch(src);
        }
        dragRef.current = { kind: "move-selection", pointerId: e.pointerId, startWorld: world, tutorIds, tutorOrigins, sketchIds: nextSel.sketchIds, sketchOrigins };
        setUserPanned(true);
        return;
      }

      // Empty area: marquee selection (Shift keeps existing selection).
      if (!e.shiftKey) setSelection(EMPTY_SELECTION);
      setMarqueeRect({ x: world.x, y: world.y, w: 0, h: 0 });
      dragRef.current = { kind: "marquee", pointerId: e.pointerId, startWorld: world, currentWorld: world, additive: e.shiftKey, base: e.shiftKey ? selection : EMPTY_SELECTION };
      return;
    }

    if (effectiveTool === "pen") {
      pushHistory();
      const id = sketchId();
      const el: SketchElement = { id, kind: "pen", points: [world], color: strokeColor, width: strokeWidth };
      setSketches((prev) => [...prev, el]);
      activePenPointsRef.current = [world];
      setSelection(EMPTY_SELECTION);
      setMarqueeRect(null);
      dragRef.current = { kind: "draw-pen", pointerId: e.pointerId, id };
      setUserPanned(true);
      return;
    }

    if (effectiveTool === "line" || effectiveTool === "arrow") {
      pushHistory();
      const id = sketchId();
      const start = snapPoint(world, snapEnabled);
      const el: SketchElement = { id, kind: effectiveTool, x1: start.x, y1: start.y, x2: start.x, y2: start.y, color: strokeColor, width: strokeWidth };
      setSketches((prev) => [...prev, el]);
      setSelection(EMPTY_SELECTION);
      setMarqueeRect(null);
      dragRef.current = { kind: "draw-shape", pointerId: e.pointerId, id, tool: effectiveTool, start };
      setUserPanned(true);
      return;
    }

    if (effectiveTool === "rect" || effectiveTool === "ellipse") {
      pushHistory();
      const id = sketchId();
      const start = snapPoint(world, snapEnabled);
      const el: SketchElement = { id, kind: effectiveTool, x: start.x, y: start.y, w: 0, h: 0, color: strokeColor, width: strokeWidth, fill: "none" };
      setSketches((prev) => [...prev, el]);
      setSelection(EMPTY_SELECTION);
      setMarqueeRect(null);
      dragRef.current = { kind: "draw-shape", pointerId: e.pointerId, id, tool: effectiveTool, start };
      setUserPanned(true);
      return;
    }

    if (effectiveTool === "text") {
      const id = sketchId();
      const fontSize = 28;
      pushHistory();
      const start = snapPoint(world, snapEnabled);
      const el: SketchElement = { id, kind: "text", x: start.x, y: start.y, text: "", color: strokeColor, width: strokeWidth, fontSize };
      setSketches((prev) => [...prev, el]);
      setSelection({ sketchIds: [id], tutorIds: [] });
      setTextEditor({ id, x: start.x, y: start.y, value: "", fontSize, color: strokeColor });
      if (!toolLocked) setTool("select");
      return;
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const world = toWorld(e.clientX, e.clientY);

    if (drag.kind === "pan") {
      const dx = e.clientX - drag.startClient.x;
      const dy = e.clientY - drag.startClient.y;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        drag.moved = true;
        setUserPanned(true);
      }
      setCamera({ ...drag.cam, x: drag.cam.x - dx / drag.cam.z, y: drag.cam.y - dy / drag.cam.z });
      return;
    }

    if (drag.kind === "marquee") {
      drag.currentWorld = world;
      setMarqueeRect(normalizeRect(drag.startWorld.x, drag.startWorld.y, world.x - drag.startWorld.x, world.y - drag.startWorld.y));
      return;
    }

    if (drag.kind === "move-selection") {
      const dx = world.x - drag.startWorld.x;
      const dy = world.y - drag.startWorld.y;
      const sdx = snapValue(dx, snapEnabled);
      const sdy = snapValue(dy, snapEnabled);
      if (drag.tutorIds.length > 0) {
        setOffsets((prev) => {
          const next = { ...prev };
          for (const id of drag.tutorIds) {
            const o = drag.tutorOrigins[id] ?? { dx: 0, dy: 0 };
            next[id] = { dx: o.dx + sdx, dy: o.dy + sdy };
          }
          return next;
        });
      }
      if (drag.sketchIds.length > 0) {
        setSketches((prev) => prev.map((s) => {
          const origin = drag.sketchOrigins[s.id];
          return origin ? translateElement(origin, sdx, sdy) : s;
        }));
      }
      return;
    }

    if (drag.kind === "resize-sketch") {
      const rawDx = world.x - drag.startWorld.x;
      const rawDy = world.y - drag.startWorld.y;
      const dx = snapValue(rawDx, snapEnabled);
      const dy = snapValue(rawDy, snapEnabled);
      setSketches((prev) => prev.map((s) => (s.id === drag.id ? moveHandle(drag.origin, drag.handle, dx, dy) : s)));
      return;
    }

    if (drag.kind === "draw-pen") {
      const prevPts = activePenPointsRef.current ?? [];
      const last = prevPts[prevPts.length - 1];
      if (last && Math.hypot(last.x - world.x, last.y - world.y) < 0.8) return;
      const nextPts = [...prevPts, world];
      activePenPointsRef.current = nextPts;
      setSketches((prev) => prev.map((s) => (s.id === drag.id && s.kind === "pen" ? { ...s, points: nextPts } : s)));
      return;
    }

    if (drag.kind === "draw-shape") {
      const end = snapPoint(world, snapEnabled);
      setSketches((prev) => prev.map((s) => {
        if (s.id !== drag.id) return s;
        if ((drag.tool === "line" || drag.tool === "arrow") && (s.kind === "line" || s.kind === "arrow")) {
          let x2 = end.x;
          let y2 = end.y;
          if (e.shiftKey) {
            const snapped = snapAngle(drag.start.x, drag.start.y, world.x, world.y);
            x2 = snapped.x; y2 = snapped.y;
          }
          return { ...s, x2, y2 };
        }
        if ((drag.tool === "rect" || drag.tool === "ellipse") && (s.kind === "rect" || s.kind === "ellipse")) {
          let dx = end.x - drag.start.x;
          let dy = end.y - drag.start.y;
          if (e.shiftKey) {
            const m = Math.max(Math.abs(dx), Math.abs(dy));
            dx = Math.sign(dx || 1) * m;
            dy = Math.sign(dy || 1) * m;
          }
          const nr = normalizeRect(drag.start.x, drag.start.y, dx, dy);
          return { ...s, ...nr };
        }
        return s;
      }));
      return;
    }

    if (drag.kind === "erase") {
      eraseAt(world);
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (drag && drag.pointerId === e.pointerId) {
      if (drag.kind === "pan") setIsPanning(false);
      if (drag.kind === "marquee") {
        const r = normalizeRect(drag.startWorld.x, drag.startWorld.y, drag.currentWorld.x - drag.startWorld.x, drag.currentWorld.y - drag.startWorld.y);
        const isClick = r.w < 4 && r.h < 4;
        if (!isClick) {
          const pickedSketchIds = sketches.filter((sk) => rectsOverlap(elementBounds(sk), r, 0)).map((sk) => sk.id);
          const pickedTutorIds = visibleItems.filter((it) => {
            const b = itemWorldBounds(it);
            return b ? rectsOverlap(b, r, 0) : false;
          }).map((it) => it.id);
          const next: Selection = drag.additive
            ? { sketchIds: Array.from(new Set([...drag.base.sketchIds, ...pickedSketchIds])), tutorIds: Array.from(new Set([...drag.base.tutorIds, ...pickedTutorIds])) }
            : { sketchIds: pickedSketchIds, tutorIds: pickedTutorIds };
          setSelection(next);
        }
        setMarqueeRect(null);
      }
      if (drag.kind === "draw-shape") {
        // Finalize geometry from pointer-up position, then decide if the shape is meaningful.
        const world = toWorld(e.clientX, e.clientY);
        const end = snapPoint(world, snapEnabled);
        let kept = false;
        let finalPatch: Partial<SketchElement> | null = null;

        if (drag.tool === "line" || drag.tool === "arrow") {
          let x2 = end.x;
          let y2 = end.y;
          if ((e as any).shiftKey) {
            const snapped = snapAngle(drag.start.x, drag.start.y, world.x, world.y);
            x2 = snapped.x; y2 = snapped.y;
          }
          kept = Math.hypot(x2 - drag.start.x, y2 - drag.start.y) > 3;
          finalPatch = { x2, y2 } as Partial<SketchElement>;
        } else {
          let dx = end.x - drag.start.x;
          let dy = end.y - drag.start.y;
          if ((e as any).shiftKey) {
            const m = Math.max(Math.abs(dx), Math.abs(dy));
            dx = Math.sign(dx || 1) * m;
            dy = Math.sign(dy || 1) * m;
          }
          const nr = normalizeRect(drag.start.x, drag.start.y, dx, dy);
          kept = nr.w > 3 || nr.h > 3;
          finalPatch = nr as Partial<SketchElement>;
        }

        setSketches((prev) => {
          if (!kept) return prev.filter((s) => s.id !== drag.id);
          return prev.map((s) => {
            if (s.id !== drag.id) return s;
            return { ...s, ...(finalPatch as any) } as SketchElement;
          });
        });

        // Excalidraw-like: shapes return to Select after one draw (unless locked) and stay selected.
        if (!toolLocked) {
          setTool("select");
          setSelection(kept ? { sketchIds: [drag.id], tutorIds: [] } : EMPTY_SELECTION);
        } else {
          // Locked: keep drawing the same shape type; don't force selection.
          setSelection(EMPTY_SELECTION);
        }
      }
      if (drag.kind === "draw-pen") {
        const pts = activePenPointsRef.current ?? [];
        activePenPointsRef.current = null;
        setSketches((prev) => {
          const target = prev.find((s) => s.id === drag.id && s.kind === "pen") as Extract<SketchElement, { kind: "pen" }> | undefined;
          if (!target) return prev.filter((s) => !(s.id === drag.id && s.kind === "pen"));
          const sourcePoints = pts.length > 0 ? pts : target.points;
          if (sourcePoints.length <= 1) return prev.filter((s) => s.id !== drag.id);
          const cleaned = smoothPenStroke(sourcePoints, target.color, target.width, target.id);
          return prev.map((s) => (s.id === drag.id ? cleaned : s));
        });
        // Pencil stays active for continuous handwriting (Excalidraw-like).
        // Never select the finished stroke.
        setSelection(EMPTY_SELECTION);
      }
      dragRef.current = null;
    }
  };

  const zoomBy = useCallback((factor: number, center?: { x: number; y: number }) => {
    setUserPanned(true);
    setCamera((cam) => {
      const z = clamp(cam.z * factor, 0.2, 3);
      const cx = center?.x ?? size.w / 2;
      const cy = center?.y ?? size.h / 2;
      const wx = cam.x + cx / cam.z;
      const wy = cam.y + cy / cam.z;
      return { z, x: wx - cx / z, y: wy - cy / z };
    });
  }, [size.w, size.h]);

  const recenter = useCallback(() => {
    setUserPanned(false);
    const fa = focusActionsRef.current;
    const aa = allActionsRef.current;
    if (fa.length === 0) {
      setCamera(DEFAULT_CAMERA);
      return;
    }
    setCamera(computeCamera(size.w, size.h, fa, aa.length ? aa : fa));
  }, [size.w, size.h]);

  // Native non-passive wheel so preventDefault works consistently (React wheel can be passive).
  // Excalidraw-like navigation: pinch/ctrl+wheel zooms, wheel/trackpad scroll pans.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const point = { x: e.clientX - rect.left, y: e.clientY - rect.top };

      // Ctrl/Cmd + wheel => zoom (trackpad pinch in most browsers, Excalidraw behavior)
      if (e.ctrlKey || e.metaKey) {
        const factor = Math.pow(0.98, e.deltaY);
        setUserPanned(true);
        setCamera((cam) => {
          const z = clamp(cam.z * factor, 0.2, 3);
          const wx = cam.x + point.x / cam.z;
          const wy = cam.y + point.y / cam.z;
          return { z, x: wx - point.x / z, y: wy - point.y / z };
        });
        return;
      }

      // Mouse wheel / trackpad two-finger scroll => pan canvas (Excalidraw default)
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      setUserPanned(true);
      setCamera((cam) => ({
        ...cam,
        x: cam.x + (e.shiftKey && absX === 0 ? e.deltaY : e.deltaX) / cam.z,
        y: cam.y + (e.shiftKey && absX === 0 ? 0 : e.deltaY) / cam.z,
      }));
    };
    el.addEventListener("wheel", onWheelNative, { passive: false });
    return () => el.removeEventListener("wheel", onWheelNative as EventListener);
  }, []);



  const clearEdits = () => {
    pushHistory();
    setSketches([]);
    setOffsets({});
    setHiddenTutorIds({});
    setSelection(EMPTY_SELECTION);
    setMarqueeRect(null);
    setTextEditor(null);
    activePenPointsRef.current = null;
  };

  const addImageAtCenter = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result || "");
      if (!src) return;
      const img = new Image();
      img.onload = () => {
        const maxW = 420;
        const scale = Math.min(1, maxW / Math.max(1, img.width));
        const w = Math.max(120, Math.round(img.width * scale));
        const h = Math.max(90, Math.round(img.height * scale));
        const cx = camera.x + (size.w / camera.z) / 2 - w / 2;
        const cy = camera.y + (size.h / camera.z) / 2 - h / 2;
        const el: SketchElement = { id: sketchId(), kind: "image", x: cx, y: cy, w, h, src, name: file.name, color: "#1c1917", width: 1 };
        pushHistory();
        setSketches((prev) => [...prev, el]);
        setSelection({ sketchIds: [el.id], tutorIds: [] });
        setUserPanned(true);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  }, [camera.x, camera.y, camera.z, size.w, size.h, pushHistory]);

  // Accept image upload / tool events from outside (answer panel).
  useEffect(() => {
    const onAddImage = (ev: Event) => {
      const ce = ev as CustomEvent<{ file?: File }>;
      const file = ce.detail?.file;
      if (file) addImageAtCenter(file);
    };
    const onSetTool = (ev: Event) => {
      const ce = ev as CustomEvent<{ tool?: SketchTool }>;
      const t = ce.detail?.tool;
      if (!t) return;
      setTool(t);
      containerRef.current?.focus?.();
    };
    window.addEventListener("boardprof:add-image", onAddImage as EventListener);
    window.addEventListener("boardprof:set-tool", onSetTool as EventListener);
    return () => {
      window.removeEventListener("boardprof:add-image", onAddImage as EventListener);
      window.removeEventListener("boardprof:set-tool", onSetTool as EventListener);
    };
  }, [addImageAtCenter]);

  // Keep text editor in sync with the selected text element.
  useEffect(() => {
    if (!textEditor) return;
    const el = sketches.find((s) => s.id === textEditor.id);
    if (!el || el.kind !== "text") { setTextEditor(null); return; }
    if (el.x !== textEditor.x || el.y !== textEditor.y || el.text !== textEditor.value || el.fontSize !== textEditor.fontSize || el.color !== textEditor.color) {
      setTextEditor({ id: el.id, x: el.x, y: el.y, value: el.text, fontSize: el.fontSize, color: el.color });
    }
  }, [sketches, textEditor]);

  const exportPng = useCallback(async () => {
    const svg = svgRef.current;
    if (!svg) return;
    // Compute export bounds from content (tutor items + sketches) with padding
    const tutorRects = visibleItems.map(itemWorldBounds).filter((r): r is Rect => !!r);
    const sketchRects = sketches.map(elementBounds);
    const all = unionRects([...tutorRects, ...sketchRects]);
    const pad = 60;
    const exportRect: Rect = all
      ? { x: all.x - pad, y: all.y - pad, w: Math.max(320, all.w + pad * 2), h: Math.max(240, all.h + pad * 2) }
      : { x: camera.x, y: camera.y, w: Math.max(320, size.w / camera.z), h: Math.max(240, size.h / camera.z) };

    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
    clone.setAttribute("width", String(Math.ceil(exportRect.w)));
    clone.setAttribute("height", String(Math.ceil(exportRect.h)));
    clone.setAttribute("viewBox", `${exportRect.x} ${exportRect.y} ${exportRect.w} ${exportRect.h}`);

    // Inline computed styles for foreignObject content (HTML widgets) so export keeps styling.
    const sourceForeigns = Array.from(svg.querySelectorAll("foreignObject"));
    const cloneForeigns = Array.from(clone.querySelectorAll("foreignObject"));
    for (let i = 0; i < cloneForeigns.length && i < sourceForeigns.length; i++) {
      const srcRoot = sourceForeigns[i];
      const dstRoot = cloneForeigns[i];
      const srcEls = [srcRoot, ...Array.from(srcRoot.querySelectorAll("*"))] as HTMLElement[];
      const dstEls = [dstRoot, ...Array.from(dstRoot.querySelectorAll("*"))] as HTMLElement[];
      for (let j = 0; j < dstEls.length && j < srcEls.length; j++) {
        const cs = window.getComputedStyle(srcEls[j]);
        const style = dstEls[j].style;
        // Copy a compact set of properties that affect our widget rendering.
        const props = [
          "display","position","boxSizing","width","height","minWidth","minHeight","maxWidth","maxHeight",
          "padding","paddingTop","paddingRight","paddingBottom","paddingLeft","margin","marginTop","marginRight","marginBottom","marginLeft",
          "border","borderWidth","borderStyle","borderColor","borderRadius","borderTop","borderRight","borderBottom","borderLeft",
          "background","backgroundColor","color","font","fontFamily","fontSize","fontWeight","fontStyle","lineHeight","letterSpacing","textAlign",
          "whiteSpace","verticalAlign","overflow","overflowX","overflowY","gap","rowGap","columnGap","alignItems","justifyContent","justifyItems",
          "flex","flexDirection","flexWrap","flexGrow","flexShrink","gridTemplateColumns","gridAutoRows","gridColumn","gridRow",
          "boxShadow","opacity","transform"
        ] as const;
        for (const prop of props) {
          const v = cs.getPropertyValue(prop);
          if (v) style.setProperty(prop, v);
        }
      }
      // Ensure XHTML namespace for foreignObject HTML content
      for (const el of dstEls) {
        if (el.tagName.toLowerCase() === "div" && !el.getAttribute("xmlns")) {
          // no-op: browsers serialize fine; xmlns on html root not required for our simple case
        }
      }
    }

    // Ensure background
    const bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    bg.setAttribute("x", String(exportRect.x - 10));
    bg.setAttribute("y", String(exportRect.y - 10));
    bg.setAttribute("width", String(exportRect.w + 20));
    bg.setAttribute("height", String(exportRect.h + 20));
    bg.setAttribute("fill", "#f7f6f3");
    clone.insertBefore(bg, clone.firstChild);

    const serialized = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    const downloadBlob = (blob: Blob, name: string) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };

    try {
      const img = new Image();
      img.decoding = "async";
      const loaded = new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("svg-image-load-failed"));
      });
      img.src = url;
      await loaded;
      const scale = Math.min(2, 4096 / Math.max(exportRect.w, exportRect.h, 1));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(exportRect.w * scale));
      canvas.height = Math.max(1, Math.round(exportRect.h * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no-canvas-context");
      ctx.fillStyle = "#f7f6f3";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.drawImage(img, 0, 0);
      const pngBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!pngBlob) throw new Error("png-encode-failed");
      downloadBlob(pngBlob, "boardprof-board.png");
    } catch {
      // Fallback: export SVG (more reliable for foreignObject widgets)
      downloadBlob(svgBlob, "boardprof-board.svg");
    } finally {
      URL.revokeObjectURL(url);
    }
  }, [visibleItems, sketches, itemWorldBounds, camera.x, camera.y, camera.z, size.w, size.h]);

  const viewBox = `${camera.x} ${camera.y} ${size.w / camera.z} ${size.h / camera.z}`;

  const selectedSketches = sketches.filter((s) => selection.sketchIds.includes(s.id));
  const primarySelectedSketch = selection.sketchIds.length === 1 ? (selectedSketches[0] ?? null) : null;
  const selectionBox = selectionBounds(selection, sketches, visibleItems, itemWorldBounds);
  const showResizeHandles = !!primarySelectedSketch && selection.tutorIds.length === 0 && primarySelectedSketch.kind !== "pen" && primarySelectedSketch.kind !== "text";

  const cursor = (() => {
    if (isPanning) return "grabbing";
    switch (effectiveTool) {
      case "hand": return "grab";
      case "select": return "default";
      case "eraser": return "cell";
      case "text": return "text";
      default: return "crosshair";
    }
  })();

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden bg-[#f7f6f3]"
      style={{ cursor, touchAction: "none" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      onPointerCancel={() => {
        if (dragRef.current?.kind === "pan") setIsPanning(false);
        if (dragRef.current?.kind === "marquee") setMarqueeRect(null);
        dragRef.current = null;
        activePenPointsRef.current = null;
      }}
      onDoubleClick={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest("[data-board-ui='true']")) return;
        const world = toWorld(e.clientX, e.clientY);
        const sk = hitSketch(world);
        if (sk && sk.kind === "text") {
          setSelection({ sketchIds: [sk.id], tutorIds: [] });
          setTextEditor({ id: sk.id, x: sk.x, y: sk.y, value: sk.text, fontSize: sk.fontSize, color: sk.color });
          return;
        }
        // Excalidraw-like quick text: double-click empty space to type.
        if (effectiveTool !== "eraser" && effectiveTool !== "hand") {
          const id = sketchId();
          const fontSize = 28;
          const start = snapPoint(world, snapEnabled);
          pushHistory();
          const el: SketchElement = { id, kind: "text", x: start.x, y: start.y, text: "", color: strokeColor, width: strokeWidth, fontSize };
          setSketches((prev) => [...prev, el]);
          setSelection({ sketchIds: [id], tutorIds: [] });
          setTextEditor({ id, x: start.x, y: start.y, value: "", fontSize, color: strokeColor });
          setTool("select");
        }
      }}
      onDragOver={(e) => { if (Array.from(e.dataTransfer?.types ?? []).includes("Files")) e.preventDefault(); }}
      onDrop={(e) => {
        const file = Array.from(e.dataTransfer?.files ?? []).find((f) => f.type.startsWith("image/"));
        if (!file) return;
        e.preventDefault();
        addImageAtCenter(file);
      }}
      onPaste={(e) => {
        const file = Array.from(e.clipboardData?.items ?? []).map((it) => it.getAsFile()).find((f): f is File => !!f && f.type.startsWith("image/"));
        if (!file) return;
        e.preventDefault();
        addImageAtCenter(file);
      }}
      tabIndex={0}
    >
      <svg ref={svgRef} width="100%" height="100%" viewBox={viewBox} xmlns="http://www.w3.org/2000/svg" style={{ display: "block" }}>
        <defs>
          <pattern id="bp-grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="#d6d3d1" opacity="0.55" />
          </pattern>
          <marker id="sk-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="context-stroke" />
          </marker>
        </defs>

        {showGrid && <rect x={camera.x - 2000} y={camera.y - 2000} width={size.w / camera.z + 4000} height={size.h / camera.z + 4000} fill="url(#bp-grid)" />}

        {/* tutor content (with per-item offsets) */}
        <g>
          {visibleItems.map((item) => {
            const off = offsets[item.id];
            if (!off || (off.dx === 0 && off.dy === 0)) return <BoardScene key={item.id} items={[item]} />;
            return (
              <g key={item.id} transform={`translate(${off.dx}, ${off.dy})`}>
                <BoardScene items={[item]} />
              </g>
            );
          })}
        </g>

        {/* user sketches */}
        <g>
          {sketches.map((el) => (textEditor && textEditor.id === el.id ? null : <SketchShape key={el.id} el={el} />))}
        </g>

        {/* selection */}
        {selectionBox && hasSelection(selection) && !marqueeRect && !primarySelectedSketch?.kind?.match(/^(line|arrow)$/) && (
          <SelectionBox
            bounds={selectionBox}
            dashed={selection.tutorIds.length > 0 && selection.sketchIds.length === 0}
            showHandles={showResizeHandles}
          />
        )}
        {primarySelectedSketch && (primarySelectedSketch.kind === "line" || primarySelectedSketch.kind === "arrow") && selection.tutorIds.length === 0 && !marqueeRect && (
          <g pointerEvents="none">
            <line
              x1={primarySelectedSketch.x1} y1={primarySelectedSketch.y1}
              x2={primarySelectedSketch.x2} y2={primarySelectedSketch.y2}
              stroke="#0f766e" strokeWidth={1} strokeDasharray="5 4" opacity={0.45}
            />
            {[
              { cx: primarySelectedSketch.x1, cy: primarySelectedSketch.y1 },
              { cx: primarySelectedSketch.x2, cy: primarySelectedSketch.y2 },
            ].map((p, i) => (
              <circle key={i} cx={p.cx} cy={p.cy} r={5} fill="#ffffff" stroke="#0f766e" strokeWidth={1.5} />
            ))}
          </g>
        )}
        {marqueeRect && (
          <rect x={marqueeRect.x} y={marqueeRect.y} width={marqueeRect.w} height={marqueeRect.h} fill="rgba(15,118,110,0.06)" stroke="#0f766e" strokeWidth={1.2} strokeDasharray="6 4" />
        )}
      </svg>

      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        data-board-ui="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) addImageAtCenter(file);
          e.currentTarget.value = "";
        }}
      />

      {/* text editor overlay */}
      {textEditor && (
        <textarea
          data-board-ui="true"
          autoFocus
          value={textEditor.value}
          onChange={(e) => {
            const v = e.target.value;
            setTextEditor((t) => (t ? { ...t, value: v } : t));
            setSketches((prev) => prev.map((s) => (s.id === textEditor.id && s.kind === "text" ? { ...s, text: v } : s)));
          }}
          onBlur={() => {
            // Remove empty text elements to avoid ghost boxes.
            setTextEditor((curr) => {
              if (curr) {
                const v = curr.value.trim();
                if (!v) {
                  setSketches((prev) => prev.filter((sk) => sk.id !== curr.id));
                  setSelection((sel) => ({ ...sel, sketchIds: sel.sketchIds.filter((id) => id !== curr.id) }));
                }
              }
              return null;
            });
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setTextEditor((curr) => {
                if (curr && !curr.value.trim()) {
                  setSketches((prev) => prev.filter((sk) => sk.id !== curr.id));
                  setSelection((sel) => ({ ...sel, sketchIds: sel.sketchIds.filter((id) => id !== curr.id) }));
                }
                return null;
              });
            }
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              (e.target as HTMLTextAreaElement).blur();
            }
            e.stopPropagation();
          }}
          onPointerDown={(e) => e.stopPropagation()}
          placeholder={"\u00c9cris ici..."}
          style={{
            position: "absolute",
            left: (textEditor.x - camera.x) * camera.z,
            top: (textEditor.y - camera.y) * camera.z,
            minWidth: 180,
            minHeight: 40,
            fontSize: textEditor.fontSize * camera.z,
            lineHeight: 1.3,
            color: textEditor.color,
            background: "rgba(255,255,255,0.96)",
            border: "2px solid #0f766e",
            borderRadius: 8,
            padding: "6px 8px",
            outline: "none",
            resize: "both",
            zIndex: 40,
            boxShadow: "0 8px 24px rgba(0,0,0,0.10)",
          }}
        />
      )}

      {/* left toolbar */}
      <div className="pointer-events-none absolute left-3 top-1/2 z-30 -translate-y-1/2 hidden md:block" data-board-ui="true">
        <div className="pointer-events-auto flex flex-col gap-1 rounded-2xl border border-stone-200/80 bg-white/95 p-1.5 shadow-[0_8px_28px_rgba(28,25,23,0.10)] backdrop-blur-md">
          <ToolBtn active={toolLocked} onClick={() => setToolLocked((v) => !v)} label={toolLocked ? "Outil verrouill\u00e9" : "Garder l'outil actif"} icon={<IconLock locked={toolLocked} />} />
          <div className="my-0.5 h-px bg-stone-200" />
          <ToolBtn active={effectiveTool === "select"} onClick={() => setTool("select")} label="S\u00e9lection (V) \u2014 d\u00e9placer les objets" icon={<IconSelect />} />
          <ToolBtn active={effectiveTool === "hand"} onClick={() => setTool("hand")} label="Main (H / Espace) \u2014 naviguer" icon={<IconHand />} />
          <div className="my-0.5 h-px bg-stone-200" />
          <ToolBtn active={effectiveTool === "pen"} onClick={() => setTool("pen")} label="Crayon (P)" icon={<IconPen />} />
          <ToolBtn active={effectiveTool === "line"} onClick={() => setTool("line")} label="Ligne (L)" icon={<IconLine />} />
          <ToolBtn active={effectiveTool === "arrow"} onClick={() => setTool("arrow")} label="Fl\u00e8che (A)" icon={<IconArrow />} />
          <ToolBtn active={effectiveTool === "rect"} onClick={() => setTool("rect")} label="Rectangle (R)" icon={<IconRect />} />
          <ToolBtn active={effectiveTool === "ellipse"} onClick={() => setTool("ellipse")} label="Cercle (O)" icon={<IconEllipse />} />
          <ToolBtn active={effectiveTool === "text"} onClick={() => setTool("text")} label="Texte (T) \u2014 cliquer pour \u00e9crire" icon={<IconText />} />
          <ToolBtn active={false} onClick={() => imageInputRef.current?.click()} label="Image \u2014 importer sur le board" icon={<IconImage />} />
          <div className="my-0.5 h-px bg-stone-200" />
          <ToolBtn active={effectiveTool === "eraser"} onClick={() => setTool("eraser")} label="Gomme (E)" icon={<IconEraser />} />
        </div>
      </div>


            {/* top properties */}
      <div className="pointer-events-none absolute left-1/2 top-3 z-30 w-[min(760px,calc(100%-1.5rem))] -translate-x-1/2" data-board-ui="true">
        <div className="pointer-events-auto mx-auto flex w-max max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-stone-200/80 bg-white/95 px-2 py-1.5 shadow-[0_6px_24px_rgba(28,25,23,0.08)] backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex items-center gap-1 pl-0.5">
            {SKETCH_COLORS.map((c) => (
              <button
                key={c.id}
                onClick={() => setStrokeColor(c.value)}
                className={`h-6 w-6 rounded-full border-2 transition ${strokeColor === c.value ? "border-stone-800 scale-110" : "border-transparent hover:scale-105"}`}
                style={{ background: c.value }}
                title={c.label}
                aria-label={c.label}
              />
            ))}
          </div>
          <div className="mx-1 h-5 w-px bg-stone-200" />
          <div className="flex items-center gap-1">
            {SKETCH_WIDTHS.map((w) => (
              <button
                key={w.id}
                onClick={() => setStrokeWidth(w.value)}
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${strokeWidth === w.value ? "bg-stone-900 text-white" : "text-stone-500 hover:bg-stone-100"}`}
                title={`Trait ${w.label}`}
                aria-label={`Trait ${w.label}`}
              >
                <span className="block rounded-full bg-current" style={{ width: 14, height: Math.max(2, w.value) }} />
              </button>
            ))}
          </div>
          <div className="mx-1 h-5 w-px bg-stone-200" />
          <button
            onClick={() => setShowGrid((v) => !v)}
            className={`rounded-lg px-2.5 py-1.5 text-[12px] font-medium transition ${showGrid ? "bg-stone-100 text-stone-900" : "text-stone-500 hover:bg-stone-100 hover:text-stone-800"}`}
            title="Grille"
            aria-pressed={showGrid}
          >Grille</button>
          <button
            onClick={() => setSnapEnabled((v) => !v)}
            className={`rounded-lg px-2.5 py-1.5 text-[12px] font-medium transition ${snapEnabled ? "bg-teal-50 text-teal-700 ring-1 ring-teal-200" : "text-stone-500 hover:bg-stone-100 hover:text-stone-800"}`}
            title="Snap"
            aria-pressed={snapEnabled}
          >Snap</button>
          <div className="mx-1 h-5 w-px bg-stone-200" />
          <button
            onClick={() => { void exportPng(); }}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
            title="Exporter PNG"
            aria-label="Exporter PNG"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v10m0 0 3.5-3.5M12 13 8.5 9.5M5 17h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <span className="hidden sm:inline">PNG</span>
          </button>
          {hasSelection(selection) && (
            <>
              <div className="mx-1 h-5 w-px bg-stone-200" />
              <button onClick={duplicateSelection} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[12px] font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-800" title="Dupliquer (Ctrl+D)" aria-label="Dupliquer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8" y="8" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.6"/><path d="M16 6H8a2 2 0 0 0-2 2v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                <span className="hidden sm:inline">Dupliquer</span>
              </button>
              <button onClick={bringSelectionForward} className="rounded-lg px-2 py-1.5 text-[12px] font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-800" title="Avant (Ctrl+])" aria-label="Mettre devant">Avant</button>
              <button onClick={sendSelectionBackward} className="rounded-lg px-2 py-1.5 text-[12px] font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-800" title="Arri\u00e8re (Ctrl+[)" aria-label="Mettre derri\u00e8re">Arri\u00e8re</button>
              <button onClick={deleteSelection} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[12px] font-medium text-rose-600 transition hover:bg-rose-50" title="Supprimer (Suppr)" aria-label="Supprimer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 7h12l-1 12H7L6 7Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M9 7V5h6v2M4 7h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                <span className="hidden sm:inline">Supprimer</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* mobile toolbar */}
      <div className={`pointer-events-none absolute inset-x-0 z-30 flex justify-center px-3 md:hidden ${items.length > 0 ? "bottom-[210px]" : "bottom-4"}`} data-board-ui="true">
        <div className="pointer-events-auto flex items-center gap-1 overflow-x-auto rounded-2xl border border-stone-200/80 bg-white/95 p-1.5 shadow-[0_8px_28px_rgba(28,25,23,0.10)] backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ToolBtn active={effectiveTool === "select"} onClick={() => setTool("select")} label="S\u00e9lection (V) \u2014 d\u00e9placer les objets" icon={<IconSelect />} />
          <ToolBtn active={effectiveTool === "hand"} onClick={() => setTool("hand")} label="Main (H)" icon={<IconHand />} />
          <div className="mx-0.5 h-6 w-px shrink-0 bg-stone-200" />
          <ToolBtn active={effectiveTool === "pen"} onClick={() => setTool("pen")} label="Crayon (P)" icon={<IconPen />} />
          <ToolBtn active={effectiveTool === "line"} onClick={() => setTool("line")} label="Ligne (L)" icon={<IconLine />} />
          <ToolBtn active={effectiveTool === "arrow"} onClick={() => setTool("arrow")} label="Fl\u00e8che (A)" icon={<IconArrow />} />
          <ToolBtn active={effectiveTool === "rect"} onClick={() => setTool("rect")} label="Rectangle (R)" icon={<IconRect />} />
          <ToolBtn active={effectiveTool === "ellipse"} onClick={() => setTool("ellipse")} label="Cercle (O)" icon={<IconEllipse />} />
          <ToolBtn active={effectiveTool === "text"} onClick={() => setTool("text")} label="Texte (T) \u2014 cliquer pour \u00e9crire" icon={<IconText />} />
          <ToolBtn active={false} onClick={() => imageInputRef.current?.click()} label="Image" icon={<IconImage />} />
          <ToolBtn active={effectiveTool === "eraser"} onClick={() => setTool("eraser")} label="Gomme (E)" icon={<IconEraser />} />
          <div className="mx-0.5 h-6 w-px shrink-0 bg-stone-200" />
          <button onClick={() => setShowGrid((v) => !v)} className={`shrink-0 rounded-lg px-2 py-1.5 text-[11px] font-medium transition ${showGrid ? "bg-stone-900 text-white" : "text-stone-500 hover:bg-stone-100"}`} aria-pressed={showGrid} title="Grille">Grille</button>
          <button onClick={() => setSnapEnabled((v) => !v)} className={`shrink-0 rounded-lg px-2 py-1.5 text-[11px] font-medium transition ${snapEnabled ? "bg-teal-600 text-white" : "text-stone-500 hover:bg-stone-100"}`} aria-pressed={snapEnabled} title="Snap">Snap</button>
        </div>
      </div>

      {/* zoom / undo controls (Excalidraw-style, bottom-left) */}
      <div className={`pointer-events-none absolute left-3 z-20 flex items-end gap-2 ${items.length > 0 ? "bottom-[228px] md:bottom-[136px] lg:bottom-5" : "bottom-[88px] md:bottom-5"}`} data-board-ui="true">
        <div className="pointer-events-auto flex items-center rounded-xl border border-stone-200/80 bg-white/95 shadow-[0_6px_24px_rgba(28,25,23,0.08)] backdrop-blur-md">
          <button onClick={() => zoomBy(0.9)} className="flex h-9 w-9 items-center justify-center rounded-l-xl text-stone-500 transition hover:bg-stone-100 hover:text-stone-800" aria-label="Zoom arri\u00e8re" title="Zoom \u2212 (Ctrl + molette)">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
          </button>
          <button onClick={recenter} className="flex h-9 min-w-[56px] items-center justify-center border-x border-stone-200/80 px-2 text-[12px] font-medium tabular-nums text-stone-600 transition hover:bg-stone-100 hover:text-stone-900" aria-label="Réinitialiser le zoom" title="Recentrer (0)">
            {Math.round(camera.z * 100)}%
          </button>
          <button onClick={() => zoomBy(1.1)} className="flex h-9 w-9 items-center justify-center rounded-r-xl text-stone-500 transition hover:bg-stone-100 hover:text-stone-800" aria-label="Zoom avant" title="Zoom + (Ctrl + molette)">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
          </button>
        </div>

        <div className="pointer-events-auto flex items-center rounded-xl border border-stone-200/80 bg-white/95 shadow-[0_6px_24px_rgba(28,25,23,0.08)] backdrop-blur-md">
          <button onClick={undo} className="flex h-9 w-9 items-center justify-center rounded-l-xl text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 disabled:opacity-40" aria-label="Annuler" title="Annuler (Ctrl+Z)" disabled={historyRef.current.length === 0}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 7H4v5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M4 7a8 8 0 1 0 2-2.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
          </button>
          <button onClick={redo} className="flex h-9 w-9 items-center justify-center rounded-r-xl border-l border-stone-200/80 text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 disabled:opacity-40" aria-label="Rétablir" title="Rétablir (Ctrl+Y)" disabled={redoRef.current.length === 0}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 7h5v5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M20 7a8 8 0 1 1-2-2.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
          </button>
        </div>
      </div>

      {/* hint */}
      {items.length === 0 && sketches.length === 0 && (
        <div className="pointer-events-none absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 lg:block">
          <div className="rounded-full bg-white/80 px-3.5 py-1.5 text-[11px] text-stone-400 shadow-sm ring-1 ring-stone-200/60 backdrop-blur">
            {"Espace / main = naviguer \u00b7 Molette = d\u00e9placer \u00b7 Ctrl+molette = zoom \u00b7 0 = recentrer"}
          </div>
        </div>
      )}
    </div>
  );
}

function cloneSketch(el: SketchElement): SketchElement {
  if (el.kind === "pen") return { ...el, points: el.points.map((p) => ({ ...p })) };
  return { ...el };
}

function snapAngle(x1: number, y1: number, x2: number, y2: number): { x: number; y: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const angle = Math.atan2(dy, dx);
  const snap = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
  const len = Math.hypot(dx, dy);
  return { x: x1 + Math.cos(snap) * len, y: y1 + Math.sin(snap) * len };
}

function SketchShape({ el }: { el: SketchElement }) {
  if (el.kind === "pen") {
    if (el.points.length === 0) return null;
    if (el.points.length === 1) {
      const p = el.points[0];
      return <circle cx={p.x} cy={p.y} r={Math.max(1.5, el.width / 2)} fill={el.color} />;
    }
    const d = el.points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" ");
    return <path d={d} fill="none" stroke={el.color} strokeWidth={el.width} strokeLinecap="round" strokeLinejoin="round" />;
  }
  if (el.kind === "line") {
    return <line x1={el.x1} y1={el.y1} x2={el.x2} y2={el.y2} stroke={el.color} strokeWidth={el.width} strokeLinecap="round" />;
  }
  if (el.kind === "arrow") {
    return <line x1={el.x1} y1={el.y1} x2={el.x2} y2={el.y2} stroke={el.color} strokeWidth={el.width} strokeLinecap="round" markerEnd="url(#sk-arrow)" />;
  }
  if (el.kind === "rect") {
    return <rect x={el.x} y={el.y} width={el.w} height={el.h} rx={4} ry={4} fill={el.fill === "soft" ? `${el.color}14` : "none"} stroke={el.color} strokeWidth={el.width} />;
  }
  if (el.kind === "ellipse") {
    return <ellipse cx={el.x + el.w / 2} cy={el.y + el.h / 2} rx={Math.max(0, el.w / 2)} ry={Math.max(0, el.h / 2)} fill={el.fill === "soft" ? `${el.color}14` : "none"} stroke={el.color} strokeWidth={el.width} />;
  }
  if (el.kind === "text") {
    const lines = el.text.split("\n");
    return (
      <text x={el.x} y={el.y} fill={el.color} fontSize={el.fontSize} fontFamily="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif" dominantBaseline="hanging" style={{ userSelect: "none" }}>
        {lines.map((line, i) => (
          <tspan key={i} x={el.x} dy={i === 0 ? 0 : el.fontSize * 1.3}>
            {line || " "}
          </tspan>
        ))}
      </text>
    );
  }
  if (el.kind === "image") {
    return (
      <g>
        <rect x={el.x} y={el.y} width={el.w} height={el.h} rx={10} ry={10} fill="#ffffff" stroke="#d6d3d1" strokeWidth={1.5} />
        <image href={el.src} x={el.x} y={el.y} width={el.w} height={el.h} preserveAspectRatio="xMidYMid meet" />
      </g>
    );
  }
  return null;
}

function SelectionBox({ bounds, dashed = false, showHandles = true }: { bounds: { x: number; y: number; w: number; h: number }; dashed?: boolean; showHandles?: boolean }) {
  const pad = 6;
  const x = bounds.x - pad;
  const y = bounds.y - pad;
  const w = bounds.w + pad * 2;
  const h = bounds.h + pad * 2;
  const hs = 8;
  const handles = [
    { k: "nw", cx: x, cy: y },
    { k: "n", cx: x + w / 2, cy: y },
    { k: "ne", cx: x + w, cy: y },
    { k: "e", cx: x + w, cy: y + h / 2 },
    { k: "se", cx: x + w, cy: y + h },
    { k: "s", cx: x + w / 2, cy: y + h },
    { k: "sw", cx: x, cy: y + h },
    { k: "w", cx: x, cy: y + h / 2 },
  ];
  return (
    <g pointerEvents="none">
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#0f766e" strokeWidth={1.5} strokeDasharray={dashed ? "6 4" : undefined} rx={2} />
      {showHandles && handles.map((hnd) => (
        <rect key={hnd.k} x={hnd.cx - hs / 2} y={hnd.cy - hs / 2} width={hs} height={hs} rx={2} fill="#ffffff" stroke="#0f766e" strokeWidth={1.5} />
      ))}
    </g>
  );
}

function hitHandle(el: SketchElement, p: { x: number; y: number }, radius: number): string | null {
  if (el.kind === "line" || el.kind === "arrow") {
    const d1 = Math.hypot(p.x - el.x1, p.y - el.y1);
    const d2 = Math.hypot(p.x - el.x2, p.y - el.y2);
    if (d1 <= radius + 4) return "start";
    if (d2 <= radius + 4) return "end";
    return null;
  }
  if (el.kind === "text" || el.kind === "pen") return null;
  const b = elementBounds(el);
  const pad = 6;
  const x = b.x - pad;
  const y = b.y - pad;
  const w = b.w + pad * 2;
  const h = b.h + pad * 2;
  const handles: Array<[string, number, number]> = [
    ["nw", x, y], ["n", x + w / 2, y], ["ne", x + w, y],
    ["e", x + w, y + h / 2], ["se", x + w, y + h], ["s", x + w / 2, y + h],
    ["sw", x, y + h], ["w", x, y + h / 2],
  ];
  for (const [name, hx, hy] of handles) {
    if (Math.abs(p.x - hx) <= radius && Math.abs(p.y - hy) <= radius) return name;
  }
  return null;
}

function ToolBtn({ active, onClick, label, icon }: { active: boolean; onClick: () => void; label: string; icon: React.ReactNode }) {
  return (
    <button
      data-board-ui="true"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${active ? "bg-stone-900 text-white shadow-sm" : "text-stone-500 hover:bg-stone-100 hover:text-stone-800"}`}
    >
      {icon}
    </button>
  );
}

function IconSelect() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 4l10 7-5 1-2 6-3-14Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/></svg>); }
function IconLock({ locked }: { locked: boolean }) {
  return locked ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2.2" stroke="currentColor" strokeWidth="1.7"/>
      <path d="M8 10V7.5a4 4 0 1 1 8 0V10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
      <circle cx="12" cy="15" r="1" fill="currentColor"/>
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2.2" stroke="currentColor" strokeWidth="1.7"/>
      <path d="M9 10V7.5a4 4 0 0 1 7.2-2.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
      <circle cx="12" cy="15" r="1" fill="currentColor"/>
    </svg>
  );
}
function IconHand() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M8 12V6.5a1.5 1.5 0 1 1 3 0V11m0 0V5.5a1.5 1.5 0 1 1 3 0V11m0 0V7.5a1.5 1.5 0 1 1 3 0V14a5 5 0 0 1-5 5h-1a5 5 0 0 1-4.6-3L4 11.5A1.6 1.6 0 0 1 7 10l1 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>); }
function IconPen() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 20l3.5-1 9.8-9.8a1 1 0 0 0 0-1.4L15.2 5.7a1 1 0 0 0-1.4 0L4 15.5 3 19zM12.5 7 17 11.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>); }
function IconLine() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 19 19 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>); }
function IconArrow() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 19 19 5M10 5h9v9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>); }
function IconRect() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="4" y="6" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.7"/></svg>); }
function IconEllipse() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="12" rx="8" ry="5.5" stroke="currentColor" strokeWidth="1.7"/></svg>); }
function IconText() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 7V5h12v2M12 5v14M9 19h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>); }
function IconEraser() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M7 16l8.5-8.5a1.4 1.4 0 0 1 2 0l.9.9a1.4 1.4 0 0 1 0 2L11 18H6l1-2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M5 18h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>); }

function IconImage() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="14" rx="2.2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M7 14.5 9.6 12l2.1 2.1 2.2-2.2L17 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8.2" cy="8.8" r="0.9" fill="currentColor" />
    </svg>
  );
}



























