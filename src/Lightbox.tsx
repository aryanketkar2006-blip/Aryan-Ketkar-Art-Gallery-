import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import type { Artwork } from "./types";
import { REACTIONS } from "./config";

// Stage 1: reactions are shown but switched off. Nothing is faked; Stage 2 connects the real database.
function Reactions() {
  return (
    <div className="react">
      <div className="react-row" role="group" aria-label="Reactions">
        {REACTIONS.map((r) => (
          <button key={r.key} className="chip" disabled title={r.label}>
            <span aria-hidden="true">{r.emoji}</span><span className="sr">{r.label}</span>
          </button>
        ))}
      </div>
      <p className="note">Reactions switch on once the gallery is connected to its database.</p>
    </div>
  );
}

export function Lightbox({ items }: { items: Artwork[] }) {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const loc = useLocation();
  const id = sp.get("art");
  const i = items.findIndex((a) => a.id === id);
  const a = i >= 0 ? items[i] : null;
  const box = useRef<HTMLDivElement>(null);
  const [bad, setBad] = useState(false);
  const pushed = Boolean((loc.state as { lb?: boolean } | null)?.lb);
  // Opened from a card: Back closes it. Opened from a shared link: just remove the param.
  const close = () => (pushed ? nav(-1) : nav({ search: "" }, { replace: true }));
  const go = (d: number) => nav({ search: `?art=${items[(i + d + items.length) % items.length].id}` }, { replace: true, state: loc.state });

  useEffect(() => { setBad(false); }, [id]);
  useEffect(() => {
    if (!a) return;
    const prev = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    box.current?.querySelector<HTMLElement>("button")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "Tab" && box.current) {
        const f = [...box.current.querySelectorAll<HTMLElement>("button:not([disabled]),a[href]")];
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; prev?.focus(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a?.id, pushed]);

  if (!a) return null;
  const meta = [a.medium, a.year].filter(Boolean).join(", ");
  return (
    <div className="lb" ref={box} role="dialog" aria-modal="true" aria-label={a.title} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <button className="lb-x" onClick={close} aria-label="Close">✕</button>
      <div className="lb-in">
        <div className="lb-img">
          {bad ? <p className="note">This image couldn’t be loaded. Close and try again.</p>
            : <img src={a.src} alt={a.alt} width={a.width} height={a.height} onError={() => setBad(true)} />}
        </div>
        <div className="lb-info">
          <p className="px">{a.category}</p>
          <h2>{a.title}</h2>
          {a.description && <p>{a.description}</p>}
          {meta && <p className="note">{meta}</p>}
          <Reactions />
          {items.length > 1 && (
            <div className="lb-nav">
              <button className="chip" onClick={() => go(-1)}>Previous</button>
              <button className="chip" onClick={() => go(1)}>Next</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
