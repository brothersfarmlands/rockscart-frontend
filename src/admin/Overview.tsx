import { useState } from "react";
import {
  Bike,
  Boxes,
  ChartNoAxesCombined,
  ChevronRight,
  ClipboardList,
  FileText,
  Layers,
  MessageCircle,
  Package,
  Settings,
  Tag,
  Users,
} from "lucide-react";
import { api, getSession, qs } from "./api";
import { dateTime, money, csvCell } from "./format";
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
  { path: "/admin/inventory", name: "Stock", icon: Boxes },
  { path: "/admin/stock-alerts", name: "Stock alerts", icon: Boxes },
  { path: "/admin/categories", name: "Categories", icon: Layers },
  { path: "/admin/variety-groups", name: "More types groups", icon: Layers },
  { path: "/admin/coupons", name: "Coupons", icon: Tag },
  { path: "/admin/banners", name: "Banners", icon: FileText },
  { path: "/admin/pricing", name: "Delivery terms", icon: Bike },
  { path: "/admin/staff", name: "Staff & riders", icon: Bike },
  { path: "/admin/customers", name: "Customers", icon: Users },
  { path: "/admin/chatbot-rules", name: "Chat answers", icon: MessageCircle },
  { path: "/admin/pages", name: "Pages", icon: FileText },
  { path: "/admin/settings", name: "Settings", icon: Settings },
  { path: "/admin/reports", name: "Sales reports", icon: ChartNoAxesCombined },
  { path: "/admin/refunds", name: "Refunds", icon: Tag },
  { path: "/admin/history", name: "History of changes", icon: ClipboardList },
];
export function Dashboard() {
  return (
    <>
      <Head title="Overview" />
      <p className="greeting">
        Welcome back, {getSession()?.profile.name || "Super Admin"}.
      </p>
      <Data path="/admin/summary">
        {(s) => (
          <>
            <div className="metrics">
              {[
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
                  label: "Low-stock alerts",
                  value: s.openLowStockAlerts,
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
      <Data path="/admin/orders?limit=5">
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
  const rider = !getSession()?.profile.roles.includes("super_admin");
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
                        to={`${rider ? "/admin/rider/orders" : "/admin/orders"}/${n.orderId}`}
                        className="btn btn-quiet"
                      >
                        View order
                      </A>
                    )}
                    {n.event === "low_stock" && (
                      <A to="/admin/stock-alerts" className="btn btn-quiet">
                        View stock alerts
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
export function Pricing() {
  return (
    <>
      <Head title="Delivery terms" />
      <Data path="/admin/pricing">
        {(d) => (
          <PricingForm
            key={`${d.deliveryFeePaise}-${d.freeDeliveryMinPaise}-${d.addItemsWindowMinutes}`}
            data={d}
          />
        )}
      </Data>
    </>
  );
}
function PricingForm({ data }: { data: any }) {
  const [fee, setFee] = useState(data.deliveryFeePaise / 100);
  const [free, setFree] = useState(data.freeDeliveryMinPaise / 100);
  const [minutes, setMinutes] = useState(data.addItemsWindowMinutes);
  const { busy, run } = useAction();
  return (
    <form
      className="form-section narrow"
      onSubmit={async (e) => {
        e.preventDefault();
        await run(
          () =>
            api.post("/admin/pricing", {
              deliveryFeePaise: Math.round(fee * 100),
              freeDeliveryMinPaise: Math.round(free * 100),
              addItemsWindowMinutes: Number(minutes),
            }),
          "Delivery terms updated",
        );
      }}
    >
      <Field label="Delivery fee (₹)">
        <input
          aria-label="Delivery fee (₹)"
          required
          type="number"
          min="0"
          step="0.01"
          value={fee}
          onChange={(e) => setFee(Number(e.target.value))}
        />
      </Field>
      <Field label="Free delivery from (₹)">
        <input
          aria-label="Free delivery from (₹)"
          required
          type="number"
          min="0"
          step="0.01"
          value={free}
          onChange={(e) => setFree(Number(e.target.value))}
        />
      </Field>
      <Field label="Add-items window (minutes)">
        <input
          aria-label="Add-items window (minutes)"
          required
          type="number"
          min="1"
          max="240"
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
        />
      </Field>
      <Button type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save terms"}
      </Button>
    </form>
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
                      {money(r.amountPaise)} · {r.method}
                    </p>
                    <p className="muted">
                      {r.reason} · {dateTime(r.createdAt)}
                    </p>
                    <Badge tone={r.status === "pending" ? "sun" : "success"}>
                      {r.status}
                    </Badge>
                  </div>
                  {r.status === "pending" && (
                    <Confirm
                      label="Mark refund paid"
                      onConfirm={() =>
                        api.post(`/admin/refunds/${r.id}/settle`)
                      }
                    />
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
      <Head title="History of changes" />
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
          ].map((v) => (
            <option value={v} key={v}>
              {v || "All changes"}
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
              {d.from} – {d.to} · {d.timezone}
            </p>
            <div className="metrics">
              {[
                { label: "Orders", value: d.totals.orders },
                { label: "Sales", value: money(d.totals.salesPaise) },
                {
                  label: "Delivered sales",
                  value: money(d.totals.deliveredSalesPaise),
                },
                {
                  label: "Average order",
                  value: money(d.totals.averageOrderPaise),
                },
                { label: "Cancelled", value: d.totals.cancelledOrders },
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
                    <span>{x.date.slice(5)}</span>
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
                    <small>{x.orders} orders</small>
                  </div>
                ))}
              </div>
            </section>
            <section className="form-section">
              <h2>Top products</h2>
              {d.topProducts.map((p: any) => (
                <div className="sub-row" key={p.productId}>
                  <A to={`/admin/products/${p.productId}`}>{p.name}</A>
                  <span>{p.packs} packs</span>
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
                  <span>{c.packs} packs</span>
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
