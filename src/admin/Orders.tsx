import { useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Bike } from "lucide-react";
import { api, qs } from "./api";
import {
  awaitingOnlinePayment,
  dateTime,
  money,
  paidPaise,
  statusLabel,
  sumCharges,
} from "./format";
import {
  AddressSection,
  ChooseRider,
  DeliverButton,
  DeliveryPhoto,
  ItemsSection,
  LIVE,
  RiderTimer,
} from "./orderParts";
import {
  A,
  Badge,
  Button,
  Card,
  ChargesEditor,
  Data,
  Empty,
  Field,
  Head,
  Modal,
  Pagination,
  Status,
  chargeRows,
  rowCharges,
  useAction,
} from "./ui";
export function Orders() {
  const [status, setStatus] = useState("");
  const [offset, setOffset] = useState(0);
  return (
    <>
      <Head title="Orders" />
      <div className="filter-row">
        <select
          aria-label="Order status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setOffset(0);
          }}
        >
          {[
            "",
            "placed",
            "packed",
            "out_for_delivery",
            "delivered",
            "cancelled",
          ].map((s) => (
            <option value={s} key={s}>
              {s ? statusLabel(s) : "All orders"}
            </option>
          ))}
        </select>
      </div>
      <Data
        path={`/admin/orders${qs({ status, offset, limit: 50 })}`}
        every={LIVE}
      >
        {(items: any[]) => (
          <>
            <div className="resource-list">
              {items.map((o) => (
                <Card key={o.id}>
                  <div className="row-between">
                    <div>
                      <A to={`/admin/orders/${o.id}`} className="item-title">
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
                        {o.status === "placed" && awaitingOnlinePayment(o) && (
                          <Badge>Not paid yet</Badge>
                        )}
                        <strong>{money(o.bill.totalPaise)}</strong>
                        <span>{o.items.length} items</span>
                      </div>
                      {["placed", "packed"].includes(o.status) &&
                        o.assignment && <RiderTimer job={o.assignment} />}
                    </div>
                    <A
                      className="btn btn-quiet"
                      to={`/admin/orders/${o.id}`}
                    >
                      View order
                    </A>
                  </div>
                </Card>
              ))}
              {!items.length && <Empty>No orders found.</Empty>}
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
export function OrderPage() {
  const id =
    useLocation({ select: (s) => s.pathname })
      .split("/")
      .at(-1) || "";
  return (
    <Data path={`/admin/orders/${id}`} every={LIVE}>
      {(o) => <OrderDetail order={o} />}
    </Data>
  );
}
function OrderDetail({ order: o }: { order: any }) {
  const [dialog, setDialog] = useState<"rider" | "cancel" | null>(null);
  const { busy, run } = useAction();
  const base = `/admin/orders/${o.id}`;
  const pending = ["placed", "packed", "out_for_delivery"].includes(o.status);
  const unpaid = pending && awaitingOnlinePayment(o);
  const close = () => setDialog(null);
  return (
    <>
      <Head title={`Order #${o.number}`} back="/admin/orders">
        <Status value={o.status} />
      </Head>
      {o.alerts.map((a: any) => (
        <p className="alert-strip" role="status" key={a.id}>
          {a.message}
        </p>
      ))}
      <div className="detail-grid">
        <div>
          <AddressSection address={o.address} />
          <ItemsSection
            items={o.items}
            extra={(i) => (
              <strong>{money(i.unitPricePaise * i.quantity)}</strong>
            )}
          />
          <Bill order={o} />
          <section className="form-section">
            <h2>Order timeline</h2>
            {o.timeline.map((s: any, i: number) => (
              <div className="timeline-row" key={i}>
                <Status value={s.status} />
                <span>{dateTime(s.at)}</span>
              </div>
            ))}
          </section>
          {o.hasDeliveryPhoto && (
            <DeliveryPhoto path={`${base}/delivery-photo`} />
          )}
        </div>
        <aside>
          <section className="form-section">
            <h2>Manage order</h2>
            <p className="muted">Placed {dateTime(o.placedAt)}</p>
            {o.deliveredAt && <p>Delivered {dateTime(o.deliveredAt)}</p>}
            {unpaid && (
              <div className="alert-strip" role="status">
                Waiting for the customer's payment. You can pack this order once
                it is paid.
              </div>
            )}
            {pending && !unpaid && o.pendingAddition && (
              <div className="alert-strip" role="status">
                The customer is paying {money(o.pendingAddition.amountPaise)}{" "}
                for more items.
              </div>
            )}
            {o.customer && (
              <>
                <A
                  to={`/admin/customers/${o.customer.id}`}
                  className="back-link"
                >
                  Customer: {o.customer.name || o.customer.phone}
                </A>
                <p className="muted">
                  {[o.customer.phone, o.customer.email]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </>
            )}
            {o.assignment &&
              (["placed", "packed"].includes(o.status) ? (
                <RiderTimer job={o.assignment} />
              ) : (
                <p>Rider: {o.assignment.name}</p>
              ))}
            <div className="stack-actions">
              {o.status === "placed" && (
                <Button
                  disabled={busy || unpaid}
                  onClick={() =>
                    run(() => api.post(`${base}/pack`), "Order packed")
                  }
                >
                  Mark packed
                </Button>
              )}
              {o.status === "packed" && !o.assignment?.acceptedAt && (
                <p className="muted">
                  The rider marks the order "Out for delivery" after accepting
                  it.
                </p>
              )}
              {pending && !unpaid && (
                <Button tone="quiet" onClick={() => setDialog("rider")}>
                  <Bike size={16} />
                  {o.assignment ? "Choose another rider" : "Choose rider"}
                </Button>
              )}
              {o.status === "out_for_delivery" && (
                <DeliverButton path={`${base}/deliver`} />
              )}
              {pending && (
                <Button tone="danger" onClick={() => setDialog("cancel")}>
                  Cancel order
                </Button>
              )}
            </div>
          </section>
        </aside>
      </div>
      {dialog === "rider" && (
        <ChooseRider
          source="/admin/staff"
          path={`${base}/assign`}
          current={o.assignment?.id}
          onClose={close}
        />
      )}
      {dialog === "cancel" && pending && (
        <Modal title={`Cancel order #${o.number}?`} onClose={close}>
          <Data path="/admin/settings">
            {(settings) => (
              <CancelForm
                order={o}
                usual={settings.refund_deductions?.value}
                onClose={close}
              />
            )}
          </Data>
        </Modal>
      )}
    </>
  );
}
function Bill({ order: o }: { order: any }) {
  return (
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
        {o.bill.charges.map((c: any, i: number) => (
          <div key={i}>
            <dt>{c.name}</dt>
            <dd>{money(c.amountPaise)}</dd>
          </div>
        ))}
        {o.bill.discountPaise > 0 && (
          <div>
            <dt>Coupon {o.bill.couponCode}</dt>
            <dd>−{money(o.bill.discountPaise)}</dd>
          </div>
        )}
        <div className="bill-total">
          <dt>Total</dt>
          <dd>{money(o.bill.totalPaise)}</dd>
        </div>
      </dl>
      {o.payments.map((p: any, i: number) => (
        <p key={i} className="muted">
          {p.method === "cod" ? "Cash" : p.method === "upi" ? "UPI" : "Card"} ·{" "}
          {p.status.replaceAll("_", " ")} · {money(p.amountPaise)}
          {p.forAddedItems ? " · Added items" : ""}
        </p>
      ))}
      {o.refund && (
        <>
          <h3>Refund</h3>
          <dl>
            <div>
              <dt>Paid by customer</dt>
              <dd>{money(o.refund.paidPaise)}</dd>
            </div>
            {o.refund.deductions.map((c: any, i: number) => (
              <div key={i}>
                <dt>{c.name}</dt>
                <dd>−{money(c.amountPaise)}</dd>
              </div>
            ))}
            <div className="bill-total">
              <dt>Refund</dt>
              <dd>{money(o.refund.amountPaise)}</dd>
            </div>
          </dl>
          {o.refund.status === "pending" ? (
            <A to="/admin/refunds" className="alert-strip">
              This refund has not been sent yet. Open Refunds.
            </A>
          ) : (
            <p className="muted">
              {o.refund.amountPaise > 0 ? "Refund sent." : "Nothing to refund."}
            </p>
          )}
        </>
      )}
    </section>
  );
}
/** Shows what the customer paid, what is taken off, and what goes back, before anything happens. */
function CancelForm({
  order: o,
  usual,
  onClose,
}: {
  order: any;
  usual?: { name: string; amountPaise: number }[];
  onClose: () => void;
}) {
  const paid = paidPaise(o);
  const [rows, setRows] = useState(() => (paid > 0 ? chargeRows(usual) : []));
  const [note, setNote] = useState("");
  const { busy, run } = useAction();
  const deductions = rowCharges(rows).filter((c) => c.amountPaise > 0);
  const refund = paid - sumCharges(deductions);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (refund < 0) return;
        const done = await run(
          () =>
            api.post(`/admin/orders/${o.id}/cancel`, {
              deductions,
              ...(note.trim() ? { note: note.trim() } : {}),
            }),
          "Order cancelled",
        );
        if (done) onClose();
      }}
    >
      {paid > 0 ? (
        <>
          <dl>
            <div>
              <dt>Paid by customer</dt>
              <dd>{money(paid)}</dd>
            </div>
          </dl>
          <h3>Deductions</h3>
          <ChargesEditor
            rows={rows}
            onChange={setRows}
            addLabel="Add deduction"
          />
          <dl>
            <div className="bill-total">
              <dt>Refund to customer</dt>
              <dd>{money(Math.max(0, refund))}</dd>
            </div>
          </dl>
          {refund < 0 && (
            <p role="alert" className="error-note">
              The deductions are more than the customer paid.
            </p>
          )}
          <p className="muted">
            The customer sees each deduction. The refund goes back through
            Razorpay to where they paid from.
          </p>
        </>
      ) : (
        <p>The customer has not paid, so there is nothing to refund.</p>
      )}
      <Field label="Reason (optional)">
        <textarea
          aria-label="Reason (optional)"
          maxLength={300}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </Field>
      <div className="actions">
        <Button tone="quiet" onClick={onClose}>
          Keep order
        </Button>
        <Button type="submit" tone="danger" disabled={busy || refund < 0}>
          {busy
            ? "Cancelling…"
            : paid > 0 && refund > 0
              ? `Cancel and refund ${money(refund)}`
              : "Cancel order"}
        </Button>
      </div>
    </form>
  );
}
