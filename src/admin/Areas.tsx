import { useState } from "react";
import { Check, Mail, Phone, Plus, Undo2 } from "lucide-react";
import { api, qs } from "./api";
import { dateTime } from "./format";
import {
  Badge,
  Button,
  Card,
  Data,
  Empty,
  Field,
  Head,
  Modal,
  Pagination,
  Switch,
  useAction,
} from "./ui";
const BASE = "/admin/delivery-areas";
interface Edit {
  title: string;
  label: string;
  path: string;
  record?: { name: string; active: boolean };
}
/** The sectors and societies customers can choose. Anything not on this list cannot order. */
export function DeliveryAreas() {
  const [edit, setEdit] = useState<Edit | null>(null);
  return (
    <>
      <Head title="Delivery areas">
        <Button
          onClick={() =>
            setEdit({
              title: "Add sector",
              label: "Sector name",
              path: `${BASE}/sectors`,
            })
          }
        >
          <Plus size={16} />
          Add sector
        </Button>
      </Head>
      <p className="greeting">
        Customers can order only to these societies. Switch one off to stop new
        orders there.
      </p>
      <Data path={BASE}>
        {(sectors: any[]) => (
          <div className="resource-list">
            {sectors.map((s) => (
              <Card key={s.id}>
                <div className="row-between">
                  <div>
                    <h2>{s.name}</h2>
                    <div className="meta-line">
                      <Badge tone={s.active ? "success" : "neutral"}>
                        {s.active ? "On" : "Off"}
                      </Badge>
                      <span>{s.societies.length} societies</span>
                    </div>
                  </div>
                  <div className="actions">
                    <Button
                      tone="quiet"
                      onClick={() =>
                        setEdit({
                          title: `Edit ${s.name}`,
                          label: "Sector name",
                          path: `${BASE}/sectors/${s.id}`,
                          record: s,
                        })
                      }
                    >
                      Edit
                    </Button>
                    <Button
                      tone="quiet"
                      onClick={() =>
                        setEdit({
                          title: `Add society in ${s.name}`,
                          label: "Society name",
                          path: `${BASE}/sectors/${s.id}/societies`,
                        })
                      }
                    >
                      <Plus size={16} />
                      Add society
                    </Button>
                  </div>
                </div>
                <div className="society-list">
                  {s.societies.map((y: any) => (
                    <Button
                      tone="quiet"
                      key={y.id}
                      className={y.active ? "" : "switched-off"}
                      aria-label={`Edit ${y.name}`}
                      onClick={() =>
                        setEdit({
                          title: `Edit ${y.name}`,
                          label: "Society name",
                          path: `${BASE}/societies/${y.id}`,
                          record: y,
                        })
                      }
                    >
                      {y.name}
                      {!y.active && " (off)"}
                    </Button>
                  ))}
                  {!s.societies.length && (
                    <p className="muted">
                      No societies yet, so customers do not see this sector.
                    </p>
                  )}
                </div>
              </Card>
            ))}
            {!sectors.length && <Empty>No sectors yet.</Empty>}
          </div>
        )}
      </Data>
      {edit && <AreaEditor edit={edit} onClose={() => setEdit(null)} />}
    </>
  );
}
/** Customers who were told "We don't deliver in your area yet": who they are and where they live. */
export function AreaRequests() {
  const [done, setDone] = useState(false);
  const [offset, setOffset] = useState(0);
  const { busy, run } = useAction();
  return (
    <>
      <Head title="Area requests">
        <Button
          tone="quiet"
          onClick={() => {
            setDone(!done);
            setOffset(0);
          }}
        >
          {done ? "Show waiting" : "Show done"}
        </Button>
      </Head>
      <p className="greeting">
        {done
          ? "Requests you have marked as done."
          : "These customers want to order, but they live outside your delivery areas."}
      </p>
      <Data path={`${BASE}/requests${qs({ done: String(done), limit: 50, offset })}`}>
        {(d: any) => (
          <div className="resource-list">
            {!done && d.places.length > 0 && (
              <Card>
                <h2>Where they live</h2>
                <div className="society-list">
                  {d.places.map((p: any) => (
                    <Badge key={`${p.sector}, ${p.city}`}>
                      {p.sector}, {p.city}: {p.customers}{" "}
                      {p.customers === 1 ? "customer" : "customers"}
                    </Badge>
                  ))}
                </div>
              </Card>
            )}
            {d.items.map((r: any) => (
              <Card key={r.id}>
                <div className="row-between">
                  <div>
                    <h2>{r.name || "Customer"}</h2>
                    <p>
                      {r.society}, {r.sector}, {r.city}
                    </p>
                    <p className="muted">{dateTime(r.requestedAt)}</p>
                  </div>
                  <Button
                    tone="quiet"
                    disabled={busy}
                    onClick={() =>
                      run(
                        () =>
                          api.patch(`${BASE}/requests/${r.id}`, {
                            done: !done,
                          }),
                        done ? "Moved back to waiting" : "Marked as done",
                      )
                    }
                  >
                    {done ? <Undo2 size={16} /> : <Check size={16} />}
                    {done ? "Not done" : "Mark as done"}
                  </Button>
                </div>
                <div className="actions">
                  {r.phone ? (
                    <a href={`tel:${r.phone}`} className="btn btn-quiet">
                      <Phone size={16} />
                      {r.phone}
                    </a>
                  ) : (
                    <span className="muted">No phone number yet</span>
                  )}
                  {r.email ? (
                    <a href={`mailto:${r.email}`} className="btn btn-quiet">
                      <Mail size={16} />
                      {r.email}
                    </a>
                  ) : (
                    <span className="muted">No email yet</span>
                  )}
                </div>
              </Card>
            ))}
            {!d.items.length && (
              <Empty>
                {done ? "Nothing marked as done." : "No one is waiting."}
              </Empty>
            )}
            {(offset > 0 || d.items.length === 50) && (
              <Pagination
                offset={offset}
                setOffset={setOffset}
                count={d.items.length}
              />
            )}
          </div>
        )}
      </Data>
    </>
  );
}
function AreaEditor({ edit, onClose }: { edit: Edit; onClose: () => void }) {
  const [name, setName] = useState(edit.record?.name ?? "");
  const [active, setActive] = useState(edit.record?.active ?? true);
  const { busy, run } = useAction();
  return (
    <Modal title={edit.title} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const done = await run(() =>
            edit.record
              ? api.patch(edit.path, { name: name.trim(), active })
              : api.post(edit.path, { name: name.trim() }),
          );
          if (done) onClose();
        }}
      >
        <Field label={edit.label}>
          <input
            aria-label={edit.label}
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        {edit.record && (
          <Switch
            label="We deliver here"
            checked={active}
            onChange={setActive}
          />
        )}
        <div className="actions">
          <Button tone="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
