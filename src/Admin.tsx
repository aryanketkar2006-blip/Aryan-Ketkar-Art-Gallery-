import { useCallback, useEffect, useState, type FormEvent } from "react";
import { supabase } from "./lib/supabase";
import { resize } from "./lib/image";

type Cat = { id: string; name: string; sort_order: number };
type Row = { id: string; title: string; description: string | null; medium: string | null; year: number | null; category_id: string | null; image_path: string; thumb_path: string | null; width: number; height: number; alt_text: string | null; featured: boolean; published: boolean; sort_order: number };
const sb = supabase!;
const em = (x: unknown) => (x as { message?: string })?.message ?? "unknown error";
const pub = (bucket: string, p: string) => sb.storage.from(bucket).getPublicUrl(p).data.publicUrl;
const txt = (f: FormData, k: string) => String(f.get(k) ?? "").trim() || null;

async function uploadPair(file: File) {
  const id = crypto.randomUUID(), full = await resize(file, 1600, 0.85), thumb = await resize(file, 600, 0.8), done: string[] = [];
  try {
    for (const [p, b] of [[`${id}.jpg`, full.blob], [`${id}-t.jpg`, thumb.blob]] as [string, Blob][]) {
      const { error } = await sb.storage.from("artworks").upload(p, b, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (error) throw error; done.push(p);
    }
  } catch (e) { if (done.length) await sb.storage.from("artworks").remove(done); throw e; }
  return { image_path: done[0], thumb_path: done[1], width: full.width, height: full.height, done };
}

export default function Admin() {
  const [state, setState] = useState<"load" | "out" | "denied" | "in">("load");
  const check = useCallback(async () => {
    const { data } = await sb.auth.getSession();
    if (!data.session) return setState("out");
    const { data: ok } = await sb.rpc("is_admin");
    setState(ok ? "in" : "denied");
  }, []);
  useEffect(() => { if (supabase) check(); }, [check]);
  useEffect(() => { const m = document.createElement("meta"); m.name = "robots"; m.content = "noindex"; document.head.appendChild(m); return () => m.remove(); }, []);
  const out = async () => { await sb.auth.signOut(); setState("out"); };
  if (!supabase) return <main id="main" className="sec wrap"><h1 className="h2">Admin</h1><p>Connect Supabase first (docs/SUPABASE_SETUP.md).</p></main>;
  if (state === "load") return <main id="main" className="sec wrap"><p className="note">Loading…</p></main>;
  if (state === "out") return <Login onDone={check} />;
  if (state === "denied") return <main id="main" className="sec wrap"><h1 className="h2">Not allowed</h1><p>This account isn’t the gallery admin.</p><button className="btn alt" onClick={out}>Sign out</button></main>;
  return <Panel onOut={out} />;
}

function Login({ onDone }: { onDone: () => void }) {
  const [msg, setMsg] = useState("");
  const go = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    const { error } = await sb.auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
    if (error) setMsg("Email or password is incorrect."); else onDone();
  };
  return (
    <main id="main" className="sec wrap adm narrow"><h1 className="h2">Admin sign in</h1>
      <form onSubmit={go}>
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        <button className="btn">Sign in</button>{msg && <p className="note" role="alert">{msg}</p>}
      </form>
    </main>
  );
}

function Panel({ onOut }: { onOut: () => void }) {
  const [tab, setTab] = useState("list");
  const [cats, setCats] = useState<Cat[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    const [c, a] = await Promise.all([sb.from("categories").select("*").order("sort_order"), sb.from("artworks").select("*").order("sort_order").order("created_at", { ascending: false })]);
    if (c.error || a.error) setErr("Couldn’t load data: " + em(c.error || a.error)); else { setErr(""); setCats(c.data as Cat[]); setRows(a.data as Row[]); }
  }, []);
  useEffect(() => { load(); }, [load]);
  return (
    <main id="main" className="sec wrap adm">
      <h1 className="h2">Gallery admin</h1>
      <div className="tabs">
        {[["list", "Drawings"], ["add", "Add drawing"], ["cats", "Categories"], ["site", "Site text and photo"], ["backup", "Backup"]].map(([k, l]) => <button key={k} className="chip" aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}
        <button className="chip" onClick={onOut}>Sign out</button>
      </div>
      {err && <p className="note" role="alert">{err}</p>}
      {tab === "list" && (rows.length ? rows.map((r) => <Item key={r.id} r={r} cats={cats} onDone={load} />) : <p className="note">No drawings yet. Use “Add drawing”.</p>)}
      {tab === "add" && <AddForm cats={cats} onDone={load} />}
      {tab === "cats" && <Cats cats={cats} onDone={load} />}
      {tab === "site" && <SiteForm />}
      {tab === "backup" && <Backup />}
    </main>
  );
}

function Fields({ r, cats }: { r?: Row; cats: Cat[] }) {
  return (<>
    <div className="g2">
      <label>Title<input name="title" defaultValue={r?.title} maxLength={120} required /></label>
      <label>Category<select name="category" defaultValue={r?.category_id ?? ""}><option value="">None</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Medium (for example “Graphite on paper”)<input name="medium" defaultValue={r?.medium ?? ""} maxLength={80} /></label>
      <label>Year (optional)<input name="year" type="number" min={1900} max={2100} defaultValue={r?.year ?? ""} /></label>
    </div>
    <label>Description<textarea name="description" rows={3} maxLength={2000} defaultValue={r?.description ?? ""} /></label>
    <label>Image description for screen readers<input name="alt" maxLength={300} defaultValue={r?.alt_text ?? ""} /></label>
    <label className="chk"><input name="featured" type="checkbox" defaultChecked={r?.featured ?? false} /> Show on the homepage</label>
    <label className="chk"><input name="published" type="checkbox" defaultChecked={r?.published ?? true} /> Visible to visitors</label>
  </>);
}
const fields = (f: FormData) => ({ title: String(f.get("title")).trim(), description: txt(f, "description"), medium: txt(f, "medium"), year: Number(f.get("year")) || null, category_id: txt(f, "category"), alt_text: txt(f, "alt"), featured: f.get("featured") === "on", published: f.get("published") === "on" });

function AddForm({ cats, onDone }: { cats: Cat[]; onDone: () => void }) {
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget, f = new FormData(form), file = f.get("file") as File;
    if (!file?.size) return setMsg("Choose an image first.");
    setBusy(true); setMsg("Resizing and uploading…");
    let up: Awaited<ReturnType<typeof uploadPair>> | null = null;
    try {
      up = await uploadPair(file);
      const { error } = await sb.from("artworks").insert({ ...fields(f), image_path: up.image_path, thumb_path: up.thumb_path, width: up.width, height: up.height });
      if (error) throw error;
      setMsg("Saved. It’s now in your gallery."); form.reset(); onDone();
    } catch (x) { if (up) await sb.storage.from("artworks").remove(up.done); setMsg("Couldn’t save: " + em(x)); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="narrow">
      <label>Photo of the drawing<input name="file" type="file" accept="image/*" required /></label>
      <p className="note">Tip: photograph in even daylight, straight on, with no shadows. The photo is shrunk in your browser before upload.</p>
      <Fields cats={cats} /><button className="btn" disabled={busy}>{busy ? "Working…" : "Save drawing"}</button>{msg && <p className="note" role="status">{msg}</p>}
    </form>
  );
}

function Item({ r, cats, onDone }: { r: Row; cats: Cat[]; onDone: () => void }) {
  const [open, setOpen] = useState(false); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget), file = f.get("file") as File; setBusy(true); setMsg("Saving…");
    let up: Awaited<ReturnType<typeof uploadPair>> | null = null;
    try {
      const patch: Record<string, unknown> = { ...fields(f), sort_order: Number(f.get("order")) || 0 };
      if (file?.size) { up = await uploadPair(file); Object.assign(patch, { image_path: up.image_path, thumb_path: up.thumb_path, width: up.width, height: up.height }); }
      const { error } = await sb.from("artworks").update(patch).eq("id", r.id);
      if (error) throw error;
      if (up) await sb.storage.from("artworks").remove([r.image_path, ...(r.thumb_path ? [r.thumb_path] : [])]);
      setMsg("Saved."); onDone();
    } catch (x) { if (up) await sb.storage.from("artworks").remove(up.done); setMsg("Couldn’t save: " + em(x)); }
    setBusy(false);
  };
  const del = async () => {
    if (!window.confirm(`Delete “${r.title}” for good? This can’t be undone.`)) return;
    const { error } = await sb.from("artworks").delete().eq("id", r.id);
    if (error) return setMsg("Couldn’t delete: " + em(error));
    await sb.storage.from("artworks").remove([r.image_path, ...(r.thumb_path ? [r.thumb_path] : [])]); onDone();
  };
  const reset = async () => {
    if (!window.confirm("Remove every reaction on this drawing?")) return;
    const { error } = await sb.from("reactions").delete().eq("artwork_id", r.id); setMsg(error ? "Couldn’t reset: " + em(error) : "Reactions cleared.");
  };
  return (
    <div className="arow">
      <img src={pub("artworks", r.thumb_path ?? r.image_path)} alt="" />
      <div>
        <b>{r.title}</b> <span className="note">{r.published ? "" : "(hidden) "}{r.featured ? "(on homepage)" : ""}</span>
        <div className="acts"><button className="btn alt sm" onClick={() => setOpen(!open)}>{open ? "Close" : "Edit"}</button><button className="btn danger sm" onClick={del}>Delete</button></div>
        {open && (
          <form onSubmit={save} style={{ marginTop: "1rem" }}>
            <Fields r={r} cats={cats} />
            <label>Order (lower numbers come first)<input name="order" type="number" defaultValue={r.sort_order} /></label>
            <label>Replace the image (optional)<input name="file" type="file" accept="image/*" /></label>
            <div className="acts"><button className="btn sm" disabled={busy}>Save changes</button><button type="button" className="btn alt sm" onClick={reset}>Clear reactions</button></div>
          </form>
        )}
        {msg && <p className="note" role="status">{msg}</p>}
      </div>
    </div>
  );
}

function Cats({ cats, onDone }: { cats: Cat[]; onDone: () => void }) {
  const [msg, setMsg] = useState("");
  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget, name = String(new FormData(form).get("name")).trim();
    const { error } = await sb.from("categories").insert({ name, sort_order: cats.length + 1 });
    setMsg(error ? "Couldn’t add: " + em(error) : "Added."); if (!error) { form.reset(); onDone(); }
  };
  const rename = async (c: Cat, name: string) => { if (name.trim() && name !== c.name) { const { error } = await sb.from("categories").update({ name: name.trim() }).eq("id", c.id); setMsg(error ? "Couldn’t rename: " + em(error) : "Renamed."); onDone(); } };
  const del = async (c: Cat) => {
    const { error } = await sb.from("categories").delete().eq("id", c.id);
    setMsg(error ? "Can’t delete “" + c.name + "” while drawings still use it. Move them to another category first." : "Deleted."); if (!error) onDone();
  };
  return (
    <div className="narrow">
      {cats.map((c) => <div key={c.id} className="acts"><input aria-label="Category name" defaultValue={c.name} onBlur={(e) => rename(c, e.target.value)} /><button className="btn danger sm" onClick={() => del(c)}>Delete</button></div>)}
      <form onSubmit={add} style={{ marginTop: "1.5rem" }}><label>New category<input name="name" maxLength={40} required /></label><button className="btn sm">Add category</button></form>
      {msg && <p className="note" role="status">{msg}</p>}
    </div>
  );
}

function SiteForm() {
  const [d, setD] = useState<{ tagline: string; about: string; wa: string; msg: string; photo: string | null; steps: { title: string; text: string }[] } | null>(null);
  const [note, setNote] = useState("");
  useEffect(() => { sb.from("site_settings").select("*").eq("id", 1).maybeSingle().then(({ data: s }) => setD({ tagline: s?.tagline ?? "", about: s?.about ?? "", wa: s?.whatsapp_number ?? "", msg: s?.whatsapp_message ?? "", photo: s?.profile_image_path ?? null, steps: Array.isArray(s?.process) ? s.process : [] })); }, []);
  if (!d) return <p className="note">Loading…</p>;
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget), file = f.get("photo") as File, wa = String(f.get("wa")).replace(/\D/g, "");
    if (wa && !/^\d{8,15}$/.test(wa)) return setNote("WhatsApp number: digits only, with country code (for example 91 then your number).");
    setNote("Saving…"); let photo = d.photo, newPath: string | null = null;
    try {
      if (file?.size) { const p = await resize(file, 900, 0.85); newPath = `profile-${crypto.randomUUID()}.jpg`; const { error } = await sb.storage.from("site").upload(newPath, p.blob, { contentType: "image/jpeg" }); if (error) throw error; photo = newPath; }
      const steps = d.steps.filter((s) => s.title.trim() && s.text.trim());
      const { error } = await sb.from("site_settings").upsert({ id: 1, tagline: txt(f, "tagline"), about: txt(f, "about"), whatsapp_number: wa || null, whatsapp_message: txt(f, "msg"), profile_image_path: photo, process: steps, updated_at: new Date().toISOString() });
      if (error) throw error;
      if (newPath && d.photo) await sb.storage.from("site").remove([d.photo]);
      setD({ ...d, photo, steps }); setNote("Saved. Refresh the public page to see it.");
    } catch (x) { if (newPath) await sb.storage.from("site").remove([newPath]); setNote("Couldn’t save: " + em(x)); }
  };
  const setStep = (i: number, k: "title" | "text", v: string) => setD({ ...d, steps: d.steps.map((s, j) => (j === i ? { ...s, [k]: v } : s)) });
  return (
    <form onSubmit={save} className="narrow">
      {d.photo && <img src={pub("site", d.photo)} alt="Current profile" style={{ width: 120, borderRadius: 6, marginBottom: "1rem" }} />}
      <label>Change your profile photo<input name="photo" type="file" accept="image/*" /></label>
      <label>Line under your name on the homepage<input name="tagline" defaultValue={d.tagline} maxLength={140} /></label>
      <label>About you (write only what’s true)<textarea name="about" rows={6} defaultValue={d.about} /></label>
      <label>WhatsApp number with country code, digits only<input name="wa" inputMode="numeric" defaultValue={d.wa} /></label>
      <label>Message that appears ready-typed in WhatsApp<textarea name="msg" rows={2} defaultValue={d.msg} /></label>
      <h2 style={{ fontSize: "1.5rem" }}>How you draw (optional)</h2>
      <p className="note">The Process section appears on the site only when it has at least one step. Leave empty to hide it.</p>
      {d.steps.map((s, i) => <div key={i} className="acts" style={{ display: "grid" }}><input aria-label="Step title" placeholder="Step title" value={s.title} onChange={(e) => setStep(i, "title", e.target.value)} /><textarea aria-label="Step text" rows={2} value={s.text} onChange={(e) => setStep(i, "text", e.target.value)} /><button type="button" className="btn danger sm" onClick={() => setD({ ...d, steps: d.steps.filter((_, j) => j !== i) })}>Remove step</button></div>)}
      <div className="acts"><button type="button" className="btn alt sm" onClick={() => setD({ ...d, steps: [...d.steps, { title: "", text: "" }] })}>Add a step</button></div>
      <p><button className="btn">Save</button></p>{note && <p className="note" role="status">{note}</p>}
    </form>
  );
}

function Backup() {
  const [msg, setMsg] = useState("");
  const run = async () => {
    setMsg("Preparing…");
    const [c, a, s] = await Promise.all([sb.from("categories").select("*"), sb.from("artworks").select("*"), sb.from("site_settings").select("*")]);
    const err = c.error || a.error || s.error;
    if (err) return setMsg("Couldn’t export: " + em(err));
    const data = { exported_at: new Date().toISOString(), categories: c.data, site_settings: s.data,
      artworks: (a.data as Row[]).map((r) => ({ ...r, image_url: pub("artworks", r.image_path), thumb_url: r.thumb_path ? pub("artworks", r.thumb_path) : null })) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const el = document.createElement("a"); el.href = url; el.download = `gallery-backup-${new Date().toISOString().slice(0, 10)}.json`; el.click(); URL.revokeObjectURL(url);
    setMsg("Downloaded. Store it somewhere other than this computer too (a cloud drive, or email it to yourself).");
  };
  return (
    <div className="narrow">
      <p>Free Supabase projects have no automatic backups. This downloads a file with all your drawing details, categories and site text, plus the address of every image.</p>
      <p className="note">It doesn’t contain the image files themselves, so keep your original drawing photos safe on your own computer. Do this once a month.</p>
      <button className="btn" onClick={run}>Download data backup</button>{msg && <p className="note" role="status">{msg}</p>}
    </div>
  );
}
