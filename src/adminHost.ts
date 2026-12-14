/**
 * On admin.rockscart.com the staff portal lives at the root of the site:
 * admin.rockscart.com/orders instead of /admin/orders. Inside the app every
 * route keeps its /admin path; only the address shown in the browser changes.
 */
export const onAdminHost =
  typeof window !== "undefined" &&
  window.location.hostname.startsWith("admin.");

const ADMIN = /^\/admin(?=\/|$)/;

/** The address to show for an /admin path ("/admin/login" and "/admin" both become "/"). */
export function adminAddress(path: string): string {
  if (!onAdminHost) return path;
  const clean = path.replace(ADMIN, "") || "/";
  return clean === "/login" ? "/" : clean;
}

/** The app's own /admin path for an address typed on admin.rockscart.com. */
export function adminRoute(path: string): string {
  if (!onAdminHost || ADMIN.test(path)) return path;
  return path === "/" ? "/admin" : `/admin${path}`;
}

/** Where "back to the website" links go: the shop, when on the admin site. */
export const websiteHome = onAdminHost ? "https://www.rockscart.com" : "/";

// Old /admin/... links on the admin site: show the clean address instead.
if (onAdminHost && ADMIN.test(window.location.pathname)) {
  const { pathname, search, hash } = window.location;
  window.history.replaceState(
    window.history.state,
    "",
    adminAddress(pathname) + search + hash,
  );
}
