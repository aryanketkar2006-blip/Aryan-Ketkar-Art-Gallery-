import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Artwork } from "./types";
import { CATEGORIES, useArtworks } from "./data";
import { Lightbox } from "./Lightbox";

export function Card({ a }: { a: Artwork }) {
  const nav = useNavigate();
  return (
    <button className="card" aria-label={`Open ${a.title}`} onClick={() => nav({ search: `?art=${a.id}` }, { state: { lb: true } })}>
      <img src={a.thumb} alt={a.alt} width={a.width} height={a.height} loading="lazy" />
      <span className="cap"><b>{a.title}</b>{a.medium && <i>{a.medium}</i>}</span>
    </button>
  );
}

const PAGE = 12;
export default function Gallery() {
  const { items, error } = useArtworks();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  const cats = useMemo(() => CATEGORIES.filter((c) => items?.some((a) => a.category === c)), [items]);
  const list = useMemo(
    () => (items ?? []).filter((a) => (cat === "All" || a.category === cat) && a.title.toLowerCase().includes(q.trim().toLowerCase())),
    [items, cat, q]
  );
  return (
    <main className="sec wrap">
      <h1 className="h2">Full gallery</h1>
      <div className="tools">
        <div className="chips" role="group" aria-label="Filter by category">
          {["All", ...cats].map((c) => (
            <button key={c} className="chip" aria-pressed={cat === c} onClick={() => { setCat(c); setShown(PAGE); }}>{c}</button>
          ))}
        </div>
        <label className="sr" htmlFor="q">Search by title</label>
        <input id="q" className="search" type="search" placeholder="Search by title" value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} />
      </div>
      {error && <p className="note">The gallery couldn’t be loaded. Refresh the page to try again.</p>}
      {!error && !items && <p className="note">Loading drawings…</p>}
      {items && list.length === 0 && <p className="note">No drawings match that. Try another category or clear the search.</p>}
      <div className="masonry">{list.slice(0, shown).map((a) => <Card key={a.id} a={a} />)}</div>
      {list.length > shown && <p className="center"><button className="btn alt" onClick={() => setShown(shown + PAGE)}>Show more drawings</button></p>}
      <Lightbox items={list} />
    </main>
  );
}
