import { onRocksCart, type PortalKind } from "../adminHost";
// The live sites always use the live server; VITE_API_URL is for test copies and local work.
const server = onRocksCart
  ? "https://api.rockscart.com"
  : import.meta.env.VITE_API_URL || "http://localhost:3000";
export const API = `${server.replace(/\/$/, "")}/v1`;
export interface Session {
  accessToken: string;
  refreshToken: string;
  profile: {
    id: string;
    name: string | null;
    email: string | null;
    roles: string[];
  };
}
const KEY = "rockscart-staff";
let session: Session | null = null;
try {
  const raw = sessionStorage.getItem(KEY);
  if (raw) session = JSON.parse(raw);
} catch {
  session = null;
}
const listeners = new Set<() => void>();
export const getSession = () => session;
export const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
export function saveSession(s: Session | null) {
  session = s;
  try {
    if (s) sessionStorage.setItem(KEY, JSON.stringify(s));
    else sessionStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((fn) => fn());
}
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details: unknown = null,
  ) {
    super(message);
  }
}
async function read(r: Response) {
  if (r.status === 204) return null;
  const body = await r.json().catch(() => null);
  if (!r.ok)
    throw new ApiError(
      r.status,
      body?.error?.code || "request_failed",
      body?.error?.message || `Request failed (${r.status}).`,
      body?.error?.details,
    );
  return body;
}
let renewing: Promise<boolean> | null = null;
async function refresh() {
  if (renewing) return renewing;
  const current = session;
  if (!current) return false;
  renewing = (async () => {
    try {
      const r = await fetch(`${API}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: current.refreshToken }),
      });
      const next = await read(r);
      if (session === current)
        saveSession({ ...next, profile: next.profile || current.profile });
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) saveSession(null);
      return false;
    } finally {
      renewing = null;
    }
  })();
  return renewing;
}
export async function request<T = any>(
  path: string,
  method = "GET",
  body?: unknown,
  key?: string,
  blob = false,
): Promise<T> {
  const current = session;
  const headers = new Headers();
  if (current) headers.set("Authorization", `Bearer ${current.accessToken}`);
  if (key) headers.set("Idempotency-Key", key);
  const multipart = body instanceof FormData;
  if (body !== undefined && !multipart)
    headers.set("Content-Type", "application/json");
  const init: RequestInit = { method, headers, cache: "no-store" };
  if (body !== undefined) init.body = multipart ? body : JSON.stringify(body);
  let r: Response;
  try {
    r = await fetch(`${API}${path}`, init);
  } catch {
    throw new ApiError(
      0,
      "offline",
      "Cannot reach the server. Check your connection and try again.",
    );
  }
  if (
    r.status === 401 &&
    current &&
    path != "/auth/staff/login" &&
    path != "/auth/refresh"
  ) {
    const renewed = await refresh();
    // Only a refused session signs staff out. When the server was just unreachable or restarting, they stay signed in.
    if (!renewed && session)
      throw new ApiError(
        0,
        "offline",
        "Cannot reach the server. Check your connection and try again.",
      );
    if (renewed) {
      const next = session;
      if (next) {
        headers.set("Authorization", `Bearer ${next.accessToken}`);
        try {
          r = await fetch(`${API}${path}`, init);
        } catch {
          throw new ApiError(
            0,
            "offline",
            "Cannot reach the server. Try again.",
          );
        }
      }
    }
    if (r.status === 401) saveSession(null);
  }
  if (blob && r.ok) return (await r.blob()) as T;
  return (await read(r)) as T;
}
export const api = {
  get: <T = any>(p: string) => request<T>(p),
  post: <T = any>(p: string, b?: unknown, k?: string) =>
    request<T>(p, "POST", b, k),
  patch: <T = any>(p: string, b: unknown) => request<T>(p, "PATCH", b),
  put: <T = any>(p: string, b: unknown) => request<T>(p, "PUT", b),
  delete: (p: string) => request(p, "DELETE"),
  blob: (p: string) => request<Blob>(p, "GET", undefined, undefined, true),
};
export function qs(values: Record<string, string | number | undefined>) {
  const q = new URLSearchParams();
  Object.entries(values).forEach(([k, v]) => {
    if (v !== undefined && v !== "") q.set(k, String(v));
  });
  return q.size ? `?${q}` : "";
}
export const newKey = () =>
  typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("");
/** Which portal a person works in; a Super Admin always gets the admin portal. */
export function portalFor(roles: string[]): PortalKind | null {
  return roles.includes("super_admin")
    ? "admin"
    : roles.includes("packer")
      ? "packer"
      : roles.includes("rider")
        ? "rider"
        : null;
}
export function homeFor(roles: string[]) {
  const portal = portalFor(roles);
  return portal === "admin" ? "/admin" : portal && `/admin/${portal}/orders`;
}
export function mayAccess(roles: string[], path: string) {
  const portal = portalFor(roles);
  if (portal === "admin") return !/^\/admin\/(rider|packer)(\/|$)/.test(path);
  return (
    portal !== null &&
    (path.startsWith(`/admin/${portal}/`) || path === "/admin/notifications")
  );
}
/** The server refuses a login that belongs to another portal. */
export async function login(
  email: string,
  password: string,
  portal: PortalKind,
) {
  const next = await api.post<Session>("/auth/staff/login", {
    email,
    password,
    portal,
  });
  saveSession(next);
  return next;
}
export async function logout() {
  try {
    await api.post("/auth/logout");
  } finally {
    saveSession(null);
  }
}
