import { useEffect, useRef, useState } from "react";
// Original pixel-art hero, generated in code on a 320x180 grid. Layers: sky, drifting clouds, land, then the artist.
const W = 320, H = 180, PAPER = "#F7F2E8";
type C = CanvasRenderingContext2D;
const rng = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const thr = (x: number, y: number) => [[0, 0.5], [0.75, 0.25]][y & 1][x & 1];
const r = (c: C, x: number, y: number, w: number, h: number, f: string) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const ridge = (x: number, b: number, a: number, p: number) => Math.round(b + Math.sin(x * 0.03 + p) * a + Math.sin(x * 0.08 + p * 2) * a * 0.45 + Math.sin(x * 0.19 + p * 3) * a * 0.15);

function drawSky(c: C) {
  const B = ["#4F86D6", "#6499E0", "#7BADE8", "#96C0EF", "#B4D3F4", "#D3E6F7"];
  for (let y = 0; y < H; y++) {
    const f = Math.min(y / 112, 1) * (B.length - 1), i = Math.min(Math.floor(f), B.length - 2), fr = f - i;
    for (let x = 0; x < W; x++) r(c, x, y, 1, 1, fr > thr(x, y) ? B[i + 1] : B[i]);
  }
}
function puff(c: C, cx: number, cy: number, s: number) {
  const cs = [[0, 2, 8], [11, -2, 10], [23, 1, 8], [12, 4, 9]], top = cy - 14 * s, h = 26 * s;
  for (let y = Math.floor(top); y < top + h; y++) for (let x = Math.floor(cx - 12 * s); x < cx + 38 * s; x++) {
    if (cs.some(([ox, oy, rad]) => ((x - cx - ox * s) / (rad * s)) ** 2 + (((y - cy - oy * s) * 1.7) / (rad * s)) ** 2 < 1)) {
      const t = (y - top) / h; r(c, x, y, 1, 1, t < 0.5 ? "#FFFFFF" : t < 0.68 ? "#E6F0FA" : "#C4D9EF");
    }
  }
}
function drawClouds(c: C) { // four identical tiles so the drift loops seamlessly
  for (let k = 0; k < 4; k++) for (const [x, y, s] of [[12, 28, 1.2], [110, 58, 0.9], [200, 20, 1.4], [250, 70, 0.8]]) puff(c, x + k * W, y, s);
}
function drawLand(c: C) {
  const rand = rng(7), far = (x: number) => ridge(x, 100, 14, 1.3), mid = (x: number) => ridge(x, 118, 10, 4.1), hill = (x: number) => ridge(x, 130, 5, 2.2);
  const layer = (f: (x: number) => number, lit: string, dark: string, snow = false) => {
    for (let x = 0; x < W; x++) {
      const t = f(x), s = f(x + 1) - f(x - 1);
      r(c, x, t, 1, 142 - t, s <= 0 ? lit : dark);
      if (snow && t < 96) r(c, x, t, 1, Math.min(5, 100 - t), s <= 0 ? "#FFFFFF" : "#DCE6F5");
    }
  };
  layer(far, "#B3BEE8", "#9CA8DA", true); layer(mid, "#8F9FD6", "#7585C4"); layer(hill, "#5FA06C", "#4E8C62");
  const pine = (x: number, yb: number, h: number) => {
    for (let k = 0; k < h; k++) { const hw = Math.floor(k / 3) + 1; r(c, x - hw, yb - h + k, hw, 1, "#2F6B4F"); r(c, x, yb - h + k, hw + 1, 1, k % 6 < 3 ? "#3F8A5C" : "#58A86A"); }
    r(c, x - 1, yb, 2, 3, "#5A3E2B");
  };
  [8, 26, 41, 57, 72, 88, 236, 252, 296, 310].forEach((x, i) => pine(x, hill(x) + 6, 16 + ((i * 7) % 13)));
  const ox = 276, oy = 108; // oak
  r(c, ox - 2, oy + 10, 5, 30, "#6B4A32");
  for (let y = oy - 20; y < oy + 20; y++) for (let x = ox - 30; x < ox + 30; x++) {
    if ([[0, 0, 16], [-13, 6, 11], [13, 6, 11], [0, -9, 10]].some(([a, b, q]) => ((x - ox - a) / q) ** 2 + ((y - oy - b) / q) ** 2 < 1)) {
      const t = (y - oy + 20) / 40; r(c, x, y, 1, 1, rand() < 0.12 ? "#2F6B4F" : t < 0.35 ? "#6FB070" : t < 0.7 ? "#4E9A5E" : "#3A7F50");
    }
  }
  const G = ["#8CBF63", "#7FB357", "#72A64D"];
  for (let y = 134; y < H; y++) {
    const f = ((y - 134) / (H - 134)) * 2, i = Math.floor(Math.min(f, 1.999)), fr = f - i;
    for (let x = 0; x < W; x++) r(c, x, y, 1, 1, fr > 0.7 && thr(x, y) < (fr - 0.7) * 3.3 ? G[Math.min(i + 1, 2)] : G[i]);
    const t = (y - 134) / (H - 134), cx = 160 + Math.round(Math.sin(y * 0.06) * 7 * (1 - t)), w = Math.round(3 + t * 34);
    r(c, cx - w, y, w * 2, 1, "#E2C28C"); r(c, cx - w, y, 1, 1, "#C9A56E"); r(c, cx + w - 1, y, 1, 1, "#C9A56E");
  }
  for (let i = 0; i < 260; i++) {
    const x = Math.floor(rand() * W), y = 136 + Math.floor(rand() * (H - 144)), col = ["#5E9444", "#5E9444", "#FFFFFF", "#E8B84F", "#D77F64", "#B58AD6"][Math.floor(rand() * 6)];
    r(c, x, y, 1, col === "#5E9444" ? 2 : 1, col);
  }
  for (let y = H - 9; y < H; y++) for (let x = 0; x < W; x++) if (y >= H - 2 || thr(x, y) < (y - (H - 9)) / 7) r(c, x, y, 1, 1, PAPER);
}

type Look = [number, number];
export default function PixelScene() {
  const sky = useRef<HTMLCanvasElement>(null), cl = useRef<HTMLCanvasElement>(null), land = useRef<HTMLCanvasElement>(null), head = useRef<SVGGElement>(null);
  const [[dx, dy], setLook] = useState<Look>([0, 0]);
  useEffect(() => { drawSky(sky.current!.getContext("2d")!); drawClouds(cl.current!.getContext("2d")!); drawLand(land.current!.getContext("2d")!); }, []);
  useEffect(() => { // eyes follow the pointer; with no pointer movement he glances around by himself
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = 0, i = 0;
    const seq: Look[] = [[-1, 0], [0, 0], [1, 0], [0, -1], [0, 0], [1, 1], [0, 0]];
    const set = (d: Look) => setLook((p) => (p[0] === d[0] && p[1] === d[1] ? p : d));
    const move = (e: PointerEvent) => {
      last = Date.now();
      const b = head.current?.getBoundingClientRect(); if (!b) return;
      const vx = e.clientX - (b.left + b.width / 2), vy = e.clientY - (b.top + b.height / 2);
      set([vx > 50 ? 1 : vx < -50 ? -1 : 0, vy > 50 ? 1 : vy < -50 ? -1 : 0]);
    };
    const t = setInterval(() => { if (Date.now() - last > 4000) set(seq[i++ % seq.length]); }, 1400);
    window.addEventListener("pointermove", move);
    return () => { clearInterval(t); window.removeEventListener("pointermove", move); };
  }, []);
  return (
    <div className="scene" aria-hidden="true">
      <canvas ref={sky} width={W} height={H} className="pc" />
      <canvas ref={cl} width={W * 4} height={H} className="cl" />
      <canvas ref={land} width={W} height={H} className="pc" />
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges">
        <rect x="178" y="140" width="2" height="12" fill="#7A5A3A" /><rect x="192" y="140" width="2" height="12" fill="#7A5A3A" />
        <rect x="176" y="128" width="20" height="15" fill="#262522" /><rect x="177" y="129" width="18" height="13" fill="#F7F2E8" />
        <rect x="180" y="136" width="10" height="1" fill="#262522" /><rect x="183" y="133" width="4" height="3" fill="#262522" />
        <g transform="translate(155 130)"><g className="bob">
          <g ref={head}>
            <rect width="10" height="3" fill="#3A2A22" /><rect y="3" width="10" height="6" fill="#E9B98F" />
            {[1, 6].map((x) => <g key={x}><rect x={x} y="4" width="3" height="3" fill="#fff" /><rect x={x + 1 + dx} y={5 + dy} width="1" height="1" fill="#262522" /></g>)}
            <rect x="3" y="8" width="4" height="1" fill="#C98F6B" />
          </g>
          <rect x="-1" y="9" width="12" height="8" fill="#3F63A0" />
          <rect x="-3" y="10" width="2" height="6" fill="#3F63A0" /><rect x="11" y="10" width="2" height="6" fill="#3F63A0" />
          <rect x="-3" y="16" width="2" height="2" fill="#E9B98F" /><rect x="11" y="16" width="2" height="2" fill="#E9B98F" />
          <rect x="1" y="17" width="3" height="5" fill="#262522" /><rect x="6" y="17" width="3" height="5" fill="#262522" />
        </g></g>
      </svg>
    </div>
  );
}
