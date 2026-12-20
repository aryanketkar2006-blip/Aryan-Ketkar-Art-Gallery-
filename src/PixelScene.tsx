import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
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
      const t = (y - top) / h; r(c, x, y, 1, 1, t < 0.5 ? "#FFFFFF" : t < 0.68 ? "#F3E6F0" : "#D3C4E6");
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
      if (snow && t < 96) r(c, x, t, 1, Math.min(5, 100 - t), s <= 0 ? "#FFF1E6" : "#DCE0F5");
    }
  };
  layer(far, "#BDB4E4", "#9C9AD4", true); layer(mid, "#8F9FD6", "#7585C4"); layer(hill, "#5FA06C", "#4E8C62");
  const pine = (x: number, yb: number, h: number) => {
    for (let k = 0; k < h; k++) { const hw = Math.floor(k / 3) + 1; r(c, x - hw, yb - h + k, hw, 1, "#2F6B4F"); r(c, x, yb - h + k, hw + 1, 1, k % 6 < 3 ? "#3F8A5C" : "#58A86A"); }
    r(c, x - 1, yb, 2, 3, "#5A3E2B");
  };
  [8, 26, 41, 57, 72, 88, 236, 252, 296, 310].forEach((x, i) => pine(x, 135 + (i % 3), 18 + ((i * 7) % 13)));
  const canopy = (cx: number, cy: number, k: number, pal: string[]) => {
    r(c, cx - 2, cy + 10 * k, 5, 34, "#6B4A32");
    for (let y = Math.floor(cy - 20 * k); y < cy + 20 * k; y++) for (let x = Math.floor(cx - 30 * k); x < cx + 30 * k; x++) {
      if ([[0, 0, 16], [-13, 6, 11], [13, 6, 11], [0, -9, 10]].some(([a, b, q]) => ((x - cx - a * k) / (q * k)) ** 2 + ((y - cy - b * k) / (q * k)) ** 2 < 1)) {
        const t = (y - cy + 20 * k) / (40 * k); r(c, x, y, 1, 1, rand() < 0.12 ? pal[3] : t < 0.35 ? pal[0] : t < 0.7 ? pal[1] : pal[2]);
      }
    }
  };
  canopy(276, 108, 1, ["#6FB070", "#4E9A5E", "#3A7F50", "#2F6B4F"]);          // oak
  canopy(24, 112, 0.8, ["#F7C1D5", "#EE98B8", "#D9779C", "#B85A82"]);         // cherry blossom
  canopy(122, 116, 0.7, ["#F2C14E", "#E8923A", "#CF6A2B", "#9E4A1E"]);        // autumn tree
  r(c, 98, 128, 64, 8, "#E3C75E"); for (let x = 98; x < 162; x += 3) r(c, x, 128, 1, 8, "#C9A93F"); // wheat field
  for (let k = 0; k < 8; k++) r(c, 64 - k, 116 + k, 2 * k + 3, 1, "#C8553D");                      // cabin
  r(c, 58, 124, 14, 12, "#F0DFC0"); r(c, 64, 130, 3, 6, "#7A5A3A"); r(c, 59, 127, 3, 3, "#8DB6E6"); r(c, 69, 114, 2, 5, "#8A6B55");
  const G = ["#8CBF63", "#7FB357", "#72A64D"];
  for (let y = 134; y < H; y++) {
    const f = ((y - 134) / (H - 134)) * 2, i = Math.floor(Math.min(f, 1.999)), fr = f - i;
    for (let x = 0; x < W; x++) r(c, x, y, 1, 1, fr > 0.7 && thr(x, y) < (fr - 0.7) * 3.3 ? G[Math.min(i + 1, 2)] : G[i]);
    const t = (y - 134) / (H - 134), cx = 160 + Math.round(Math.sin(y * 0.06) * 7 * (1 - t)), w = Math.round(3 + t * 34);
    r(c, cx - w, y, w * 2, 1, "#E2C28C"); r(c, cx - w, y, 1, 1, "#C9A56E"); r(c, cx + w - 1, y, 1, 1, "#C9A56E");
  }
  for (let y = 144; y < 158; y++) for (let x = 30; x < 92; x++) { // pond
    const d = ((x - 61) / 30) ** 2 + ((y - 151) / 6.5) ** 2;
    if (d < 1) r(c, x, y, 1, 1, d > 0.8 ? "#4C93C9" : (x + y * 2) % 7 === 0 ? "#BFE3F7" : "#6FB6E8");
  }
  ([[20, 148, "#D95D5D"], [100, 170, "#B58AD6"], [125, 158, "#F2C14E"], [215, 146, "#FFFFFF"], [252, 168, "#F28CB1"], [292, 152, "#FF9F45"]] as [number, number, string][])
    .forEach(([px, py, col]) => { for (let k = 0; k < 18; k++) r(c, px + Math.floor(rand() * 20 - 10), py + Math.floor(rand() * 8 - 4), 1, 1, col); });
  for (let i = 0; i < 200; i++) {
    const x = Math.floor(rand() * W), y = 136 + Math.floor(rand() * (H - 144)), col = ["#5E9444", "#5E9444", "#FFFFFF", "#E8B84F", "#D77F64", "#B58AD6"][Math.floor(rand() * 6)];
    r(c, x, y, 1, col === "#5E9444" ? 2 : 1, col);
  }
  for (let y = H - 7; y < H; y++) for (let x = 0; x < W; x++) if (thr(x, y) < ((y - (H - 7)) / 6) * 0.8) r(c, x, y, 1, 1, PAPER);
}


// Tiny villagers and pets stroll across the meadow. All figures are drawn with their feet at y=0, facing +x.
type W = { t: "p" | "dog" | "cat"; lane: number; s: number; dir: 1 | -1; dur: number; delay: number; a: string; b?: string; c?: string };
const CAST: W[] = [
  { t: "p", lane: 146, s: 0.9, dir: 1, dur: 70, delay: -12, a: "#D77F64", b: "#262522", c: "#C98F6B" },
  { t: "p", lane: 160, s: 1.1, dir: -1, dur: 55, delay: -30, a: "#E8B84F", b: "#6B4A32", c: "#E9B98F" },
  { t: "dog", lane: 160, s: 1.1, dir: -1, dur: 55, delay: -34, a: "#B9855A" },
  { t: "p", lane: 172, s: 1.3, dir: 1, dur: 80, delay: -50, a: "#8E6FC0", b: "#3A2A22", c: "#F0C8A0" },
  { t: "p", lane: 149, s: 0.9, dir: -1, dur: 90, delay: -5, a: "#5E9444", b: "#B5651D", c: "#C98F6B" },
  { t: "dog", lane: 168, s: 1.2, dir: 1, dur: 26, delay: -9, a: "#E8E0D0" },
  { t: "cat", lane: 176, s: 1.3, dir: -1, dur: 60, delay: -40, a: "#4A4540" },
  { t: "cat", lane: 144, s: 0.9, dir: 1, dur: 75, delay: -3, a: "#E3A15C" },
].sort((x, y) => x.lane - y.lane) as W[];
function Walker({ w }: { w: W }) {
  const { a, b, c } = w;
  return (
    <g style={{ transform: "translateX(-40px)", animation: `${w.dir > 0 ? "wR" : "wL"} ${w.dur}s linear ${w.delay}s infinite` }}>
      <g transform={`translate(0 ${w.lane}) scale(${w.s})`}><g transform={w.dir < 0 ? "scale(-1 1)" : undefined}>
        {w.t === "p" && <>
          <rect x="-3" y="-14" width="6" height="2" fill={b} /><rect x="-3" y="-12" width="6" height="3" fill={c} /><rect x="1" y="-11" width="1" height="1" fill="#262522" />
          <rect x="-3" y="-9" width="6" height="5" fill={a} /><rect className="lg1" x="-2" y="-4" width="2" height="4" fill="#262522" /><rect className="lg2" x="0" y="-4" width="2" height="4" fill="#262522" />
        </>}
        {w.t === "dog" && <>
          <rect x="-4" y="-5" width="8" height="3" fill={a} /><rect x="3" y="-7" width="3" height="3" fill={a} /><rect x="6" y="-6" width="1" height="1" fill="#262522" /><rect x="-6" y="-6" width="2" height="1" fill={a} />
          <rect className="lg1" x="-4" y="-2" width="1" height="2" fill={a} /><rect className="lg2" x="-2" y="-2" width="1" height="2" fill={a} /><rect className="lg1" x="1" y="-2" width="1" height="2" fill={a} /><rect className="lg2" x="3" y="-2" width="1" height="2" fill={a} />
        </>}
        {w.t === "cat" && <>
          <rect x="-3" y="-4" width="6" height="2" fill={a} /><rect x="2" y="-6" width="3" height="3" fill={a} /><rect x="2" y="-7" width="1" height="1" fill={a} /><rect x="4" y="-7" width="1" height="1" fill={a} />
          <rect x="-5" y="-7" width="1" height="4" fill={a} /><rect className="lg1" x="-3" y="-2" width="1" height="2" fill={a} /><rect className="lg2" x="2" y="-2" width="1" height="2" fill={a} />
        </>}
      </g></g>
    </g>
  );
}

type Look = [number, number];
export default function PixelScene() {
  const sky = useRef<HTMLCanvasElement>(null), cl = useRef<HTMLCanvasElement>(null), land = useRef<HTMLCanvasElement>(null), head = useRef<SVGGElement>(null);
  const [[dx, dy], setLook] = useState<Look>([0, 0]);
  const nav = useNavigate();
  const [hot, setHot] = useState(false);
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
    <div className="scene">
      <canvas aria-hidden="true" ref={sky} width={W} height={H} className="pc" />
      <canvas aria-hidden="true" ref={cl} width={W * 4} height={H} className="cl" />
      <canvas aria-hidden="true" ref={land} width={W} height={H} className="pc" />
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges">
        <g aria-hidden="true">
          {/* easel with a tiny landscape sketch */}
          <rect x="178" y="141" width="2" height="11" fill="#7A5A3A" /><rect x="192" y="141" width="2" height="11" fill="#7A5A3A" /><rect x="174" y="140" width="24" height="1" fill="#7A5A3A" />
          <rect className="fr" x="175" y="124" width="22" height="17" fill={hot ? "#E8B84F" : "#262522"} /><rect x="176" y="125" width="20" height="15" fill="#F7F2E8" />
          <rect x="190" y="127" width="3" height="3" fill="#E8B84F" /><rect x="178" y="137" width="16" height="1" fill="#262522" /><rect x="180" y="136" width="6" height="1" fill="#262522" /><rect x="182" y="135" width="2" height="1" fill="#262522" /><rect x="187" y="136" width="5" height="1" fill="#262522" /><rect x="189" y="135" width="1" height="1" fill="#262522" />
          {CAST.filter((w) => w.lane < 152).map((w, i) => <Walker key={"b" + i} w={w} />)}
          {/* the artist: beret, big eyes that follow the cursor, scarf, pencil in hand */}
          <g transform="translate(154 122)">
            <g ref={head}>
              <rect x="5" y="-1" width="2" height="1" fill="#B8402F" /><rect x="2" y="0" width="8" height="1" fill="#D9553F" /><rect x="0" y="1" width="12" height="2" fill="#D9553F" />
              <rect x="0" y="3" width="12" height="2" fill="#3A2A22" /><rect x="0" y="5" width="1" height="3" fill="#3A2A22" /><rect x="11" y="5" width="1" height="3" fill="#3A2A22" />
              <rect x="1" y="5" width="10" height="8" fill="#F2C9A0" />
              {[1, 7].map((x) => <g key={x}><rect x={x} y="6" width="4" height="4" fill="#fff" /><rect x={x + 1 + dx} y={7 + dy} width="2" height="2" fill="#262522" /><rect x={x + 1 + dx} y={7 + dy} width="1" height="1" fill="#fff" /></g>)}
              <rect x="1" y="10" width="2" height="1" fill="#F2A7A0" /><rect x="9" y="10" width="2" height="1" fill="#F2A7A0" />
              <rect x="4" y="11" width="1" height="1" fill="#B5654F" /><rect x="7" y="11" width="1" height="1" fill="#B5654F" /><rect x="5" y="12" width="2" height="1" fill="#B5654F" />
            </g>
            <rect x="1" y="13" width="10" height="9" fill="#3F63A0" /><rect x="1" y="13" width="10" height="2" fill="#E8B84F" />
            <rect x="-1" y="14" width="2" height="7" fill="#3F63A0" /><rect x="11" y="14" width="2" height="7" fill="#3F63A0" />
            <rect x="-1" y="21" width="2" height="2" fill="#F2C9A0" /><rect x="11" y="21" width="2" height="2" fill="#F2C9A0" />
            <rect x="13" y="18" width="1" height="5" fill="#E8B84F" /><rect x="13" y="23" width="1" height="1" fill="#262522" />
            <rect x="2" y="22" width="3" height="6" fill="#2E3A59" /><rect x="7" y="22" width="3" height="6" fill="#2E3A59" />
            <rect x="1" y="28" width="4" height="2" fill="#262522" /><rect x="7" y="28" width="4" height="2" fill="#262522" />
          </g>
          {CAST.filter((w) => w.lane >= 152).map((w, i) => <Walker key={"f" + i} w={w} />)}
        </g>
        {/* the easel is the way into the admin sign-in page */}
        <a href="/admin" aria-label="Artist sign in" className="easel" onClick={(e) => { e.preventDefault(); nav("/admin"); }} onMouseEnter={() => setHot(true)} onMouseLeave={() => setHot(false)} onFocus={() => setHot(true)} onBlur={() => setHot(false)}>
          <rect className="hit" x="172" y="120" width="30" height="34" fill="rgba(0,0,0,0)" />
        </a>
      </svg>
    </div>
  );
}
