import { useEffect, useState, useSyncExternalStore } from "react";
import { Outlet, useLocation } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  ChevronRight,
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
} from "./api";
import { adminAddress, websiteHome } from "../adminHost";
import { sections } from "./Overview";
import { A, Button, ErrorNote, Field } from "./ui";
export function Portal() {
  const session = useSyncExternalStore(subscribe, getSession, () => null);
  const qc = useQueryClient();
  const path = useLocation({ select: (s) => s.pathname });
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    setMenu(false);
  }, [path]);
  if (!session) return <Login />;
  const home = homeFor(session.profile.roles);
  if (!home) return <Login />;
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
  const rider = !session.profile.roles.includes("super_admin");
  if ((path === "/admin" || path === "/admin/login") && rider)
    return (
      <div className="access-page">
        <Truck size={32} />
        <h1>Rider portal</h1>
        <A to={home} className="btn btn-primary">
          My deliveries
          <ChevronRight size={17} />
        </A>
      </div>
    );
  return (
    <div className={`portal ${rider ? "rider-portal" : ""}`}>
      <header className="portal-header">
        <A to={home} className="portal-brand">
          <Logo variant="icon" />
          <strong>RocksCart</strong>
          <small>{rider ? "Rider" : "Super Admin"}</small>
        </A>
        <div className="header-actions">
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
          {!rider && (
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
      {!rider && (
        <aside className={`sidebar ${menu ? "sidebar-open" : ""}`}>
          <span className="sidebar-label">YOUR STORE</span>
          <nav aria-label="Admin navigation">
            {sections.map((s) => (
              <A
                to={s.path}
                key={s.path}
                className={
                  path === s.path ||
                  (s.path !== "/admin" && path.startsWith(`${s.path}/`))
                    ? "active"
                    : ""
                }
              >
                <s.icon size={18} />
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
        <Outlet />
      </main>
      {!rider && (
        <nav className="bottom-nav" aria-label="Quick navigation">
          {[
            sections[0],
            sections[1],
            sections[2],
            sections[3],
            { path: "/admin/more", name: "More", icon: Menu },
          ].map(
            (s) =>
              s && (
                <A
                  key={s.path}
                  to={s.path}
                  className={path === s.path ? "active" : ""}
                >
                  <s.icon size={20} />
                  <span>{s.name === "Overview" ? "Home" : s.name}</span>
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
  const [role, setRole] = useState("admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  return (
    <main className="login-page">
      <a href={websiteHome} className="login-brand">
        <Logo className="login-logo" />
      </a>
      <div className="login-form">
        <div className="login-heading">
          <ShieldCheck size={28} />
          <h1>Staff sign in</h1>
          <p>Welcome to your RocksCart store.</p>
        </div>
        <div className="role-tabs" role="tablist" aria-label="Portal role">
          <Button
            tone="quiet"
            role="tab"
            aria-selected={role === "admin"}
            onClick={() => setRole("admin")}
          >
            Super Admin
          </Button>
          <Button
            tone="quiet"
            role="tab"
            aria-selected={role === "rider"}
            onClick={() => setRole("rider")}
          >
            Rider
          </Button>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setBusy(true);
            setError(null);
            try {
              qc.clear();
              const s = await login(email.trim(), password);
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
          <Button type="submit" disabled={busy} className="w-full">
            {busy
              ? "Signing in…"
              : `Sign in as ${role === "admin" ? "Super Admin" : "Rider"}`}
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
