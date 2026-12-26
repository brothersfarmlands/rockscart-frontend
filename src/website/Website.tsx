import { Leaf, Smartphone } from "lucide-react";
import { Logo } from "../Logo";
import { contact } from "./content";
import produce from "../assets/categories/veg.webp";
const play = import.meta.env.VITE_GOOGLE_PLAY_URL || "";
const apple = import.meta.env.VITE_APP_STORE_URL || "";
function Stores() {
  return (
    <div className="store-links">
      {[
        { url: play, name: "Google Play", label: "Get it on" },
        { url: apple, name: "App Store", label: "Download on the" },
      ].map((s) =>
        s.url ? (
          <a
            key={s.name}
            href={s.url}
            rel="noopener noreferrer"
            target="_blank"
            aria-label={`Download RocksCart from ${s.name}`}
          >
            <Smartphone size={25} />
            <span>
              <small>{s.label}</small>
              <strong>{s.name}</strong>
            </span>
          </a>
        ) : (
          <span
            key={s.name}
            className="store-pending"
            aria-label={`${s.name} coming soon`}
          >
            <Smartphone size={25} />
            <span>
              <small>Coming soon on</small>
              <strong>{s.name}</strong>
            </span>
          </span>
        ),
      )}
    </div>
  );
}
/** rockscart.com: customers order only in the app, so this page is just its download links. */
export function Website() {
  return (
    <main className="website">
      <header className="web-header">
        <span className="web-brand">
          <Logo variant="icon" className="h-11 w-11" />
          <strong>RocksCart</strong>
        </span>
      </header>
      <section className="web-hero">
        <img
          src={produce}
          alt="Fresh vegetables for your everyday kitchen"
          className="hero-photo"
        />
        <div className="hero-scrim" />
        <div className="hero-copy">
          <span className="eyebrow">
            <Leaf size={16} />
            Your everyday fresh market
          </span>
          <h1>RocksCart</h1>
          <p className="tagline">Freshness at your doorstep</p>
          <p>Download the app to order fresh vegetables, fruits and staples.</p>
          <Stores />
        </div>
      </section>
      <footer className="web-footer">
        <strong>RocksCart</strong>
        <p>© 2026 RocksCart</p>
        <nav aria-label="Footer">
          <a href={`mailto:${contact.email}`}>Contact</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </nav>
      </footer>
    </main>
  );
}
