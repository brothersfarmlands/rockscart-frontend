export type StockUnit = "g" | "ml" | "piece";
export const money = (n: unknown) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    // ₹200, but ₹200.50
    minimumFractionDigits: Number(n || 0) % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Number(n || 0) / 100);
export const count = (n: unknown) => Number(n || 0).toLocaleString("en-IN");
export const toPaise = (n: unknown) => Math.round(Number(n) * 100);
export const fromPaise = (n: unknown) => Number(n || 0) / 100;
export const toStock = (n: unknown, u: string) =>
  Math.round(Number(n) * (u === "piece" ? 1 : 1000));
export const fromStock = (n: unknown, u: string) =>
  Number(n || 0) / (u === "piece" ? 1 : 1000);
export const unitLabel = (u: string) =>
  u === "g" ? "kg" : u === "ml" ? "L" : "pcs";
export const stock = (n: unknown, u: string) =>
  `${fromStock(n, u).toLocaleString("en-IN")} ${unitLabel(u)}`;
/** Everyone sees Indian time, whatever the clock of their phone or computer says. */
const INDIA = "Asia/Kolkata";
export const dateTime = (s: string | null | undefined) =>
  s
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: INDIA,
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(s))
    : "—";
export const dateOnly = (s: string) =>
  s
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: INDIA,
      }).format(new Date(s))
    : "—";
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
export const statusLabel = (s: string) =>
  ({
    placed: "Placed",
    packed: "Packed",
    out_for_delivery: "Out for delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
  })[s] || s.replaceAll("_", " ");
/** Placed with UPI or card, and the money has not arrived yet. */
export const awaitingOnlinePayment = (o: {
  payments?: { method: string; status: string; forAddedItems?: boolean }[];
}) =>
  (o.payments ?? []).some(
    (p) => p.method !== "cod" && p.status === "pending" && !p.forAddedItems,
  );
export const addressLine = (a: Record<string, unknown>) =>
  ["house", "street", "landmark", "city", "state", "pincode"]
    .map((k) => a[k])
    .filter(Boolean)
    .join(", ");
export const splitList = (s: unknown) =>
  String(s || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
export function csvCell(v: unknown) {
  const s = String(v ?? "");
  const safe = /^[=+@\-\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function newPackPayload(p: {
  label: string;
  stockUsage: number;
  pricePaise: number;
  mrpPaise: number;
  sortOrder?: number;
}) {
  return {
    label: p.label,
    stockUsage: p.stockUsage,
    pricePaise: p.pricePaise,
    mrpPaise: p.mrpPaise,
    ...(p.sortOrder === undefined ? {} : { sortOrder: p.sortOrder }),
  };
}
/** "2026-12-26T18:30" in a date field means that time in India. */
export const toIndiaInput = (iso: string) =>
  new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 16);
export const fromIndiaInput = (v: string) =>
  new Date(`${v}:00+05:30`).toISOString();
/** Time left until `until` as m:ss, or null once it is over. */
export function countdown(until: string, now: number) {
  const seconds = Math.ceil((new Date(until).getTime() - now) / 1000);
  if (seconds <= 0) return null;
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
export interface Charge {
  name: string;
  amountPaise: number;
}
export const sumCharges = (list: Charge[]) =>
  list.reduce((sum, c) => sum + c.amountPaise, 0);
/** What a customer has paid for an order so far, less anything already refunded. */
export const paidPaise = (o: {
  payments?: { status: string; amountPaise: number }[];
}) =>
  (o.payments ?? [])
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amountPaise, 0);
