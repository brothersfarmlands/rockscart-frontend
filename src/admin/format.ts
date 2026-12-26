export type StockUnit = "g" | "ml" | "piece";
export const money = (n: unknown) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(n || 0) / 100);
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
export const dateTime = (s: string | null | undefined) =>
  s
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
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
  payments?: { method: string; status: string }[];
}) =>
  (o.payments ?? []).some((p) => p.method !== "cod" && p.status === "pending");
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
