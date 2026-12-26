import { useState } from "react";
import { useLocation } from "@tanstack/react-router";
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
export function Staff() {
  const [edit, setEdit] = useState<any>(null);
  const [adding, setAdding] = useState<"packer" | "rider" | null>(null);
  return (
    <>
      <Head title="Packers and riders">
        <Button onClick={() => setAdding("packer")}>
          <Plus size={16} />
          Add packer
        </Button>
        <Button onClick={() => setAdding("rider")}>
          <Plus size={16} />
          Add rider
        </Button>
      </Head>
      <Data path="/admin/staff">
        {(items: any[]) => (
          <div className="resource-list">
            {items.map((s) => (
              <Card key={s.id}>
                <div className="row-between">
                  <div>
                    <h2>{s.name}</h2>
                    <p>{s.email}</p>
                    <p className="muted">{s.phone}</p>
                    <div className="meta-line">
                      <Badge>
                        {s.roles.includes("super_admin")
                          ? "Super Admin"
                          : s.roles.includes("packer")
                            ? "Packer"
                            : "Rider"}
                      </Badge>
                      <Badge tone={s.active ? "success" : "danger"}>
                        {s.active ? "Active" : "Blocked"}
                      </Badge>
                      {s.roles.includes("rider") && (
                        <span>{s.activeOrders} active orders</span>
                      )}
                    </div>
                  </div>
                  <Button tone="quiet" onClick={() => setEdit(s)}>
                    Edit
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Data>
      {(edit || adding) && (
        <StaffEditor
          record={edit}
          kind={adding ?? "rider"}
          onClose={() => {
            setEdit(null);
            setAdding(null);
          }}
        />
      )}
    </>
  );
}
function StaffEditor({
  record,
  kind,
  onClose,
}: {
  record: any;
  /** Who is being added when there is no record yet. */
  kind: "packer" | "rider";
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
