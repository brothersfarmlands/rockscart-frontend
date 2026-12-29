import { useState } from "react";
import { api, newKey, qs } from "./api";
import { dateTime, stock, toStock, unitLabel } from "./format";
import {
  A,
  Badge,
  Button,
  Card,
  Data,
  Empty,
  Field,
  Head,
  Modal,
  Pagination,
  ProductPhoto,
  Switch,
  useAction,
} from "./ui";
const views = [
  { path: "/admin/inventory", name: "All products" },
  { path: "/admin/stock-alerts", name: "Low inventory" },
];
/** Stock of every product, or only of those running low. */
export function Inventory({ low = false }: { low?: boolean }) {
  const [offset, setOffset] = useState(0);
  const [edit, setEdit] = useState<any>(null);
  return (
    <>
      <Head title="Inventory">
        {low && (
          <A to="/admin/stock-alerts/history" className="btn btn-quiet">
            Alert history
          </A>
        )}
      </Head>
      <div className="chips">
        {views.map((v) => (
          <A
            to={v.path}
            key={v.path}
            className={low === (v === views[1]) ? "active" : ""}
          >
            {v.name}
          </A>
        ))}
      </div>
      <Data
        path={`/admin/inventory${qs({ low: low ? "true" : undefined, offset, limit: 50 })}`}
      >
        {(items: any[]) => (
          <>
            <div className="resource-list">
              {items.map((p) => (
                <Card key={p.productId}>
                  <div className="row-between">
                    <ProductPhoto src={p.image} />
                    <div className="grow">
                      <A
                        className="item-title"
                        to={`/admin/products/${p.productId}`}
                      >
                        {p.name}
                      </A>
                      {p.isLowStock && <Badge tone="danger">Low inventory</Badge>}
                    </div>
                    <Button tone="quiet" onClick={() => setEdit(p)}>
                      Update inventory
                    </Button>
                  </div>
                  <dl className="stock-values">
                    <div>
                      <dt>On hand</dt>
                      <dd>{stock(p.onHand, p.unit)}</dd>
                    </div>
                    <div>
                      <dt>Reserved</dt>
                      <dd>{stock(p.reserved, p.unit)}</dd>
                    </div>
                    <div>
                      <dt>Available</dt>
                      <dd>{stock(p.available, p.unit)}</dd>
                    </div>
                    <div>
                      <dt>Alert limit</dt>
                      <dd>{stock(p.lowStockLimit, p.unit)}</dd>
                    </div>
                  </dl>
                </Card>
              ))}
              {!items.length && <Empty>
                  {low ? "Nothing is running low." : "No products found."}
                </Empty>}
            </div>
            <Pagination
              offset={offset}
              setOffset={setOffset}
              count={items.length}
            />
          </>
        )}
      </Data>
      {edit && <AdjustStock record={edit} onClose={() => setEdit(null)} />}
    </>
  );
}
function AdjustStock({
  record,
  onClose,
}: {
  record: any;
  onClose: () => void;
}) {
  const [delta, setDelta] = useState("");
  const [reason, setReason] = useState("");
  const [key, setKey] = useState(newKey);
  const { busy, run } = useAction();
  return (
    <Modal title={`Update inventory: ${record.name}`} onClose={onClose}>
      <p className="muted">Available: {stock(record.available, record.unit)}</p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            await run(
              () =>
                api.post(
                  `/admin/inventory/${record.productId}/adjust`,
                  { delta: toStock(delta, record.unit), reason },
                  key,
                ),
              "Inventory updated",
            )
          )
            onClose();
        }}
      >
        <Field
          label={`Change (${unitLabel(record.unit)})`}
          hint="Write 5 to add 5, or -5 to take 5 away."
        >
          <input
            aria-label={`Change (${unitLabel(record.unit)})`}
            required
            type="number"
            step={record.unit === "piece" ? 1 : 0.001}
            value={delta}
            onChange={(e) => {
              setDelta(e.target.value);
              setKey(newKey());
            }}
          />
        </Field>
        <Field label="Reason">
          <textarea
            aria-label="Reason"
            required
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setKey(newKey());
            }}
          />
        </Field>
        <div className="actions">
          <Button tone="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy || !Number(delta)}>
            {busy ? "Saving…" : "Save inventory"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
export function StockAlerts() {
  const [open, setOpen] = useState(true);
  const [offset, setOffset] = useState(0);
  const { busy, run } = useAction();
  return (
    <>
      <Head title="Low inventory alerts" back="/admin/stock-alerts" />
      <Switch
        label="Open alerts"
        checked={open}
        onChange={(v) => {
          setOpen(v);
          setOffset(0);
        }}
      />
      <Data
        path={`/admin/stock-alerts${qs({ open: String(open), offset, limit: 50 })}`}
      >
        {(items: any[]) => (
          <>
            <div className="resource-list">
              {items.map((a) => (
                <Card key={a.id}>
                  <div className="row-between">
                    <ProductPhoto src={a.image} />
                    <div className="grow">
                      <A
                        to={`/admin/products/${a.productId}`}
                        className="item-title"
                      >
                        {a.name}
                      </A>
                      <p>
                        {stock(a.availableAtTrigger, a.unit)} remaining · limit{" "}
                        {stock(a.limitAtTrigger, a.unit)}
                      </p>
                      <p className="muted">{dateTime(a.triggeredAt)}</p>
                      <Badge tone={a.resolvedAt ? "success" : "danger"}>
                        {a.resolvedAt ? "Restocked" : "Low inventory"}
                      </Badge>
                    </div>
                    {!a.acknowledgedAt ? (
                      <Button
                        tone="quiet"
                        disabled={busy}
                        onClick={() =>
                          run(
                            () =>
                              api.post(
                                `/admin/stock-alerts/${a.id}/acknowledge`,
                              ),
                            "Marked seen",
                          )
                        }
                      >
                        Mark seen
                      </Button>
                    ) : (
                      <Badge>Seen</Badge>
                    )}
                  </div>
                </Card>
              ))}
              {!items.length && <Empty>No alerts.</Empty>}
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
