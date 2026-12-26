import { useState } from "react";
import {
  Bike,
  Boxes,
  ChartNoAxesCombined,
  ChevronRight,
  ClipboardList,
  FileText,
  IndianRupee,
  Layers,
  MapPin,
  MessageCircle,
  Package,
  Settings,
  Tag,
  Users,
} from "lucide-react";
import { api, getSession, portalFor, qs } from "./api";
import { count, dateOnly, dateTime, money, csvCell } from "./format";
import {
  A,
  Badge,
  Button,
  Card,
  Confirm,
  Data,
  Empty,
  Field,
  Head,
  Pagination,
  Status,
  useAction,
} from "./ui";
export const sections = [
  { path: "/admin", name: "Overview", icon: ChartNoAxesCombined },
  { path: "/admin/orders", name: "Orders", icon: ClipboardList },
  { path: "/admin/products", name: "Products", icon: Package },
  { path: "/admin/inventory", name: "Inventory", icon: Boxes },
  { path: "/admin/stock-alerts", name: "Low inventory", icon: Boxes },
  { path: "/admin/categories", name: "Categories", icon: Layers },
  { path: "/admin/variety-groups", name: "Product varieties", icon: Layers },
  { path: "/admin/coupons", name: "Coupons", icon: Tag },
  { path: "/admin/banners", name: "Banners", icon: FileText },
  { path: "/admin/pricing", name: "Fees and charges", icon: IndianRupee },
  { path: "/admin/areas", name: "Delivery areas", icon: MapPin },
  { path: "/admin/staff", name: "Packers and riders", icon: Bike },
  { path: "/admin/customers", name: "Customers", icon: Users },
  { path: "/admin/chatbot-rules", name: "Chatbot replies", icon: MessageCircle },
  { path: "/admin/pages", name: "App pages", icon: FileText },
  { path: "/admin/settings", name: "Settings", icon: Settings },
  { path: "/admin/reports", name: "Sales reports", icon: ChartNoAxesCombined },
  { path: "/admin/refunds", name: "Refunds", icon: Tag },
  { path: "/admin/history", name: "Activity log", icon: ClipboardList },
];
/** "variety_group" as people read it: "Variety group". */
const sentence = (s: string) =>
  s && (s[0]!.toUpperCase() + s.slice(1)).replaceAll("_", " ");
export function Dashboard() {
  return (
    <>
      <Head title="Overview" />
      <p className="greeting">
        Welcome back, {getSession()?.profile.name || "Super Admin"}.
      </p>
      <Data path="/admin/summary" every={15_000}>
        {(s) => (
          <>
            <div className="metrics">
              {[
                {
                  label: "Customers live now",
                  value: count(s.customersLive),
                  to: "/admin/customers",
                },
                {
                  label: "Placed",
                  value: s.orders.placed,
                  to: "/admin/orders",
                },
                {
                  label: "Packed",
                  value: s.orders.packed,
                  to: "/admin/orders",
                },
                {
                  label: "Out for delivery",
                  value: s.orders.outForDelivery,
                  to: "/admin/orders",
                },
                {
                  label: "Delivered today",
                  value: s.orders.deliveredToday,
                  to: "/admin/orders",
                },
                {
                  label: "Sales today",
                  value: money(s.orders.salesTodayPaise),
                  to: "/admin/reports",
                },
                {
                  label: "Low inventory",
                  value: count(s.openLowStockAlerts),
                  to: "/admin/stock-alerts",
                },
              ].map((m) => (
                <A to={m.to} key={m.label} className="metric">
                  <span>{m.label}</span>
                  <strong>{m.value}</strong>
                  <ChevronRight size={17} />
                </A>
              ))}
            </div>
            {s.pendingRefunds > 0 && (
              <A to="/admin/refunds" className="alert-strip">
                {s.pendingRefunds} pending refunds
                <ChevronRight size={18} />
              </A>
            )}
          </>
        )}
      </Data>
      <h2 className="section-title">Recent orders</h2>
      <Data path="/admin/orders?limit=5" every={15_000}>
        {(items: any[]) => (
          <div className="resource-list">
            {items.map((o) => (
              <Card key={o.id}>
                <div className="row-between">
                  <A to={`/admin/orders/${o.id}`} className="item-title">
                    #{o.number}
                  </A>
                  <Status value={o.status} />
                  <strong>{money(o.bill.totalPaise)}</strong>
                </div>
                <p className="muted">
                  {o.address.recipientName} · {dateTime(o.placedAt)}
                </p>
              </Card>
            ))}
            {!items.length && <Empty>No orders yet.</Empty>}
          </div>
        )}
      </Data>
    </>
  );
}
export function More() {
  return (
    <>
      <Head title="More" />
      <div className="more-menu">
        {sections
          .filter(
            (s) =>
              ![
                "/admin",
                "/admin/orders",
                "/admin/products",
                "/admin/inventory",
              ].includes(s.path),
          )
          .map((s) => (
            <A to={s.path} key={s.path}>
              <s.icon size={20} />
              <span>{s.name}</span>
              <ChevronRight size={18} />
            </A>
          ))}
      </div>
    </>
  );
}
export function Notifications() {
  const [offset, setOffset] = useState(0);
  const { busy, run } = useAction();
  const portal = portalFor(getSession()?.profile.roles ?? []);
  const orders =
    portal === "admin" ? "/admin/orders" : `/admin/${portal}/orders`;
  return (
    <>
      <Head title="Notifications">
        <Button
          tone="quiet"
          disabled={busy}
          onClick={() =>
            run(() => api.post("/me/notifications/read", {}), "Marked all read")
          }
        >
          Mark all read
        </Button>
      </Head>
      <Data path={`/me/notifications${qs({ limit: 50, offset })}`}>
        {(d) => (
          <>
            <p className="muted">{d.unread} unread</p>
            <div className="resource-list">
              {d.items.map((n: any) => (
                <Card key={n.id}>
                  <div className="row-between">
                    <h2>{n.title}</h2>
                    {!n.read && <Badge tone="sun">New</Badge>}
                  </div>
                  <p>{n.body}</p>
                  <p className="muted">{dateTime(n.createdAt)}</p>
                  <div className="actions">
                    {n.orderId && (
                      <A
                        to={`${orders}/${n.orderId}`}
                        className="btn btn-quiet"
                      >
                        View order
                      </A>
                    )}
                    {n.event === "low_stock" && (
                      <A to="/admin/stock-alerts" className="btn btn-quiet">
                        View low inventory
                      </A>
                    )}
                    {!n.read && (
                      <Button
                        tone="quiet"
                        disabled={busy}
                        onClick={() =>
                          run(
                            () =>
                              api.post("/me/notifications/read", {
                                ids: [n.id],
                              }),
                            "Marked read",
                          )
                        }
                      >
                        Mark read
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
              {!d.items.length && <Empty>No notifications yet.</Empty>}
            </div>
            <Pagination
              offset={offset}
              setOffset={setOffset}
              count={d.items.length}
            />
          </>
        )}
      </Data>
    </>
  );
}
export function SettingsScreen() {
  return (
    <>
      <Head title="Settings" />
      <Data path="/admin/settings">{(d) => <SettingsForm data={d} />}</Data>
    </>
  );
}
function AlertNumberForm({ value }: { value: string | null }) {
  const [phone, setPhone] = useState(value || "");
  const { busy, run } = useAction();
  return (
    <form
      className="form-section"
      onSubmit={async (e) => {
        e.preventDefault();
        await run(() =>
          api.put("/admin/settings/admin_alerts", {
            value: { whatsapp: phone.trim() || null },
          }),
        );
      }}
    >
      <h2>Order alerts on WhatsApp</h2>
      <Field
        label="Admin WhatsApp number"
        hint="Packers' alerts go here: an item is not available, or no rider is taking an order. Leave it empty to see alerts only on this website."
      >
        <input
          aria-label="Admin WhatsApp number"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </Field>
      <Button type="submit" disabled={busy}>
        Save number
      </Button>
    </form>
  );
}
function SettingsForm({ data }: { data: any }) {
  const [searches, setSearches] = useState<string>(
    (data.popular_searches?.value || []).join(", "),
  );
  const [hours, setHours] = useState(data.support?.value?.hours || "");
  const [phone, setPhone] = useState(data.support?.value?.phone || "");
  const [email, setEmail] = useState(data.support?.value?.email || "");
  const { busy, run } = useAction();
  return (
    <div className="narrow">
      <AlertNumberForm value={data.admin_alerts?.value?.whatsapp ?? null} />
      <form
        className="form-section"
        onSubmit={async (e) => {
          e.preventDefault();
          await run(() =>
            api.put("/admin/settings/popular_searches", {
              value: searches
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            }),
          );
        }}
      >
        <h2>Popular searches</h2>
        <Field label="Search terms (comma separated)">
          <textarea
            aria-label="Search terms (comma separated)"
            value={searches}
            onChange={(e) => setSearches(e.target.value)}
          />
        </Field>
        <Button type="submit" disabled={busy}>
          Save searches
        </Button>
      </form>
      <form
        className="form-section"
        onSubmit={async (e) => {
          e.preventDefault();
          await run(() =>
            api.put("/admin/settings/support", {
              value: {
                hours,
                phone: phone.trim() || null,
                email: email.trim() || null,
              },
            }),
          );
        }}
      >
        <h2>Customer support</h2>
        <Field label="Support hours">
          <input
            aria-label="Support hours"
            required
            value={hours}
            onChange={(e) => setHours(e.target.value)}
          />
        </Field>
        <Field label="Support phone">
          <input
            aria-label="Support phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </Field>
        <Field label="Support email">
          <input
            aria-label="Support email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Button type="submit" disabled={busy}>
          Save support
        </Button>
      </form>
    </div>
  );
}
export function Refunds() {
  const { busy, run } = useAction();
  return (
    <>
      <Head title="Refunds" />
      <Data path="/admin/refunds">
        {(items: any[]) => (
          <div className="resource-list">
            {items.map((r) => (
              <Card key={r.id}>
                <div className="row-between">
                  <div>
                    <A to={`/admin/orders/${r.orderId}`} className="item-title">
                      #{r.orderNumber}
                    </A>
                    <p>
                      {money(r.amountPaise)} · {String(r.method).toUpperCase()}
                    </p>
                    <p className="muted">
                      {r.reason} · {dateTime(r.createdAt)}
                    </p>
                    <Badge
                      tone={
                        r.status === "succeeded"
                          ? "success"
                          : r.status === "failed"
                            ? "danger"
                            : "sun"
                      }
                    >
                      {r.status === "succeeded"
                        ? "Sent"
                        : r.status === "failed"
                          ? "Not sent, please try again"
                          : "Not sent yet"}
                    </Badge>
                  </div>
                  {r.status !== "succeeded" && (
                    <div className="actions">
                      {r.canSend && (
                        <Button
                          disabled={busy}
                          onClick={() =>
                            run(
                              () => api.post(`/admin/refunds/${r.id}/send`),
                              "Refund sent",
                            )
                          }
                        >
                          Send through Razorpay
                        </Button>
                      )}
                      <Confirm
                        label="Mark as paid"
                        icon={false}
                        text="Use this only if you have already paid this refund yourself, for example in the Razorpay dashboard. No money is sent."
                        onConfirm={() =>
                          api.post(`/admin/refunds/${r.id}/settle`)
                        }
                      />
                    </div>
                  )}
                </div>
              </Card>
            ))}
            {!items.length && <Empty>No refunds.</Empty>}
          </div>
        )}
      </Data>
    </>
  );
}
export function History() {
  const [entityType, setEntity] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [offset, setOffset] = useState(0);
  return (
    <>
      <Head title="Activity log" />
      <div className="filter-row">
        <select
          aria-label="Changed item"
          value={entityType}
          onChange={(e) => {
            setEntity(e.target.value);
            setOffset(0);
          }}
        >
          {[
            "",
            "product",
            "variant",
            "category",
            "subcategory",
            "coupon",
            "banner",
            "order",
            "account",
            "page",
            "setting",
            "chat_rule",
            "variety_group",
            "refund",
            "delivery_sector",
            "delivery_society",
          ].map((v) => (
            <option value={v} key={v}>
              {sentence(v) || "All activity"}
            </option>
          ))}
        </select>
        <input
          aria-label="History from"
          type="date"
          value={from}
          onChange={(e) => {
            setFrom(e.target.value);
            setOffset(0);
          }}
        />
        <input
          aria-label="History to"
          type="date"
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
            setOffset(0);
          }}
        />
      </div>
      <Data
        path={`/admin/audit-log${qs({ entityType, from, to, offset, limit: 50 })}`}
      >
        {(d) => (
          <>
            <p className="muted">{d.total} changes</p>
            <div className="resource-list">
              {d.items.map((x: any) => (
                <Card key={x.id}>
                  <h2>
                    {x.action.replaceAll("_", " ").replaceAll(".", " · ")}
                  </h2>
                  <p className="muted">
                    {x.actor?.name || "System"} · {dateTime(x.createdAt)}
                  </p>
                  <details>
                    <summary>Details</summary>
                    <dl>
                      {Object.entries(x.changes || {}).map(([k, v]) => (
                        <div key={k}>
                          <dt>{k}</dt>
                          <dd>
                            {typeof v === "object"
                              ? JSON.stringify(v)
                              : String(v)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                </Card>
              ))}
              {!d.items.length && <Empty>No changes found.</Empty>}
            </div>
            <Pagination
              offset={offset}
              setOffset={setOffset}
              count={d.items.length}
            />
          </>
        )}
      </Data>
    </>
  );
}
export function Reports() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  return (
    <>
      <Head title="Sales reports" />
      <div className="filter-row">
        <Field label="From">
          <input
            aria-label="From"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </Field>
        <Field label="To">
          <input
            aria-label="To"
            type="date"
            min={from}
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </Field>
      </div>
      <Data path={`/admin/reports/sales${qs({ from, to })}`}>
        {(d) => (
          <>
            <p className="muted">
              {dateOnly(d.from)} – {dateOnly(d.to)} · Indian time
            </p>
            <div className="metrics">
              {[
                { label: "Orders", value: count(d.totals.orders) },
                { label: "Sales", value: money(d.totals.salesPaise) },
                {
                  label: "Delivered sales",
                  value: money(d.totals.deliveredSalesPaise),
                },
                {
                  label: "Average order",
                  value: money(d.totals.averageOrderPaise),
                },
                { label: "Cancelled", value: count(d.totals.cancelledOrders) },
                { label: "Discounts", value: money(d.totals.discountPaise) },
              ].map((m) => (
                <div className="metric" key={m.label}>
                  <span>{m.label}</span>
                  <strong>{m.value}</strong>
                </div>
              ))}
            </div>
            <section className="form-section">
              <div className="row-between">
                <h2>Daily sales</h2>
                <Button
                  tone="quiet"
                  onClick={() => {
                    const rows = [
                      ["Date", "Orders", "Cancelled", "Sales (INR)"],
                      ...d.days.map((x: any) => [
                        x.date,
                        x.orders,
                        x.cancelledOrders,
                        Number(x.salesPaise) / 100,
                      ]),
                    ];
                    const blob = new Blob(
                      [
                        rows
                          .map((r: unknown[]) => r.map(csvCell).join(","))
                          .join("\r\n"),
                      ],
                      { type: "text/csv;charset=utf-8" },
                    );
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `rockscart-sales-${d.from}-${d.to}.csv`;
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                  }}
                >
                  Export CSV
                </Button>
              </div>
              <div className="sales-days">
                {d.days.map((x: any) => (
                  <div key={x.date}>
                    <span>{dateOnly(x.date)}</span>
                    <meter
                      aria-label={`Sales ${x.date}`}
                      value={Number(x.salesPaise)}
                      min={0}
                      max={Math.max(
                        1,
                        ...d.days.map((v: any) => Number(v.salesPaise)),
                      )}
                    />
                    <strong>{money(x.salesPaise)}</strong>
                    <small>{count(x.orders)} orders</small>
                  </div>
                ))}
              </div>
            </section>
            <section className="form-section">
              <h2>Top products</h2>
              {d.topProducts.map((p: any) => (
                <div className="sub-row" key={p.productId}>
                  <A to={`/admin/products/${p.productId}`}>{p.name}</A>
                  <span>{count(p.packs)} packs</span>
                  <strong>{money(p.salesPaise)}</strong>
                </div>
              ))}
              {!d.topProducts.length && <Empty>No sales in this period.</Empty>}
            </section>
            <section className="form-section">
              <h2>Categories</h2>
              {d.categories.map((c: any) => (
                <div className="sub-row" key={c.slug}>
                  <strong>{c.name}</strong>
                  <span>{count(c.packs)} packs</span>
                  <strong>{money(c.salesPaise)}</strong>
                </div>
              ))}
            </section>
          </>
        )}
      </Data>
    </>
  );
}
