import type { CSSProperties, ReactNode } from "react";
import type { BoardAction, FunctionGraphWidget as FGW, SignTableWidget as STW, VariationTableWidget as VTW } from "@/types/tutor";
import { inkColor } from "@/lib/board/latex";
import type { RenderItem } from "@/lib/board/layout";

function fontSizeFor(action: BoardAction) {
  if (action.action === "write_latex") return action.size ?? 34;
  if (action.action === "note") return action.size ?? 20;
  return action.size ?? 30;
}

export function BoardScene({ items }: { items: RenderItem[] }) {
  return (
    <g>
      <defs>
        <marker id="bp-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="context-stroke" />
        </marker>
      </defs>
      {items.map((item) => {
        if (item.kind === "box") {
          return (
            <rect
              key={item.id}
              x={item.rect.x}
              y={item.rect.y}
              width={item.rect.w}
              height={item.rect.h}
              rx={12}
              ry={12}
              fill="none"
              stroke={inkColor(item.action.color)}
              strokeWidth={2.5}
            />
          );
        }
        if (item.kind === "circle") {
          return (
            <ellipse
              key={item.id}
              cx={item.cx}
              cy={item.cy}
              rx={item.r}
              ry={item.r}
              fill="none"
              stroke={inkColor(item.action.color)}
              strokeWidth={2.5}
            />
          );
        }
        if (item.kind === "arrow") {
          return (
            <line
              key={item.id}
              x1={item.from.x}
              y1={item.from.y}
              x2={item.to.x}
              y2={item.to.y}
              stroke={inkColor(item.action.color)}
              strokeWidth={2.5}
              strokeLinecap="round"
              markerEnd="url(#bp-arrow)"
            />
          );
        }
        if (item.kind === "text" || item.kind === "math" || item.kind === "note") {
          const size = fontSizeFor(item.action);
          const mono = item.kind === "math";
          const italic = item.kind === "note";
          const fill = inkColor(item.action.color);
          return (
            <text
              key={item.id}
              x={item.action.x ?? 0}
              y={item.action.y ?? 0}
              fill={fill}
              fontSize={size}
              fontStyle={italic ? "italic" : "normal"}
              fontWeight={item.kind === "math" ? 500 : 400}
              fontFamily={
                mono
                  ? "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"
                  : "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
              }
              dominantBaseline="hanging"
              xmlSpace="preserve"
            >
              {item.text}
            </text>
          );
        }
        if (item.kind === "widget") {
          const w = item.action.widget;
          if (!w) return null;
          return <WidgetHost key={item.id} action={item.action} />;
        }
        return null;
      })}
    </g>
  );
}

function WidgetHost({ action }: { action: BoardAction }) {
  const w = action.widget!;
  const x = action.x ?? 0;
  const y = action.y ?? 0;
  const width = action.w ?? 560;
  const height = action.h ?? (w.kind === "function_graph" ? 360 : 240);
  return (
    <foreignObject x={x} y={y} width={width} height={height}>
      <div style={{ width, height }}>
        {w.kind === "sign_table" && <SignTableWidgetView spec={w} />}
        {w.kind === "variation_table" && <VariationTableWidgetView spec={w} />}
        {w.kind === "function_graph" && <FunctionGraphWidgetView spec={w} width={width} height={height} />}
      </div>
    </foreignObject>
  );
}

export function SignTableWidgetView({ spec }: { spec: STW }) {
  const { variable = "x", bounds, rows, title } = spec;
  const cols = Math.max(bounds.length, 2);
  return (
    <div style={frameStyle}>
      <div style={titleStyle}>
        <span>{title || "Tableau de signe"}</span>
        <span style={hintStyle}>{"compl\u00e8te les cases"}</span>
      </div>
      <div style={{ padding: 10 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `140px repeat(${cols}, minmax(48px, 1fr))`,
            gridAutoRows: "minmax(36px, auto)",
            border: "1.5px solid #44403c",
            borderRadius: 6,
            overflow: "hidden",
            background: "#fff",
            fontSize: 14,
          }}
        >
          <Cell header>{variable}</Cell>
          {bounds.map((b, i) => (
            <Cell key={i} header center>
              {b}
            </Cell>
          ))}
          {rows.map((row, rIdx) => (
            <SignRowBlock key={rIdx} row={row} bounds={bounds} isLast={rIdx === rows.length - 1} />
          ))}
        </div>
      </div>
    </div>
  );
}

function SignRowBlock({
  row,
  bounds,
  isLast,
}: {
  row: { label: string; signs?: string[]; values?: string[] };
  bounds: string[];
  isLast: boolean;
}) {
  const cols = bounds.length;
  const signs = row.signs ?? [];
  const values = row.values ?? [];
  const cells: ReactNode[] = [];
  for (let i = 0; i < cols; i++) {
    const val = values[i] ?? "";
    const sign = signs[i] ?? "";
    const showSign = i < cols - 1 && signs.length > 0;
    cells.push(
      <Cell key={i} center lastRow={isLast}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, width: "100%" }}>
          <span
            style={{
              minWidth: 18,
              textAlign: "center",
              color: val === "0" ? "#dc2626" : "#1c1917",
              fontWeight: val === "0" ? 700 : 500,
            }}
          >
            {val || "\u00A0"}
          </span>
          {showSign && (
            <span
              style={{
                marginLeft: "auto",
                paddingLeft: 8,
                paddingRight: 2,
                color: sign === "+" ? "#16a34a" : sign === "-" ? "#dc2626" : "#78716c",
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              {sign || "\u00A0"}
            </span>
          )}
        </div>
      </Cell>,
    );
  }
  return (
    <>
      <Cell lastRow={isLast} labelCell>
        <span style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 14 }}>{row.label}</span>
      </Cell>
      {cells}
    </>
  );
}

export function VariationTableWidgetView({ spec }: { spec: VTW }) {
  const { variable = "x", bounds, rows, title } = spec;
  const cols = Math.max(bounds.length, 2);
  return (
    <div style={frameStyle}>
      <div style={titleStyle}>
        <span>{title || "Tableau de variations"}</span>
        <span style={hintStyle}>{"compl\u00e8te les cases"}</span>
      </div>
      <div style={{ padding: 10 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `140px repeat(${cols}, minmax(48px, 1fr))`,
            gridAutoRows: "minmax(40px, auto)",
            border: "1.5px solid #44403c",
            borderRadius: 6,
            overflow: "hidden",
            background: "#fff",
            fontSize: 14,
          }}
        >
          <Cell header>{variable}</Cell>
          {bounds.map((b, i) => (
            <Cell key={i} header center>
              {b}
            </Cell>
          ))}
          {rows.map((row, rIdx) => (
            <VariationRowBlock key={rIdx} row={row} colCount={cols} isLast={rIdx === rows.length - 1} />
          ))}
        </div>
      </div>
    </div>
  );
}

function VariationRowBlock({
  row,
  colCount,
  isLast,
}: {
  row: { label: string; items: string[] };
  colCount: number;
  isLast: boolean;
}) {
  const items = row.items ?? [];
  const cells: ReactNode[] = [];
  if (items.length === colCount * 2 - 1) {
    for (let i = 0; i < colCount; i++) {
      const value = items[i * 2] ?? "";
      const arrow = i < colCount - 1 ? items[i * 2 + 1] ?? "" : "";
      cells.push(
        <Cell key={i} center lastRow={isLast}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", gap: 6 }}>
            <span style={{ minWidth: 18, textAlign: "center", fontWeight: 600 }}>{value || "\u00A0"}</span>
            {i < colCount - 1 && (
              <span
                style={{
                  marginLeft: "auto",
                  color: arrow === "\u2197" ? "#16a34a" : arrow === "\u2198" ? "#dc2626" : "#78716c",
                  fontSize: 18,
                  fontWeight: 700,
                }}
              >
                {arrow || ""}
              </span>
            )}
          </div>
        </Cell>,
      );
    }
  } else {
    for (let i = 0; i < colCount; i++) {
      const v = items[i] ?? "";
      const isArrow = v === "\u2197" || v === "\u2198" || v === "↗" || v === "↘";
      cells.push(
        <Cell key={i} center lastRow={isLast}>
          <span
            style={{
              color: v === "\u2197" ? "#16a34a" : v === "\u2198" ? "#dc2626" : v === "0" ? "#dc2626" : "#1c1917",
              fontWeight: 600,
              fontSize: isArrow ? 20 : 14,
            }}
          >
            {v || "\u00A0"}
          </span>
        </Cell>,
      );
    }
  }
  return (
    <>
      <Cell lastRow={isLast} labelCell>
        <span style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 14 }}>{row.label}</span>
      </Cell>
      {cells}
    </>
  );
}

export function FunctionGraphWidgetView({ spec, width, height }: { spec: FGW; width: number; height: number }) {
  const w = width;
  const h = height;
  const xMin = spec.xMin ?? -5;
  const xMax = spec.xMax ?? 5;
  const yMin = spec.yMin ?? -5;
  const yMax = spec.yMax ?? 5;
  const points = spec.points ?? [];
  const markers = spec.markers ?? [];
  const showGrid = spec.showGrid ?? true;
  const xLabel = spec.xLabel ?? "x";
  const yLabel = spec.yLabel ?? "y";
  const title = spec.title ?? "Graphe de f";
  const pad = { l: 44, r: 18, t: 28, b: 36 };
  const iw = Math.max(10, w - pad.l - pad.r);
  const ih = Math.max(10, h - pad.t - pad.b);
  const sx = (x: number) => pad.l + ((x - xMin) / (xMax - xMin || 1)) * iw;
  const sy = (y: number) => pad.t + ih - ((y - yMin) / (yMax - yMin || 1)) * ih;
  const x0 = sx(0);
  const y0 = sy(0);
  const xAxisVisible = yMin <= 0 && yMax >= 0;
  const yAxisVisible = xMin <= 0 && xMax >= 0;
  const xTicks = niceTicks(xMin, xMax, 8);
  const yTicks = niceTicks(yMin, yMax, 6);
  const pathD = points.length > 0 ? points.map((p, i) => `${i === 0 ? "M" : "L"} ${sx(p.x).toFixed(2)} ${sy(p.y).toFixed(2)}`).join(" ") : "";
  const clipId = `fg-${Math.abs(hash(`${title}:${xMin}:${xMax}:${yMin}:${yMax}`))}`;

  return (
    <div
      style={{
        width: w,
        height: h,
        position: "relative",
        background: "#fffefb",
        border: "2px solid #1c1917",
        borderRadius: 10,
        boxShadow: "0 2px 8px rgba(28,25,23,0.08)",
        overflow: "hidden",
        fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
        color: "#1c1917",
      }}
    >
      <div style={{ position: "absolute", top: 6, left: 12, fontSize: 12, fontWeight: 700, color: "#44403c" }}>{title}</div>
      <svg width={w} height={h} style={{ display: "block" }}>
        <defs>
          <clipPath id={clipId}>
            <rect x={pad.l} y={pad.t} width={iw} height={ih} />
          </clipPath>
        </defs>
        {showGrid && xTicks.map((tx, i) => <line key={`gx-${i}`} x1={sx(tx)} y1={pad.t} x2={sx(tx)} y2={pad.t + ih} stroke="#e7e5e4" strokeWidth={1} />)}
        {showGrid && yTicks.map((ty, i) => <line key={`gy-${i}`} x1={pad.l} y1={sy(ty)} x2={pad.l + iw} y2={sy(ty)} stroke="#e7e5e4" strokeWidth={1} />)}
        {xAxisVisible && (
          <>
            <line x1={pad.l} y1={y0} x2={pad.l + iw} y2={y0} stroke="#57534e" strokeWidth={1.5} />
            <polygon points={`${pad.l + iw},${y0} ${pad.l + iw - 7},${y0 - 3.5} ${pad.l + iw - 7},${y0 + 3.5}`} fill="#57534e" />
            <text x={pad.l + iw - 2} y={y0 - 8} fontSize={12} fill="#57534e" textAnchor="end">
              {xLabel}
            </text>
          </>
        )}
        {yAxisVisible && (
          <>
            <line x1={x0} y1={pad.t + ih} x2={x0} y2={pad.t} stroke="#57534e" strokeWidth={1.5} />
            <polygon points={`${x0},${pad.t} ${x0 - 3.5},${pad.t + 7} ${x0 + 3.5},${pad.t + 7}`} fill="#57534e" />
            <text x={x0 + 8} y={pad.t + 10} fontSize={12} fill="#57534e">
              {yLabel}
            </text>
          </>
        )}
        {xTicks.map((tx, i) => {
          const px = sx(tx);
          if (px < pad.l - 5 || px > pad.l + iw + 5) return null;
          return (
            <g key={`tx-${i}`}>
              {xAxisVisible && <line x1={px} y1={y0 - 3} x2={px} y2={y0 + 3} stroke="#57534e" strokeWidth={1} />}
              {Math.abs(tx) > 1e-9 && (
                <text x={px} y={(xAxisVisible ? y0 : pad.t + ih) + 16} fontSize={10} fill="#78716c" textAnchor="middle">
                  {formatTick(tx)}
                </text>
              )}
            </g>
          );
        })}
        {yTicks.map((ty, i) => {
          const py = sy(ty);
          if (py < pad.t - 5 || py > pad.t + ih + 5) return null;
          return (
            <g key={`ty-${i}`}>
              {yAxisVisible && <line x1={x0 - 3} y1={py} x2={x0 + 3} y2={py} stroke="#57534e" strokeWidth={1} />}
              {Math.abs(ty) > 1e-9 && (
                <text x={(yAxisVisible ? x0 : pad.l) - 8} y={py + 3} fontSize={10} fill="#78716c" textAnchor="end">
                  {formatTick(ty)}
                </text>
              )}
            </g>
          );
        })}
        {xAxisVisible && yAxisVisible && (
          <text x={x0 - 6} y={y0 + 14} fontSize={10} fill="#78716c" textAnchor="end">
            0
          </text>
        )}
        <g clipPath={`url(#${clipId})`}>
          {pathD && <path d={pathD} fill="none" stroke="#2563eb" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />}
          {markers.map((m, i) => (
            <g key={`m-${i}`}>
              <line x1={sx(m.x)} y1={sy(m.y)} x2={sx(m.x)} y2={yAxisVisible ? sy(0) : pad.t + ih} stroke="#a8a29e" strokeWidth={1} strokeDasharray="4 3" />
              <line x1={sx(m.x)} y1={sy(m.y)} x2={yAxisVisible ? sx(0) : pad.l} y2={sy(m.y)} stroke="#a8a29e" strokeWidth={1} strokeDasharray="4 3" />
              <circle cx={sx(m.x)} cy={sy(m.y)} r={4} fill="#dc2626" stroke="#fff" strokeWidth={1.5} />
              {m.label && (
                <text x={sx(m.x) + 8} y={sy(m.y) - 8} fontSize={11} fill="#1c1917" fontWeight={600}>
                  {m.label}
                </text>
              )}
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

function niceTicks(min: number, max: number, count: number): number[] {
  if (!(max > min)) return [min];
  const span = max - min;
  const step = niceStep(span / Math.max(1, count));
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 0.5; v += step) {
    const vv = Number((Math.round(v / step) * step).toFixed(10));
    if (vv >= min - step * 0.001 && vv <= max + step * 0.001) ticks.push(Number(vv.toFixed(6)));
  }
  return ticks;
}
function niceStep(raw: number): number {
  if (raw <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / pow;
  let nf = 1;
  if (f <= 1) nf = 1;
  else if (f <= 2) nf = 2;
  else if (f <= 5) nf = 5;
  else nf = 10;
  return nf * pow;
}
function formatTick(n: number): string {
  const a = Math.abs(n);
  if (a >= 1000 || (a > 0 && a < 0.01)) return n.toExponential(0);
  if (Number.isInteger(n)) return String(n);
  return String(Number(n.toFixed(2)));
}
function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

const frameStyle: CSSProperties = {
  width: "100%",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  background: "#fffefb",
  border: "2px solid #1c1917",
  borderRadius: 10,
  boxShadow: "0 2px 8px rgba(28,25,23,0.08)",
  overflow: "hidden",
  fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
  color: "#1c1917",
};
const titleStyle: CSSProperties = {
  padding: "8px 12px",
  borderBottom: "1.5px solid #d6d3d1",
  background: "#fafaf8",
  fontSize: 13,
  fontWeight: 700,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
};
const hintStyle: CSSProperties = { fontSize: 11, fontWeight: 500, color: "#78716c" };

function Cell({
  children,
  header,
  center,
  lastRow,
  labelCell,
}: {
  children: ReactNode;
  header?: boolean;
  center?: boolean;
  lastRow?: boolean;
  labelCell?: boolean;
}) {
  return (
    <div
      style={{
        padding: "6px 10px",
        borderRight: "1px solid #a8a29e",
        borderBottom: lastRow ? "none" : "1px solid #a8a29e",
        background: header ? "#f5f5f4" : "#fff",
        fontWeight: header || labelCell ? 600 : 500,
        display: "flex",
        alignItems: "center",
        justifyContent: center ? "center" : "flex-start",
        minHeight: 36,
        fontSize: 14,
        color: "#1c1917",
      }}
    >
      {children}
    </div>
  );
}
