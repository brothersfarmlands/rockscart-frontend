import { useState } from "react";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Bike, MessageCircle, PackageCheck, PackageX, UserX } from "lucide-react";
import { api, qs } from "./api";
import { addressLine, dateTime } from "./format";
import {
  AddressSection,
  ChooseRider,
  ItemsSection,
  LIVE,
  RiderTimer,
  StatusTabs,
  useNow,
} from "./orderParts";
import {
  A,
  Badge,
  Button,
  Card,
  Data,
  Empty,
  Head,
  Modal,
  Pagination,
  Status,
  useAction,
} from "./ui";
const BASE = "/admin/packer/orders";
/** The tab the packer was on, so going back from an order returns to it. */
let lastTab = "placed";
/** Paid orders to pack. Nothing here shows an amount of money, and the server does not send one. */
export function PackerOrders() {
  const [status, setStatus] = useState(lastTab);
  const [offset, setOffset] = useState(0);
  return (
    <>
      <Head title="Orders" />
      <StatusTabs
        value={status}
        options={[
          ["placed", "To pack"],
          ["packed", "Packed"],
          ["out_for_delivery", "On the way"],
          ["delivered", "Delivered"],
        ]}
        onChange={(v) => {
          lastTab = v;
          setStatus(v);
          setOffset(0);
        }}
      />
      <Data
        path={`/packer/orders${qs({ status, offset, limit: 50 })}`}
        every={LIVE}
      >
        {(items: any[]) => (
          <>
            <div className="resource-list">
              {items.map((o) => (
                <Card key={o.id}>
                  <div className="row-between">
                    <A to={`${BASE}/${o.id}`} className="item-title">
                      Order #{o.number}
                    </A>
                    <span className="muted">{dateTime(o.placedAt)}</span>
                  </div>
                  <p>
                    {o.address.recipientName} · {addressLine(o.address)}
                  </p>
                  <p className="muted">
                    {o.items
                      .map((i: any) => `${i.name} ${i.variantLabel} × ${i.quantity}`)
                      .join(", ")}
                  </p>
                  {o.alerts.length > 0 && (
                    <div className="meta-line">
                      <Badge tone="sun">Admin told</Badge>
                    </div>
                  )}
                  {o.status === "packed" &&
                    (o.rider ? (
                      <RiderTimer job={o.rider} />
                    ) : (
                      <p className="muted">No rider chosen yet</p>
                    ))}
                  <div className="actions">
                    <A className="btn btn-quiet" to={`${BASE}/${o.id}`}>
                      Open order
                    </A>
                  </div>
                </Card>
              ))}
              {!items.length && <Empty>No orders here.</Empty>}
            </div>
            {(offset > 0 || items.length === 50) && (
              <Pagination
                offset={offset}
                setOffset={setOffset}
                count={items.length}
              />
            )}
          </>
        )}
      </Data>
    </>
  );
}
interface Told {
  message: string;
  sentOnWhatsapp: boolean;
  whatsappUrl: string | null;
}
export function PackerOrder() {
  const { id = "" } = useParams({ strict: false });
  const [dialog, setDialog] = useState<"choose" | "remove" | null>(null);
  const navigate = useNavigate();
  const [told, setTold] = useState<Told | null>(null);
  const { busy, run } = useAction();
  const base = `/packer/orders/${id}`;
  /** Tells the admin; until WhatsApp can send by itself, opens it with the message already written. */
  const tell = (path: string) =>
    run(async () => {
      const r = await api.post<Told>(`${base}/${path}`);
      if (r.whatsappUrl) window.open(r.whatsappUrl, "_blank", "noopener");
      setTold(r);
    }, "The admin has been told");
  return (
    <Data path={base} every={LIVE}>
      {(o) => (
        <>
          <Head title={`Order #${o.number}`} back={BASE}>
            <Status value={o.status} />
          </Head>
          <ItemsSection
            items={o.items}
            extra={(i) =>
              o.status === "placed" &&
              (o.alerts.some((a: any) => a.itemId === i.id) ? (
                <Badge tone="sun">Not available · admin told</Badge>
              ) : (
                <Button
                  tone="quiet"
                  disabled={busy}
                  onClick={() => tell(`items/${i.id}/unavailable`)}
                >
                  <PackageX size={16} />
                  Item not available
                </Button>
              ))
            }
          />
          <AddressSection address={o.address} />
          {o.status === "placed" && (
            <div className="stack-actions">
              <Button
                disabled={busy}
                onClick={async () => {
                  if (await run(() => api.post(`${base}/pack`), "Order packed"))
                    void navigate({ to: BASE });
                }}
              >
                <PackageCheck size={16} />
                Mark packed
              </Button>
            </div>
          )}
          {o.status === "packed" && (
            <section className="form-section">
              <h2>Rider</h2>
              {o.rider ? (
                <>
                  <RiderTimer job={o.rider} />
                  <a href={`tel:${o.rider.phone}`} hidden={!o.rider.phone}>
                    Call {o.rider.name}: {o.rider.phone}
                  </a>
                </>
              ) : (
                <p className="muted">No rider chosen yet.</p>
              )}
              <div className="stack-actions">
                {o.rider && !o.rider.acceptedAt && (
                  <NoRider
                    acceptBy={o.rider.acceptBy}
                    busy={busy}
                    onPress={() => tell("no-rider")}
                  />
                )}
                {o.rider ? (
                  <Button tone="quiet" onClick={() => setDialog("remove")}>
                    <UserX size={16} />
                    Remove {o.rider.name}
                  </Button>
                ) : (
                  <Button onClick={() => setDialog("choose")}>
                    <Bike size={16} />
                    Choose rider
                  </Button>
                )}
              </div>
            </section>
          )}
          {!["placed", "packed"].includes(o.status) && o.rider && (
            <section className="form-section">
              <h2>Rider</h2>
              <p>{o.rider.name}</p>
            </section>
          )}
          {dialog === "remove" && o.rider && (
            <Modal
              title={`Remove ${o.rider.name}?`}
              onClose={() => setDialog(null)}
            >
              <p>
                Order #{o.number} goes away from {o.rider.name}, and you can
                choose a rider again.
              </p>
              <div className="actions">
                <Button tone="quiet" onClick={() => setDialog(null)}>
                  Keep
                </Button>
                <Button
                  tone="danger"
                  disabled={busy}
                  onClick={async () => {
                    if (
                      await run(
                        () => api.post(`${base}/remove-rider`),
                        `${o.rider.name} removed`,
                      )
                    )
                      setDialog("choose");
                  }}
                >
                  Remove rider
                </Button>
              </div>
            </Modal>
          )}
          {dialog === "choose" && o.status === "packed" && (
            <ChooseRider
              source="/packer/riders"
              path={`${base}/assign`}
              current={o.rider?.id}
              onClose={() => setDialog(null)}
            />
          )}
          {told && (
            <Modal title="The admin has been told" onClose={() => setTold(null)}>
              <p>{told.message}</p>
              {told.sentOnWhatsapp && (
                <p className="muted">Also sent on WhatsApp.</p>
              )}
              {told.whatsappUrl && (
                <p className="muted">
                  Please also press Send in WhatsApp. The message is already
                  written.
                </p>
              )}
              <div className="actions">
                {told.whatsappUrl && (
                  <a
                    className="btn btn-primary"
                    href={told.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle size={16} />
                    Open WhatsApp
                  </a>
                )}
                <Button tone="quiet" onClick={() => setTold(null)}>
                  Done
                </Button>
              </div>
            </Modal>
          )}
        </>
      )}
    </Data>
  );
}
/** Offered only once the 10 minutes are over. */
function NoRider({
  acceptBy,
  busy,
  onPress,
}: {
  acceptBy: string;
  busy: boolean;
  onPress: () => void;
}) {
  const now = useNow();
  if (new Date(acceptBy).getTime() > now) return null;
  return (
    <Button tone="danger" disabled={busy} onClick={onPress}>
      No one is taking this order
    </Button>
  );
}
