import { Suspense, lazy, useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import Home from "./Home";
import Gallery from "./Gallery";
import { SettingsProvider, useSettings } from "./lib/settings";
import { isSample } from "./data";
import { backendReady } from "./lib/supabase";

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView(), 0);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

const Admin = lazy(() => import("./Admin"));
function Nav() {
  const site = useSettings();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname, loc.hash]);
  const links: [string, string][] = [["/#about", "About"], ["/gallery", "Gallery"], ...(site.process.length ? [["/#process", "Process"] as [string, string]] : []), ["/#contact", "Commissions"]];
  return (
    <header className="nav">
      <div className="wrap bar">
        <Link className="logo" to="/">{site.brand}</Link>
        <button className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        <nav aria-label="Main"><ul id="menu" className={open ? "links open" : "links"}>
          {links.map(([to, label]) => <li key={to}><Link to={to} aria-current={loc.pathname === to ? "page" : undefined}>{label}</Link></li>)}
        </ul></nav>
      </div>
    </header>
  );
}

export default function App() {
  useEffect(() => { // keeps the hero exactly screen-high, whatever height the preview banner has
    const set = () => document.documentElement.style.setProperty("--banner", (document.querySelector<HTMLElement>(".sample")?.offsetHeight ?? 0) + "px");
    set(); window.addEventListener("resize", set); return () => window.removeEventListener("resize", set);
  }, []);
  return (
    <SettingsProvider>
      <a className="skip" href="#main">Skip to content</a>
      {isSample && <div className="sample">Preview with sample content. Your real drawings appear once the backend is connected.</div>}
      <Nav />
      <ScrollManager />
      <Routes><Route path="/" element={<Home />} /><Route path="/gallery" element={<Gallery />} /><Route path="/admin" element={<Suspense fallback={null}><Admin /></Suspense>} /><Route path="*" element={<main id="main" className="sec wrap"><h1 className="h2">Page not found</h1><p><Link to="/">Back to the home page</Link></p></main>} /></Routes>
      <footer className="foot"><div className="wrap">© {new Date().getFullYear()} Aryan. All drawings on this site are original work by Aryan. Please don’t reuse them without permission.{backendReady && " Reactions use a random anonymous ID stored in your browser. No email, no tracking."}</div></footer>
    </SettingsProvider>
  );
}
