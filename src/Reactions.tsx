import { useCallback, useEffect, useState } from "react";
import { REACTIONS } from "./config";
import { supabase } from "./lib/supabase";
import { visitorId } from "./lib/visitor";

export default function Reactions({ artworkId }: { artworkId: string }) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [mine, setMine] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const load = useCallback(async () => {
    if (!supabase) return;
    const [c, m] = await Promise.all([
      supabase.rpc("reaction_counts", { p_artwork: artworkId }),
      supabase.rpc("my_reaction", { p_artwork: artworkId, p_visitor: visitorId() }),
    ]);
    if (c.error || m.error) throw new Error("load failed");
    setCounts(Object.fromEntries((c.data as { reaction: string; total: number }[]).map((x) => [x.reaction, Number(x.total)])));
    setMine((m.data as string | null) ?? null);
  }, [artworkId]);
  useEffect(() => { setCounts({}); setMine(null); setErr(""); load().catch(() => setErr("Reactions couldn’t be loaded right now.")); }, [load]);
  const tap = async (key: string) => {
    if (!supabase || busy) return;
    setBusy(true); setErr(""); setOk("");
    const ids = { p_artwork: artworkId, p_visitor: visitorId() };
    const { error } = mine === key ? await supabase.rpc("unreact", ids) : await supabase.rpc("react", { ...ids, p_reaction: key });
    if (error) setErr("Your reaction wasn’t saved. Please try again in a moment.");
    else { setOk(mine === key ? "Reaction removed." : "Reaction saved."); await load().catch(() => setErr("Saved, but the totals couldn’t refresh.")); }
    setBusy(false);
  };
  return (
    <div className="react">
      <div className="react-row" role="group" aria-label="Reactions">
        {REACTIONS.map((r) => (
          <button key={r.key} className="chip" aria-pressed={mine === r.key} disabled={!supabase || busy} title={r.label} onClick={() => tap(r.key)}>
            <span aria-hidden="true">{r.emoji}</span><span className="sr">{r.label}</span>{counts[r.key] ? <span> {counts[r.key]}</span> : null}
          </button>
        ))}
      </div>
      {!supabase && <p className="note">Reactions switch on once the gallery is connected to its database.</p>}
      {err && <p className="note" role="alert">{err}</p>}
      <p className="sr" role="status">{ok}</p>
    </div>
  );
}
