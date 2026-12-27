import { useState } from "react";
import { useLocation, useParams } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { api, getSession, qs } from "./api";
import { addressLine, count, dateTime, money } from "./format";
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
  Modal,
  Pagination,
  Status,
  useAction,
} from "./ui";
type Kind = "packer" | "rider";
const people = {
  packer: { title: "Packers", path: "/admin/packers", done: "packed" },
  rider: { title: "Riders", path: "/admin/riders", done: "delivered" },
} as const;
/** The packers, or the riders, with how many orders each one finished. */
export function StaffList({ kind }: { kind: Kind }) {
  const [adding, setAdding] = useState(false);
  const { title, path, done } = people[kind];
  return (
    <>
      <Head title={title}>
        <Button onClick={() => setAdding(true)}>
          <Plus size={16} />
          Add {kind}
        </Button>
      </Head>
      <Data path="/admin/staff">
        {(everyone: any[]) => {
          const items = everyone.filter((s) => s.roles.includes(kind));
          return (
            <div className="resource-list">
              {items.map((s) => (
                <Card key={s.id}>
                  <div className="row-between">
                    <div>
                      <A to={`${path}/${s.id}`} className="item-title">
                        {s.name}
                      </A>
                      <p className="muted">
                        {[s.phone, s.email].filter(Boolean).join(" · ")}
                      </p>
                      <div className="meta-line">
                        <ActiveBadge active={s.active} />
                      </div>
                    </div>
                    <A to={`${path}/${s.id}`} className="btn btn-quiet">
                      View details
                    </A>
                  </div>
                  <dl className="stock-values">
                    {kind === "rider" && (
                      <Stat label="Orders right now" value={s.activeOrders} />
                    )}
                    <Stat label={`${sentenceCase(done)} today`} value={s[done].today} />
                    <Stat label={`${sentenceCase(done)} this month`} value={s[done].month} />
                    <Stat label={`${sentenceCase(done)} in total`} value={s[done].total} />
                    {kind === "packer" && (
                      <Stat
                        label="Reached the customer"
                        value={s.packed.reachedCustomer}
                      />
                    )}
                  </dl>
                </Card>
              ))}
              {!items.length && <Empty>No {kind}s yet.</Empty>}
            </div>
          );
        }}
      </Data>
      {adding && <StaffEditor kind={kind} onClose={() => setAdding(false)} />}
    </>
  );
}
const sentenceCase = (s: string) => s[0]!.toUpperCase() + s.slice(1);
function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{count(value)}</dd>
    </div>
  );
}
function ActiveBadge({ active }: { active: boolean }) {
  return (
    <Badge tone={active ? "success" : "danger"}>
      {active ? "Active" : "Blocked"}
    </Badge>
  );
}
/** One packer or rider: details, order counts and their latest orders. */
export function StaffPage({ kind }: { kind: Kind }) {
  const { id = "" } = useParams({ strict: false });
  const [edit, setEdit] = useState(false);
  const { path, done } = people[kind];
  return (
    <Data path={`/admin/staff/${id}`}>
      {(s) => (
        <>
          <Head title={s.name} back={path}>
            <Button tone="quiet" onClick={() => setEdit(true)}>
              Edit
            </Button>
          </Head>
          <div className="metrics">
            {kind === "rider" && (
              <Count label="Orders right now" value={s.activeOrders} />
            )}
            <Count label={`${sentenceCase(done)} today`} value={s[done].today} />
            <Count label={`${sentenceCase(done)} this month`} value={s[done].month} />
            <Count label={`${sentenceCase(done)} in total`} value={s[done].total} />
            {kind === "packer" && (
              <Count
                label="Reached the customer"
                value={s.packed.reachedCustomer}
              />
            )}
          </div>
          <section className="form-section">
            <h2>Details</h2>
            <p>{s.phone || "No phone"}</p>
            <p>{s.email}</p>
            <p>Added {dateTime(s.joinedAt)}</p>
            <ActiveBadge active={s.active} />
          </section>
          <section className="form-section">
            <h2>{kind === "packer" ? "Orders packed" : "Orders"}</h2>
            {s.orders.map((o: any) => (
              <div className="sub-row" key={o.id}>
                <A to={`/admin/orders/${o.id}`}>#{o.number}</A>
                <span className="muted">{dateTime(o.at)}</span>
                <Status value={o.status} />
              </div>
            ))}
            {!s.orders.length && <Empty>No orders yet.</Empty>}
            {s.orders.length === 50 && (
              <p className="muted">These are the latest 50.</p>
            )}
          </section>
          {edit && (
            <StaffEditor record={s} kind={kind} onClose={() => setEdit(false)} />
          )}
        </>
      )}
    </Data>
  );
}
function Count({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <small>{label}</small>
      <strong>{count(value)}</strong>
    </Card>
  );
}
/** The Super Admin logins, shown under Settings. */
export function AdminLogins() {
  const [edit, setEdit] = useState<any>(null);
  return (
    <section className="form-section">
      <h2>Admin login</h2>
      <Data path="/admin/staff">
        {(everyone: any[]) =>
          everyone
            .filter((s) => s.roles.includes("super_admin"))
            .map((s) => (
              <div className="sub-row" key={s.id}>
                <div>
                  <strong>{s.name}</strong>
                  <small>{s.email}</small>
                </div>
                <Button tone="quiet" onClick={() => setEdit(s)}>
                  Edit
                </Button>
              </div>
            ))
        }
      </Data>
      {edit && <StaffEditor record={edit} onClose={() => setEdit(null)} />}
    </section>
  );
}
function StaffEditor({
  record,
  kind = "rider",
  onClose,
}: {
  record?: any;
  /** Who is being added when there is no record yet. */
  kind?: Kind;
  onClose: () => void;
}) {
  const [name, setName] = useState(record?.name || "");
  const [email, setEmail] = useState(record?.email || "");
  const [phone, setPhone] = useState(record?.phone || "");
  const [password, setPassword] = useState("");
  const { busy, run } = useAction();
  return (
    <Modal title={record ? `Edit ${record.name}` : `Add ${kind}`} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const body = record
            ? { name, ...(password ? { password } : {}) }
            : { name, email, password, ...(phone ? { phone } : {}) };
          if (
            await run(() =>
              record
                ? api.patch(`/admin/accounts/${record.id}`, body)
                : api.post(`/admin/${kind}s`, body),
            )
          )
            onClose();
        }}
      >
        <Field label="Name">
          <input
            aria-label="Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label="Email">
          <input
            aria-label="Email"
            type="email"
            required
            disabled={Boolean(record)}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        {!record && (
          <Field label="Phone">
            <input
              aria-label="Phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </Field>
        )}
        <Field label={record ? "New password (optional)" : "Password"}>
          <input
            aria-label={record ? "New password (optional)" : "Password"}
            type="password"
            autoComplete="new-password"
            required={!record}
            minLength={10}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <div className="actions">
          <Button tone="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>
      {record && record.id !== getSession()?.profile.id && (
        <Confirm
          label={record.active ? "Block account" : "Unblock account"}
          onConfirm={async () => {
            await api.patch(`/admin/accounts/${record.id}`, {
              active: !record.active,
            });
            onClose();
          }}
        />
      )}
    </Modal>
  );
}
export function Customers() {
  const [q, setQ] = useState("");
  const [offset, setOffset] = useState(0);
  return (
    <>
      <Head title="Customers" />
      <div className="search-box">
        <Search size={17} />
        <input
          aria-label="Search customers"
          placeholder="Search name or phone"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOffset(0);
          }}
        />
      </div>
      <Data path={`/admin/customers${qs({ q, offset, limit: 50 })}`}>
        {(items: any[]) => (
          <>
            <div className="resource-list">
              {items.map((c) => (
                <Card key={c.id}>
                  <div className="row-between">
                    <div>
                      <A className="item-title" to={`/admin/customers/${c.id}`}>
                        {c.name || c.phone}
                      </A>
                      <p>{c.phone}</p>
                      <div className="meta-line">
                        <Badge tone={c.active ? "success" : "danger"}>
                          {c.active ? "Active" : "Blocked"}
                        </Badge>
                        <span>{c.orders} orders</span>
                      </div>
                    </div>
                    <A
                      to={`/admin/customers/${c.id}`}
                      className="btn btn-quiet"
                    >
                      View
                    </A>
                  </div>
                </Card>
              ))}
              {!items.length && <Empty>No customers found.</Empty>}
            </div>
            <Pagination
              offset={offset}
              setOffset={setOffset}
              count={items.length}
            />
          </>
        )}
      </Data>
    </>
  );
}
export function CustomerPage() {
  const path = useLocation({ select: (s) => s.pathname });
  const id = path.split("/").at(-1) || "";
  return (
    <Data path={`/admin/customers/${id}`}>
      {(c) => (
        <>
          <Head title={c.name || c.phone} back="/admin/customers">
            <Confirm
              label={c.active ? "Block account" : "Unblock account"}
              onConfirm={() =>
                api.patch(`/admin/accounts/${id}`, { active: !c.active })
              }
            />
          </Head>
          <div className="metrics">
            <Card>
              <small>Orders</small>
              <strong>{count(c.orderCount)}</strong>
            </Card>
            <Card>
              <small>Delivered spend</small>
              <strong>{money(c.deliveredSpendPaise)}</strong>
            </Card>
          </div>
          <section className="form-section">
            <h2>Customer details</h2>
            <p>{c.phone}</p>
            <p>{c.email || "No email"}</p>
            <p>Joined {dateTime(c.joinedAt)}</p>
            <Badge>
              {c.whatsappOptIn ? "WhatsApp opted in" : "WhatsApp off"}
            </Badge>
          </section>
          <section className="form-section">
            <h2>Addresses</h2>
            {c.addresses.map((a: any) => (
              <div className="address-row" key={a.id}>
                <strong>
                  {a.label} {a.isDefault ? "· Default" : ""}
                </strong>
                <p>
                  {a.recipientName} · {a.phone}
                </p>
                <p>{addressLine(a)}</p>
              </div>
            ))}
            {!c.addresses.length && <Empty>No addresses.</Empty>}
          </section>
          <section className="form-section">
            <h2>Recent orders</h2>
            {c.recentOrders.map((o: any) => (
              <div className="sub-row" key={o.id}>
                <A to={`/admin/orders/${o.id}`}>#{o.number}</A>
                <Status value={o.status} />
                <strong>{money(o.totalPaise)}</strong>
              </div>
            ))}
            {!c.recentOrders.length && <Empty>No orders.</Empty>}
          </section>
        </>
      )}
    </Data>
  );
}
