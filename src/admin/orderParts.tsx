import { useEffect, useState, type ReactNode } from "react";
import { BellRing, Camera, Clock, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { api } from "./api";
import { addressLine, countdown, dateTime } from "./format";
import { Badge, Button, Data, Empty, Field, Modal, useAction } from "./ui";
/** How often the order screens ask the server for news. */
export const LIVE = 10_000;
export interface RiderJob {
  name?: string;
  assignedAt: string;
  acceptedAt: string | null;
  acceptBy: string;
}
export function useNow(active = true) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active]);
  return now;
}
/** The 10 minutes a chosen rider has to accept. Stops as soon as they do. */
export function RiderTimer({ job, own = false }: { job: RiderJob; own?: boolean }) {
  const now = useNow(!job.acceptedAt);
  const who = own ? "You" : job.name;
  if (job.acceptedAt)
    return (
      <p className="rider-timer rider-timer-done">
        {who} accepted at {dateTime(job.acceptedAt)}
      </p>
    );
  const left = countdown(job.acceptBy, now);
  return left ? (
    <p className="rider-timer" role="timer">
      <Clock size={17} />
      <strong>{left}</strong> left for {own ? "you" : job.name} to accept
    </p>
  ) : (
    <p className="rider-timer rider-timer-late" role="status">
      <BellRing size={17} />
      {who} {own ? "have" : "has"} not accepted in 10 minutes. The admin has
      been told.
    </p>
  );
}
export function AddressSection({ address: a }: { address: any }) {
  return (
    <section className="form-section">
      <h2>Delivery address</h2>
      <h3>{a.recipientName}</h3>
      <p>{addressLine(a)}</p>
      {a.phone && (
        <div className="actions">
          <a href={`tel:${a.phone}`} className="btn btn-quiet">
            <Phone size={16} />
            {a.phone}
          </a>
          <a
            className="btn btn-quiet"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLine(a))}`}
            rel="noopener noreferrer"
            target="_blank"
          >
            <MapPin size={16} />
            Open map
          </a>
        </div>
      )}
    </section>
  );
}
/** The products to pack or deliver. `extra` puts a price or a button on each line. */
export function ItemsSection({
  items,
  extra,
}: {
  items: any[];
  extra?: (item: any) => ReactNode;
}) {
  return (
    <section className="form-section">
      <h2>Items ({items.length})</h2>
      {items.map((i) => (
        <div className="order-item" key={i.id}>
          {i.image && <img src={i.image} alt="" />}
          <div className="grow">
            <strong>{i.name}</strong>
            <p>
              {i.variantLabel} × <strong>{i.quantity}</strong>
              {i.addedLater ? " · Added later" : ""}
            </p>
          </div>
          {extra?.(i)}
        </div>
      ))}
    </section>
  );
}
export function DeliveryPhoto({ path }: { path: string }) {
  return (
    <section className="form-section">
      <h2>Delivery photo</h2>
      <PrivatePhoto path={path} />
    </section>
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
export function DeliverButton({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Camera size={16} />
        Deliver with photo
      </Button>
      {open && <DeliveryDialog path={path} onClose={() => setOpen(false)} />}
    </>
  );
}
function DeliveryDialog({
  path,
  onClose,
}: {
  path: string;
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
/** The status tabs above a packer's or rider's list. */
export function StatusTabs({
  value,
  options,
  onChange,
}: {
  value: string;
  options: [string, string][];
  onChange: (v: string) => void;
}) {
  return (
    <div className="role-tabs" role="tablist" aria-label="Orders to show">
      {options.map(([key, label]) => (
        <Button
          tone="quiet"
          role="tab"
          key={key}
          aria-selected={value === key}
          onClick={() => onChange(key)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
export function ChooseRider({
  source,
  path,
  current,
  onClose,
}: {
  /** Where the list of riders comes from; the admin's staff list also holds other people. */
  source: "/packer/riders" | "/admin/staff";
  path: string;
  current?: string;
  onClose: () => void;
}) {
  const { busy, run } = useAction();
  return (
    <Modal title="Choose rider" onClose={onClose}>
      <Data path={source}>
        {(people: any[]) => {
          const riders = people.filter(
            (p) => !p.roles || (p.active && p.roles.includes("rider")),
          );
          return (
          <>
            {riders.map((r) => (
              <div className="sub-row" key={r.id}>
                <div>
                  <strong>{r.name}</strong>
                  <small>
                    {r.activeOrders === 0
                      ? "No orders right now"
                      : `${r.activeOrders} ${r.activeOrders === 1 ? "order" : "orders"} right now`}
                  </small>
                </div>
                {r.id === current ? (
                  <Badge>Chosen</Badge>
                ) : (
                  <Button
                    disabled={busy}
                    onClick={async () => {
                      if (
                        await run(
                          () => api.post(path, { riderId: r.id }),
                          `Sent to ${r.name}`,
                        )
                      )
                        onClose();
                    }}
                  >
                    Choose
                  </Button>
                )}
              </div>
            ))}
            {!riders.length && <Empty>No active riders.</Empty>}
          </>
          );
        }}
      </Data>
    </Modal>
  );
}
