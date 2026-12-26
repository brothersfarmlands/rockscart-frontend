/**
 * Each staff website shows its portal at the root of the site:
 *   admin.rockscart.com/orders   is the route /admin/orders
 *   packer.rockscart.com/orders  is the route /admin/packer/orders
 *   rider.rockscart.com/orders   is the route /admin/rider/orders
 * Inside the app every route keeps its /admin path; only the address shown in
 * the browser changes.
 */
export type PortalKind = "admin" | "packer" | "rider";

export function portalOfHost(hostname: string): PortalKind | null {
  const first = hostname.split(".")[0];
  return first === "admin" || first === "packer" || first === "rider"
    ? first
    : null;
}
const hostname = typeof window === "undefined" ? "" : window.location.hostname;
// A test copy lives on an address of its own, so its build says which portal it is.
const { VITE_PORTAL, VITE_PORTAL_URL } = import.meta.env;
export const hostPortal =
  portalOfHost(hostname) ??
  (VITE_PORTAL ? portalOfHost(VITE_PORTAL) : null);
export const onRocksCart = /(^|\.)rockscart\.com$/.test(hostname);
/** The only kind of login this address takes; null on test addresses, where the person chooses. */
export const loginPortal: PortalKind | null =
  hostPortal ?? (onRocksCart ? "admin" : null);

const ADMIN = /^\/admin(?=\/|$)/;

/** The address to show for an /admin path ("/admin/login" and the portal's first screen become "/"). */
export function adminAddress(path: string, portal = hostPortal): string {
  if (!portal) return path;
  if (portal === "admin") {
    const clean = path.replace(ADMIN, "") || "/";
    return clean === "/login" ? "/" : clean;
  }
  const base = `/admin/${portal}`;
  if (/^\/admin(\/login)?\/?$/.test(path) || path === `${base}/orders`)
    return "/";
  if (path.startsWith(`${base}/`)) return path.slice(base.length);
  return path === "/admin/notifications" ? "/notifications" : path;
}

/** The app's own /admin path for an address typed on a staff website. */
export function adminRoute(path: string, portal = hostPortal): string {
  if (!portal || ADMIN.test(path)) return path;
  if (portal === "admin") return path === "/" ? "/admin" : `/admin${path}`;
  if (path === "/" || path === "/login") return `/admin/${portal}/orders`;
  return path === "/notifications"
    ? "/admin/notifications"
    : `/admin/${portal}${path}`;
}

/** Where a login that belongs to another portal should go. */
export const portalUrl = (portal: PortalKind) =>
  onRocksCart
    ? `https://${portal}.rockscart.com`
    : VITE_PORTAL_URL
      ? VITE_PORTAL_URL.replace("*", portal)
      : "/admin/login";

/** Where "back to the website" links go: the shop, when on a staff site. */
export const websiteHome = hostPortal ? "https://www.rockscart.com" : "/";

// Old /admin/... links on a staff site: show the clean address instead.
if (hostPortal && ADMIN.test(window.location.pathname)) {
  const { pathname, search, hash } = window.location;
  window.history.replaceState(
    window.history.state,
    "",
    adminAddress(pathname) + search + hash,
  );
}
