import { useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Bike, Check } from "lucide-react";
import { api, qs } from "./api";
import { addressLine, dateTime } from "./format";
import {
  AddressSection,
  DeliverButton,
  DeliveryPhoto,
  ItemsSection,
  LIVE,
  RiderTimer,
  StatusTabs,
} from "./orderParts";
import {
  A,
  Badge,
  Button,
  Card,
  Data,
  Empty,
  Head,
  Pagination,
  Status,
  useAction,
} from "./ui";
const BASE = "/admin/rider/orders";
/** A rider's own orders. Nothing here shows an amount of money, and the server does not send one. */
export function Deliveries() {
  const [status, setStatus] = useState("active");
  const [offset, setOffset] = useState(0);
  return (
    <>
      <Head title="My deliveries" />
      <StatusTabs
        value={status}
        options={[
          ["active", "To deliver"],
          ["delivered", "Delivered"],
        ]}
        onChange={(v) => {
          setStatus(v);
          setOffset(0);
        }}
      />
      <Data
        path={`/rider/orders${qs({ status, offset, limit: 50 })}`}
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
                    {o.acceptedAt || o.status === "delivered" ? (
                      <Status value={o.status} />
                    ) : (
                      <Badge tone="sun">New</Badge>
                    )}
                  </div>
                  <p>
                    {o.address.recipientName} · {addressLine(o.address)}
                  </p>
                  <p className="muted">
                    {o.items.length} items · {dateTime(o.placedAt)}
                  </p>
                  {o.status !== "delivered" && !o.acceptedAt && (
                    <RiderTimer job={o} own />
                  )}
                  <div className="actions">
                    {o.status !== "delivered" && !o.acceptedAt && (
                      <Accept id={o.id} />
                    )}
                    <A className="btn btn-quiet" to={`${BASE}/${o.id}`}>
                      View order
                    </A>
                  </div>
                </Card>
              ))}
              {!items.length && (
                <Empty>
                  {status === "active"
                    ? "No deliveries for you right now."
                    : "Nothing delivered yet."}
                </Empty>
              )}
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
function Accept({ id }: { id: string }) {
  const { busy, run } = useAction();
  return (
    <Button
      disabled={busy}
      onClick={() =>
        run(() => api.post(`/rider/orders/${id}/accept`), "Order accepted")
      }
    >
      <Check size={16} />
      Accept order
    </Button>
  );
}
export function DeliveryPage() {
  const id =
    useLocation({ select: (s) => s.pathname })
      .split("/")
      .at(-1) || "";
  const { busy, run } = useAction();
  const base = `/rider/orders/${id}`;
  return (
    <Data path={base} every={LIVE}>
      {(o) => (
        <>
          <Head title={`Order #${o.number}`} back={BASE}>
            <Status value={o.status} />
          </Head>
          <div className="stack-actions stack-top">
            {["placed", "packed"].includes(o.status) && (
              <RiderTimer job={o} own />
            )}
            {["placed", "packed"].includes(o.status) && !o.acceptedAt && (
              <Accept id={o.id} />
            )}
            {o.status === "placed" && o.acceptedAt && (
              <p className="alert-strip">This order is still being packed.</p>
            )}
            {o.status === "packed" && o.acceptedAt && (
              <Button
                disabled={busy}
                onClick={() =>
                  run(() => api.post(`${base}/start`), "Out for delivery")
                }
              >
                <Bike size={16} />
                Out for delivery
              </Button>
            )}
            {o.status === "out_for_delivery" && (
              <DeliverButton path={`${base}/deliver`} />
            )}
            {o.deliveredAt && <p>Delivered {dateTime(o.deliveredAt)}</p>}
          </div>
          <AddressSection address={o.address} />
          <ItemsSection items={o.items} />
          {o.hasDeliveryPhoto && (
            <DeliveryPhoto path={`${base}/delivery-photo`} />
          )}
        </>
      )}
    </Data>
  );
}
