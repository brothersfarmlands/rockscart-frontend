import { useEffect, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Bike, Camera, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { api, qs } from "./api";
import {
  addressLine,
  awaitingOnlinePayment,
  dateTime,
  money,
  statusLabel,
} from "./format";
import {
  A,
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
export function Orders({ rider = false }: { rider?: boolean }) {
  const [status, setStatus] = useState(rider ? "active" : "");
  const [offset, setOffset] = useState(0);
  const base = rider ? "/admin/rider/orders" : "/admin/orders";
  return (
    <>
      <Head title={rider ? "My deliveries" : "Orders"} />
      <div className="filter-row">
        <select
          aria-label="Order status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setOffset(0);
          }}
        >
          {(rider
            ? ["active", "delivered"]
            : [
                "",
                "placed",
                "packed",
                "out_for_delivery",
                "delivered",
                "cancelled",
              ]
          ).map((s) => (
            <option value={s} key={s}>
              {s ? statusLabel(s) : "All orders"}
            </option>
          ))}
        </select>
      </div>
      <Data
        path={`${rider ? "/rider/orders" : "/admin/orders"}${qs({ status, offset, limit: 50 })}`}
      >
        {(items: any[]) => (
          <>
            <div className="resource-list">
              {items.map((o) => (
                <Card key={o.id}>
                  <div className="row-between">
                    <div>
                      <A to={`${base}/${o.id}`} className="item-title">
                        #{o.number}
                      </A>
                      <p className="muted">
                        {o.address.recipientName} · {dateTime(o.placedAt)}
                      </p>
                      <p>
                        {o.address.street}, {o.address.city}
                      </p>
                      <div className="meta-line">
                        <Status value={o.status} />
                        <strong>
                          {money(o.bill?.totalPaise ?? o.totalPaise)}
                        </strong>
                        <span>{o.items.length} items</span>
                      </div>
                    </div>
                    <A className="btn btn-quiet" to={`${base}/${o.id}`}>
                      View order
                    </A>
                  </div>
                </Card>
              ))}
              {!items.length && (
                <Empty>
                  {rider ? "No deliveries assigned." : "No orders found."}
                </Empty>
              )}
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
export function OrderPage({ rider = false }: { rider?: boolean }) {
  const path = useLocation({ select: (s) => s.pathname });
  const id = path.split("/").at(-1) || "";
  const prefix = rider ? "/rider/orders" : "/admin/orders";
  return (
    <Data path={`${prefix}/${id}`}>
      {(o) => (
        <OrderDetail
          key={`${o.id}-${o.status}-${o.riderId}`}
          order={o}
          rider={rider}
          prefix={prefix}
        />
      )}
    </Data>
  );
}
function OrderDetail({
  order: o,
  rider,
  prefix,
}: {
  order: any;
  rider: boolean;
  prefix: string;
}) {
  const [riderId, setRiderId] = useState(o.riderId || "");
  const [deliver, setDeliver] = useState(false);
  const { busy, run } = useAction();
  const base = `${prefix}/${o.id}`;
  const pending = ["placed", "packed", "out_for_delivery"].includes(o.status);
  const unpaid = pending && awaitingOnlinePayment(o);
  return (
    <>
      <Head
        title={`Order #${o.number}`}
        back={rider ? "/admin/rider/orders" : "/admin/orders"}
      >
        <Status value={o.status} />
      </Head>
      <div className="detail-grid">
        <div>
          <section className="form-section">
            <h2>Delivery address</h2>
            <h3>{o.address.recipientName}</h3>
            <p>{addressLine(o.address)}</p>
            <div className="actions">
              <a href={`tel:${o.address.phone}`} className="btn btn-quiet">
                <Phone size={16} />
                {o.address.phone}
              </a>
              <a
                className="btn btn-quiet"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLine(o.address))}`}
                rel="noopener noreferrer"
                target="_blank"
              >
                <MapPin size={16} />
                Open map
              </a>
            </div>
          </section>
          <section className="form-section">
            <h2>Items ({o.items.length})</h2>
            {o.items.map((i: any) => (
              <div className="order-item" key={i.id}>
                {i.image && <img src={i.image} alt={i.name} />}
                <div className="grow">
                  <strong>{i.name}</strong>
                  <p className="muted">
                    {i.variantLabel} × {i.quantity}
                    {i.addedLater ? " · Added later" : ""}
                  </p>
                </div>
                <strong>{money(i.unitPricePaise * i.quantity)}</strong>
              </div>
            ))}
          </section>
          {!rider && o.bill && (
            <section className="form-section">
              <h2>Bill</h2>
              <dl>
                <div>
                  <dt>Items</dt>
                  <dd>{money(o.bill.subtotalPaise)}</dd>
                </div>
                <div>
                  <dt>Delivery</dt>
                  <dd>{money(o.bill.deliveryFeePaise)}</dd>
                </div>
                <div>
                  <dt>Coupon {o.bill.couponCode}</dt>
                  <dd>−{money(o.bill.discountPaise)}</dd>
                </div>
                <div className="bill-total">
                  <dt>Total</dt>
                  <dd>{money(o.bill.totalPaise)}</dd>
                </div>
              </dl>
              {o.payments?.map((p: any, i: number) => (
                <p key={i} className="muted">
                  {p.method.toUpperCase()} · {p.status} · {money(p.amountPaise)}
                </p>
              ))}
            </section>
          )}
          {!rider && o.timeline && (
            <section className="form-section">
              <h2>Order timeline</h2>
              {o.timeline.map((s: any, i: number) => (
                <div className="timeline-row" key={i}>
                  <Status value={s.status} />
                  <span>{dateTime(s.at)}</span>
                </div>
              ))}
            </section>
          )}
          {o.hasDeliveryPhoto && (
            <section className="form-section">
              <h2>Delivery photo</h2>
              <PrivatePhoto path={`${base}/delivery-photo`} />
            </section>
          )}
        </div>
        <aside>
          <section className="form-section">
            <h2>{rider ? "Delivery" : "Manage order"}</h2>
            <p className="muted">Placed {dateTime(o.placedAt)}</p>
            {o.deliveredAt && <p>Delivered {dateTime(o.deliveredAt)}</p>}
            {pending && (
              <div className="collection">
                <small>Cash to collect</small>
                <strong>{money(o.dueOnDeliveryPaise)}</strong>
              </div>
            )}
            {unpaid && (
              <div className="alert-strip" role="status">
                Waiting for the customer's online payment. You can pack this
                order once it is paid.
              </div>
            )}
            {!rider && o.customer && (
              <A to={`/admin/customers/${o.customer.id}`} className="back-link">
                Customer: {o.customer.name || o.customer.phone}
              </A>
            )}
            {!rider && pending && (
              <Data path="/admin/staff">
                {(staff: any[]) => (
                  <div>
                    <Field label="Assign rider">
                      <select
                        aria-label="Assign rider"
                        value={riderId}
                        onChange={(e) => setRiderId(e.target.value)}
                      >
                        <option value="">Choose rider</option>
                        {staff
                          .filter((s) => s.active && s.roles.includes("rider"))
                          .map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} · {s.activeOrders} orders
                            </option>
                          ))}
                      </select>
                    </Field>
                    <Button
                      tone="quiet"
                      disabled={busy || !riderId}
                      onClick={() =>
                        run(
                          () => api.post(`${base}/assign`, { riderId }),
                          "Rider assigned",
                        )
                      }
                    >
                      <Bike size={16} />
                      Assign rider
                    </Button>
                  </div>
                )}
              </Data>
            )}
            <div className="stack-actions">
              {!rider && o.status === "placed" && (
                <Button
                  disabled={busy || unpaid}
                  onClick={() =>
                    run(() => api.post(`${base}/pack`), "Order packed")
                  }
                >
                  Mark packed
                </Button>
              )}
              {o.status === "packed" && (rider || o.riderId) && (
                <Button
                  disabled={busy || unpaid}
                  onClick={() =>
                    run(
                      () => api.post(`${base}/${rider ? "start" : "dispatch"}`),
                      "Out for delivery",
                    )
                  }
                >
                  <Bike size={16} />
                  Out for delivery
                </Button>
              )}
              {o.status === "out_for_delivery" && (
                <Button onClick={() => setDeliver(true)}>
                  <Camera size={16} />
                  Deliver with photo
                </Button>
              )}
              {!rider && pending && (
                <Confirm
                  label="Cancel order"
                  onConfirm={() => api.post(`${base}/cancel`, {})}
                />
              )}
            </div>
          </section>
        </aside>
      </div>
      {deliver && (
        <DeliveryDialog
          path={`${base}/deliver`}
          due={o.dueOnDeliveryPaise}
          onClose={() => setDeliver(false)}
        />
      )}
    </>
  );
}
function PrivatePhoto({ path }: { path: string }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    let object = "";
    api
      .blob(path)
      .then((b) => {
        object = URL.createObjectURL(b);
        if (live) setUrl(object);
        else URL.revokeObjectURL(object);
      })
      .catch((e) => {
        if (live) setError(e.message);
      });
    return () => {
      live = false;
      if (object) URL.revokeObjectURL(object);
    };
  }, [path]);
  return error ? (
    <p role="alert">{error}</p>
  ) : url ? (
    <img src={url} alt="Delivery photo" className="delivery-photo" />
  ) : (
    <Empty>Loading delivery photo…</Empty>
  );
}
function DeliveryDialog({
  path,
  due,
  onClose,
}: {
  path: string;
  due: number;
  onClose: () => void;
}) {
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [note, setNote] = useState("");
  const { busy, run } = useAction();
  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  return (
    <Modal title="Confirm delivery" onClose={onClose}>
      <p>
        Cash collected: <strong>{money(due)}</strong>
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!photo) return;
          const form = new FormData();
          form.append("photo", photo);
          if (note.trim()) form.append("note", note.trim());
          if (await run(() => api.post(path, form), "Order delivered"))
            onClose();
        }}
      >
        <Field label="Delivery photo">
          <input
            aria-label="Delivery photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            required
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && file.size > 8 * 1024 * 1024) {
                toast.error("Photo must be 8 MB or smaller.");
                e.target.value = "";
                setPhoto(null);
              } else setPhoto(file || null);
            }}
          />
        </Field>
        {preview && (
          <img
            className="delivery-photo"
            src={preview}
            alt="Delivery preview"
          />
        )}
        <Field label="Delivery note">
          <textarea
            aria-label="Delivery note"
            value={note}
            maxLength={300}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
        <div className="actions">
          <Button tone="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy || !photo}>
            {busy ? "Uploading…" : "Confirm delivered"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
