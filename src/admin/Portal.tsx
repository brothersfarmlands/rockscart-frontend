import { useEffect, useState, useSyncExternalStore } from "react";
import { Outlet, useLocation } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  LogOut,
  Menu,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Logo } from "../Logo";
import {
  getSession,
  subscribe,
  login,
  logout,
  homeFor,
  mayAccess,
  portalFor,
  ApiError,
} from "./api";
import {
  adminAddress,
  loginPortal,
  portalUrl,
  websiteHome,
  type PortalKind,
} from "../adminHost";
import { useInstall } from "../install";
import { AlertBar } from "./AlertBar";
import { placeOf, quick, sections } from "./menu";
import { A, Button, ErrorNote, Field } from "./ui";
const names: Record<PortalKind, string> = {
  admin: "Super Admin",
  packer: "Packer",
  rider: "Rider",
};
export function Portal() {
  const session = useSyncExternalStore(subscribe, getSession, () => null);
  const qc = useQueryClient();
  const path = useLocation({ select: (s) => s.pathname });
  const install = useInstall();
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    setMenu(false);
  }, [path]);
  if (!session) return <Login />;
  const portal = portalFor(session.profile.roles);
  const home = homeFor(session.profile.roles);
  if (!portal || !home || (loginPortal && portal !== loginPortal))
    return <Login />;
  if (
    !mayAccess(session.profile.roles, path) &&
    path !== "/admin" &&
    path !== "/admin/login"
  )
    return (
      <div className="access-page">
        <ShieldCheck size={32} />
        <h1>Access restricted</h1>
        <A to={home} className="btn btn-primary">
          Open my portal
        </A>
      </div>
    );
  const staff = portal !== "admin";
  const place = staff ? null : placeOf(path);
  if ((path === "/admin" || path === "/admin/login") && staff)
    return (
      <div className="access-page">
        <Truck size={32} />
        <h1>{names[portal]} portal</h1>
        <A to={home} className="btn btn-primary">
          {portal === "rider" ? "My deliveries" : "Orders"}
          <ChevronRight size={17} />
        </A>
      </div>
    );
  return (
    <div className={`portal ${staff ? "staff-portal" : ""}`}>
      <header className="portal-header">
        <A to={home} className="portal-brand">
          <Logo variant="icon" />
          <strong>RocksCart</strong>
          <small>{names[portal]}</small>
        </A>
        <div className="header-actions">
          {install && (
            <Button tone="quiet" aria-label="Install app" onClick={install}>
              <Download size={20} />
              <span className="install-label">Install app</span>
            </Button>
          )}
          <A
            to="/admin/notifications"
            className="icon-link"
            aria-label="Notifications"
          >
            <Bell size={21} />
          </A>
          <Button
            tone="quiet"
            aria-label="Sign out"
            onClick={async () => {
              try {
                await logout();
              } catch {}
              qc.clear();
            }}
          >
            <LogOut size={20} />
          </Button>
          {!staff && (
            <Button
              tone="quiet"
              className="mobile-menu"
              aria-label="Open menu"
              onClick={() => setMenu((v) => !v)}
            >
              <Menu size={21} />
            </Button>
          )}
        </div>
      </header>
      {!staff && (
        <aside className={`sidebar ${menu ? "sidebar-open" : ""}`}>
          <span className="sidebar-label">YOUR STORE</span>
          <nav aria-label="Admin navigation">
            {sections.map((s) => (
              <A
                to={s.path}
                key={s.path}
                className={place?.section === s ? "active" : ""}
              >
                <img src={s.image} alt="" />
                <span>{s.name}</span>
              </A>
            ))}
          </nav>
          <a href={websiteHome} className="visit-site">
            Visit website
            <ChevronRight size={16} />
          </a>
        </aside>
      )}
      <main className="portal-main">
        {!staff && <AlertBar />}
        {place?.onTab && (
          <nav className="section-tabs" aria-label={place.section.name}>
            {place.section.tabs!.map((t) => (
              <A
                to={t.path}
                key={t.path}
                className={t === place.tab ? "active" : ""}
              >
                {t.name}
              </A>
            ))}
          </nav>
        )}
        <Outlet />
      </main>
      {!staff && (
        <nav className="bottom-nav" aria-label="Quick navigation">
          {[...quick, { path: "/admin/more", name: "More", short: "", icon: Menu }].map(
            (s) => (
              <A
                key={s.path}
                to={s.path}
                className={
                  place?.section === s || path === s.path ? "active" : ""
                }
              >
                <s.icon size={20} />
                <span>{s.short || s.name}</span>
              </A>
            ),
          )}
        </nav>
      )}
    </div>
  );
}
function Login() {
  const qc = useQueryClient();
  const [role, setRole] = useState<PortalKind>(loginPortal ?? "admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  /** The website this login does belong to, when the server turned it away here. */
  const own =
    error instanceof ApiError && error.code === "wrong_portal"
      ? (error.details as { portal: PortalKind }).portal
      : null;
  return (
    <main className="login-page">
      <a href={websiteHome} className="login-brand">
        <Logo className="login-logo" />
      </a>
      <div className="login-form">
        <div className="login-heading">
          <ShieldCheck size={28} />
          <h1>{loginPortal ? `${names[role]} sign in` : "Staff sign in"}</h1>
          <p>Welcome to your RocksCart store.</p>
        </div>
        {!loginPortal && (
          <div className="role-tabs" role="tablist" aria-label="Portal role">
            {(Object.keys(names) as PortalKind[]).map((r) => (
              <Button
                tone="quiet"
                role="tab"
                key={r}
                aria-selected={role === r}
                onClick={() => setRole(r)}
              >
                {names[r]}
              </Button>
            ))}
          </div>
        )}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setBusy(true);
            setError(null);
            try {
              qc.clear();
              const s = await login(email.trim(), password, role);
              const home = homeFor(s.profile.roles);
              if (home) window.location.assign(adminAddress(home));
            } catch (e) {
              setError(e);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="Email">
            <input
              aria-label="Email"
              required
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Password">
            <div className="password-field">
              <input
                aria-label="Password"
                required
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button
                tone="quiet"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow((v) => !v)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </Button>
            </div>
          </Field>
          {Boolean(error) && <ErrorNote error={error} />}
          {own && loginPortal && (
            <a href={portalUrl(own)} className="btn btn-quiet w-full other-portal">
              Open the {names[own]} website
              <ChevronRight size={16} />
            </a>
          )}
          <Button type="submit" disabled={busy} className="w-full">
            {busy
              ? "Signing in…"
              : `Sign in as ${names[role]}`}
          </Button>
        </form>
        <a href={websiteHome} className="login-back">
          Back to RocksCart
          <ChevronRight size={15} />
        </a>
      </div>
    </main>
  );
}
