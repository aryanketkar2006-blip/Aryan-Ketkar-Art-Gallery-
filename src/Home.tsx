import { Link } from "react-router-dom";
import PixelScene from "./PixelScene";
import { Card } from "./Gallery";
import { Lightbox } from "./Lightbox";
import { useArtworks } from "./data";
import { useSettings } from "./lib/settings";
import { validWa, waLink } from "./lib/whatsapp";

function Contact() {
  const site = useSettings();
  const ok = validWa(site.whatsappNumber);
  const href = waLink(site.whatsappNumber, site.whatsappMessage);
  return (
    <section className="sec alt" id="contact">
      <div className="wrap narrow">
        <h2>Want a drawing made for you?</h2>
        <p>I’m open to commission work. Message me on WhatsApp and we’ll talk about what you have in mind. Tapping the button opens WhatsApp with a message ready to send.</p>
        {ok ? <a className="btn" href={href} target="_blank" rel="noopener noreferrer">Message me on WhatsApp</a>
          : <><span className="btn" aria-disabled="true">WhatsApp link not set yet</span><p className="note">Add your number in src/config.ts (whatsappNumber) to switch this on.</p></>}
      </div>
    </section>
  );
}

export default function Home() {
  const site = useSettings();
  const { items, error } = useArtworks();
  const all = items ?? [];
  const flagged = all.filter((a) => a.featured);
  const featured = (flagged.length ? flagged : all).slice(0, site.featuredCount);
  return (
    <main id="main" tabIndex={-1}>
      <section className="hero">
        <PixelScene />
        <div className="wrap hero-copy">
          <h1>{site.brand}</h1>
          <p>{site.tagline}</p>
          <div className="btns"><a className="btn" href="#featured">Explore the drawings</a><a className="btn alt" href="#about">About the artist</a></div>
        </div>
      </section>

      <section className="sec wrap" id="about">
        <div className="about">
          <div className="photo">{site.profileImage ? <img src={site.profileImage} alt="Aryan" /> : <p className="note">Your photo goes here. You’ll change it from the admin panel.</p>}</div>
          <div>
            <h2>About the artist</h2>
            <p>{site.about || "[Placeholder] Tell visitors who you are, how you started drawing and what you like to draw. This text will be editable in the admin panel."}</p>
          </div>
        </div>
      </section>

      <section className="sec alt" id="featured">
        <div className="wrap">
          <h2>Selected drawings</h2>
          {error && <p className="note">The drawings couldn’t be loaded. Refresh the page to try again.</p>}
          {!error && !items && <p className="note">Loading drawings…</p>}
          {items && featured.length === 0 && <p className="note">Nothing has been published yet.</p>}
          <div className="masonry">{featured.map((a) => <Card key={a.id} a={a} />)}</div>
          <p className="center"><Link className="btn" to="/gallery">See the full gallery</Link></p>
        </div>
      </section>

      {site.process.length > 0 && (
        <section className="sec wrap" id="process">
          <h2>How I draw</h2>
          <ol className="steps">{site.process.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        </section>
      )}
      <Contact />
      <Lightbox items={featured} />
    </main>
  );
}
