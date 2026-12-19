// Random anonymous ID so a browser can change its own reaction. It is NOT proof of a unique person.
let mem: string | null = null;
export function visitorId(): string {
  if (mem) return mem;
  try { mem = localStorage.getItem("gallery-visitor"); } catch { /* storage blocked */ }
  if (!mem) { mem = crypto.randomUUID(); try { localStorage.setItem("gallery-visitor", mem); } catch { /* ignore */ } }
  return mem;
}
