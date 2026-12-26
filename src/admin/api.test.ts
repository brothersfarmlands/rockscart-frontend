import { afterEach, expect, test, vi } from "vitest";
import { api, getSession, saveSession } from "./api";
import { awaitingOnlinePayment } from "./format";

const staff = {
  accessToken: "old",
  refreshToken: "r1",
  profile: { id: "1", name: "Owner", email: null, roles: ["super_admin"] },
};
const reply = (status: number, body: unknown = {}) =>
  new Response(JSON.stringify(body), { status });
/** Expired access token; the refresh call answers with `refresh`. */
const server = (refresh: () => Response) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      if (url.endsWith("/auth/refresh")) return refresh();
      const auth = new Headers(init.headers).get("Authorization");
      return auth === "Bearer new" ? reply(200, { ok: true }) : reply(401);
    }),
  );
afterEach(() => vi.unstubAllGlobals());

test("an expired token is renewed and the request repeated", async () => {
  saveSession(staff);
  server(() => reply(200, { accessToken: "new", refreshToken: "r2" }));
  expect(await api.get("/admin/summary")).toEqual({ ok: true });
  expect(getSession()?.refreshToken).toBe("r2");
});

test("a server restart does not sign staff out", async () => {
  saveSession(staff);
  server(() => reply(503));
  await expect(api.get("/admin/summary")).rejects.toMatchObject({
    code: "offline",
  });
  expect(getSession()).toEqual(staff);
});

test("a refused session signs staff out", async () => {
  saveSession(staff);
  server(() => reply(401));
  await expect(api.get("/admin/summary")).rejects.toMatchObject({
    status: 401,
  });
  expect(getSession()).toBeNull();
});

test("only a pending online payment holds an order back", () => {
  const order = (method: string, status: string) => ({
    payments: [{ method, status }],
  });
  expect(awaitingOnlinePayment(order("upi", "pending"))).toBe(true);
  expect(awaitingOnlinePayment(order("upi", "paid"))).toBe(false);
  expect(awaitingOnlinePayment(order("cod", "pending"))).toBe(false);
  expect(awaitingOnlinePayment({})).toBe(false);
});
