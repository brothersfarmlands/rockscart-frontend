import {
  ArrowDown,
  Check,
  Eye,
  Facebook,
  HandHeart,
  Instagram,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingBasket,
  Smartphone,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "../Logo";
import { categories } from "./data";
import { about, contact, team, vision } from "./content";
import homeScreen from "../assets/website/home-screen.webp";
import categoryScreen from "../assets/website/categories-screen.webp";
import productScreen from "../assets/website/product-screen.webp";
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
export function Website() {
  return (
    <main className="website" id="top">
      <header className="web-header">
        <a href="#top" className="web-brand">
          <Logo variant="icon" className="h-11 w-11" />
          <strong>RocksCart</strong>
        </a>
        <nav aria-label="Website navigation">
          <a href="#about">About us</a>
          <a href="#vision">Vision</a>
          <a href="#team">Team</a>
          <a href="#contact">Contact</a>
          <a href="#download">
            Get the app
            <ArrowDown size={16} />
          </a>
        </nav>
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
          <p>
            Seasonal vegetables, sweet fruits and everyday staples.
            <br />A fresh basket, made for your kitchen.
          </p>
          <Stores />
          <a href="#about" className="hero-next">
            About RocksCart
            <ArrowDown size={18} />
          </a>
        </div>
      </section>
      <section id="about" className="web-section web-about">
        <div>
          <span className="eyebrow">About us</span>
          <h2>{about.title}</h2>
        </div>
        <div>
          {about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <dl className="web-facts">
            {about.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.value}</dt>
                <dd>{f.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section id="fresh" className="web-section">
        <div className="web-section-head">
          <div>
            <span className="eyebrow">From the market to your kitchen</span>
            <h2>Four fresh aisles.</h2>
          </div>
          <p>
            Your daily essentials and seasonal favourites, all in one place.
          </p>
        </div>
        <div className="aisles">
          {categories.map((c) => (
            <article key={c.slug}>
              <img src={c.image} alt={c.name} loading="lazy" />
              <h3>{c.slug === "pulses" ? "Pulses & Oils" : c.name}</h3>
              <p>{c.tagline}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="web-benefits">
        <div>
          <Leaf />
          <h3>Fresh everyday</h3>
          <p>Produce and staples for everyday Indian kitchens.</p>
        </div>
        <div>
          <ShoppingBasket />
          <h3>Your kind of basket</h3>
          <p>Practical pack sizes, clear prices and familiar favourites.</p>
        </div>
        <div>
          <Check />
          <h3>Simple from the start</h3>
          <p>Search in English or Hindi and keep your regular picks close.</p>
        </div>
      </section>
      <section id="vision" className="web-vision">
        <span className="eyebrow">
          <Eye size={16} />
          Our vision
        </span>
        <h2>{vision.statement}</h2>
        <div className="web-vision-points">
          {vision.points.map((v, i) => {
            const Icon: LucideIcon = [Sprout, HandHeart, Check][i % 3] ?? Check;
            return (
              <div key={v.title}>
                <Icon />
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            );
          })}
        </div>
      </section>
      <section id="app" className="web-section">
        <div className="web-section-head">
          <div>
            <span className="eyebrow">A little look inside</span>
            <h2>Meet the RocksCart app.</h2>
          </div>
          <p>From your first fresh pick to your next favourite.</p>
        </div>
        <div className="app-screens">
          {[
            { src: homeScreen, title: "Your fresh start" },
            { src: categoryScreen, title: "Find your favourites" },
            { src: productScreen, title: "Choose your pack" },
          ].map((s) => (
            <figure key={s.title}>
              <img src={s.src} alt={s.title} loading="lazy" />
              <figcaption>{s.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section id="team" className="web-section">
        <div className="web-section-head">
          <div>
            <span className="eyebrow">The people behind RocksCart</span>
            <h2>Our team.</h2>
          </div>
          <p>
            Farmers' friends, delivery heroes and builders, working for your
            kitchen.
          </p>
        </div>
        <div className="web-team">
          {team.map((m) => (
            <article key={m.role}>
              {m.photo ? (
                <img src={m.photo} alt={m.name} loading="lazy" />
              ) : (
                <span className="web-team-initials" aria-hidden>
                  {m.name
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
              )}
              <h3>{m.name}</h3>
              <p>{m.role}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="download" className="web-download">
        <Logo className="download-logo" />
        <h2>Your next fresh basket.</h2>
        <p>Take RocksCart with you on Android and iPhone.</p>
        <Stores />
      </section>
      <section id="contact" className="web-section web-contact">
        <div className="web-section-head">
          <div>
            <span className="eyebrow">Connect with us</span>
            <h2>We'd love to hear from you.</h2>
          </div>
          <p>
            Questions, feedback or want to partner with us? Reach out any time.
          </p>
        </div>
        <div className="web-contact-grid">
          {contact.email && (
            <a href={`mailto:${contact.email}`}>
              <Mail />
              <span>
                <small>Email</small>
                {contact.email}
              </span>
            </a>
          )}
          {contact.phone && (
            <a href={`tel:${contact.phone.replaceAll(" ", "")}`}>
              <Phone />
              <span>
                <small>Call us</small>
                {contact.phone}
              </span>
            </a>
          )}
          {contact.whatsapp && (
            <a
              href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle />
              <span>
                <small>WhatsApp</small>
                {contact.whatsapp}
              </span>
            </a>
          )}
          {contact.address && (
            <div>
              <MapPin />
              <span>
                <small>Visit us</small>
                {contact.address}
              </span>
            </div>
          )}
          {contact.instagram && (
            <a
              href={contact.instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram />
              <span>
                <small>Instagram</small>
                Follow us
              </span>
            </a>
          )}
          {contact.facebook && (
            <a
              href={contact.facebook}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Facebook />
              <span>
                <small>Facebook</small>
                Like our page
              </span>
            </a>
          )}
        </div>
      </section>
      <footer className="web-footer">
        <strong>RocksCart</strong>
        <p>© 2026 RocksCart · Freshness at your doorstep</p>
        <nav aria-label="Footer">
          <a href="#about">About</a>
          <a href="#team">Team</a>
          <a href="#contact">Contact</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </nav>
      </footer>
    </main>
  );
}
