import { adminAddress } from "../adminHost";
import { useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Plus, Search, Trash2 } from "lucide-react";
import { api, qs } from "./api";
import {
  money,
  fromPaise,
  toPaise,
  fromStock,
  toStock,
  stock,
  unitLabel,
  slugify,
  splitList,
  newPackPayload,
} from "./format";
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
  MediaPicker,
  Modal,
  Pagination,
  ProductPhoto,
  Switch,
  useAction,
} from "./ui";
export function Products() {
  const [q, setQ] = useState("");
  const [offset, setOffset] = useState(0);
  return (
    <>
      <Head title="Products">
        <A to="/admin/products/new" className="btn btn-primary">
          <Plus size={17} />
          Add product
        </A>
      </Head>
      <div className="search-box">
        <Search size={17} />
        <input
          aria-label="Search products"
          placeholder="Search English or Hindi name"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOffset(0);
          }}
        />
      </div>
      <Data path={`/admin/products${qs({ q, offset, limit: 50 })}`}>
        {(items: any[]) => (
          <>
            <div className="resource-list">
              {items.map((p) => (
                <Card key={p.id}>
                  <div className="row-between">
                    <ProductPhoto src={p.image} />
                    <div className="grow">
                      <A to={`/admin/products/${p.id}`} className="item-title">
                        {p.name}
                      </A>
                      <p className="muted">
                        {p.localName} · {p.category}
                      </p>
                      <div className="meta-line">
                        <Badge tone={p.active ? "success" : "neutral"}>
                          {p.active ? "On" : "Off"}
                        </Badge>
                        <Badge tone={p.isLowStock ? "danger" : "neutral"}>
                          {stock(p.available, p.stockUnit)} available
                        </Badge>
                      </div>
                    </div>
                    <A to={`/admin/products/${p.id}`} className="btn btn-quiet">
                      Edit
                    </A>
                  </div>
                  <div className="pack-summary">
                    {(p.variants || []).map((v: any) => (
                      <span key={v.id}>
                        {v.label} · {money(v.pricePaise)} {!v.active && "· Off"}
                      </span>
                    ))}
                  </div>
                </Card>
              ))}
              {!items.length && <Empty>No products found.</Empty>}
            </div>
            <Pagination
              count={items.length}
              offset={offset}
              setOffset={setOffset}
            />
          </>
        )}
      </Data>
    </>
  );
}
export function ProductPage() {
  const path = useLocation({ select: (s) => s.pathname });
  const id = path.split("/").at(-1) || "";
  return id === "new" ? (
    <ProductEditor key="new" />
  ) : (
    <Data path={`/admin/products/${id}`}>
      {(p) => <ProductEditor key={p.updatedAt} record={p} />}
    </Data>
  );
}
interface Pack {
  id?: string;
  label: string;
  stockUsage: number;
  pricePaise: number;
  mrpPaise: number;
  active?: boolean;
  sortOrder?: number;
}
function ProductEditor({ record }: { record?: any }) {
  const [name, setName] = useState(record?.name || "");
  const [slug, setSlug] = useState(record?.slug || "");
  const [local, setLocal] = useState(record?.localName || "");
  const [category, setCategory] = useState(record?.category || "");
  const [sub, setSub] = useState(record?.subcategory || "");
  const [description, setDescription] = useState(record?.description || "");
  const [origin, setOrigin] = useState(record?.origin || "");
  const [shelf, setShelf] = useState(record?.shelfLife || "");
  const [keywords, setKeywords] = useState((record?.keywords || []).join(", "));
  const [tags, setTags] = useState((record?.tags || []).join(", "));
  const [rating, setRating] = useState(record?.rating || 0);
  const [sort, setSort] = useState(record?.sortOrder || 0);
  const [unit, setUnit] = useState(record?.stockUnit || "g");
  const [threshold, setThreshold] = useState(
    fromStock(record?.lowStockLimit, unit),
  );
  const [opening, setOpening] = useState(0);
  const [group, setGroup] = useState(record?.varietyGroup || "");
  const [active, setActive] = useState(record?.active ?? true);
  const [images, setImages] = useState<{ id: string; url: string }[]>(
    record?.images || [],
  );
  const [packs, setPacks] = useState<Pack[]>([
    { label: "250 g", stockUsage: 250, pricePaise: 2500, mrpPaise: 3000 },
  ]);
  const [editPack, setEditPack] = useState<Pack | null | undefined>(undefined);
  const { busy, run } = useAction();
  return (
    <>
      <Head
        title={record ? "Edit product" : "New product"}
        back="/admin/products"
      >
        {record && (
          <Confirm
            onConfirm={async () => {
              await api.delete(`/admin/products/${record.id}`);
              window.location.assign(adminAddress("/admin/products"));
            }}
          />
        )}
      </Head>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const common = {
            name,
            localName: local,
            description,
            origin,
            shelfLife: shelf,
            keywords: splitList(keywords),
            tags: splitList(tags),
            rating: Number(rating),
            lowStockLimit: toStock(threshold, unit),
            categorySlug: category,
            subcategorySlug: sub,
            varietyGroup: group.trim() || null,
            imageIds: images.map((i) => i.id),
          };
          const body = record
            ? { ...common, active, sortOrder: Number(sort) }
            : {
                ...common,
                slug,
                stockUnit: unit,
                openingStock: toStock(opening, unit),
                variants: packs.map(newPackPayload),
              };
          if (
            await run(async () => {
              if (record) await api.patch(`/admin/products/${record.id}`, body);
              else {
                const r = await api.post("/admin/products", body);
                window.location.assign(adminAddress(`/admin/products/${r.id}`));
              }
            })
          ) {
          }
        }}
      >
        <div className="detail-grid">
          <div>
            <section className="form-section">
              <h2>Product details</h2>
              <div className="form-grid">
                <Field label="Name">
                  <input
                    aria-label="Name"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!record) setSlug(slugify(e.target.value));
                    }}
                  />
                </Field>
                <Field label="Hindi / local name">
                  <input
                    aria-label="Hindi / local name"
                    value={local}
                    onChange={(e) => setLocal(e.target.value)}
                  />
                </Field>
                <Field label="URL name">
                  <input
                    aria-label="URL name"
                    required
                    pattern="[a-z0-9-]{1,60}"
                    disabled={Boolean(record)}
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                  />
                </Field>
                <Data path="/admin/categories">
                  {(cats: any[]) => (
                    <>
                      <Field label="Category">
                        <select
                          aria-label="Category"
                          required
                          value={category}
                          onChange={(e) => {
                            setCategory(e.target.value);
                            setSub("");
                          }}
                        >
                          <option value="">Choose category</option>
                          {cats.map((c) => (
                            <option key={c.id} value={c.slug}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Sub-category">
                        <select
                          aria-label="Sub-category"
                          required
                          value={sub}
                          onChange={(e) => setSub(e.target.value)}
                        >
                          <option value="">Choose sub-category</option>
                          {(
                            cats.find((c) => c.slug === category)
                              ?.subcategories || []
                          ).map((s: any) => (
                            <option key={s.id} value={s.slug}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </>
                  )}
                </Data>
                <Field label="Origin">
                  <input
                    aria-label="Origin"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                  />
                </Field>
                <Field label="Shelf life">
                  <input
                    aria-label="Shelf life"
                    value={shelf}
                    onChange={(e) => setShelf(e.target.value)}
                  />
                </Field>
                <Field label="Keywords (comma separated)">
                  <input
                    aria-label="Keywords (comma separated)"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                  />
                </Field>
                <Field label="Tags (comma separated)">
                  <input
                    aria-label="Tags (comma separated)"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                  />
                </Field>
                <Field label="Rating">
                  <input
                    aria-label="Rating"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                  />
                </Field>
                <Field label="Product variety">
                  <input
                    aria-label="Product variety"
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                  />
                </Field>
                {record && (
                  <Field label="Display order">
                    <input
                      aria-label="Display order"
                      type="number"
                      value={sort}
                      onChange={(e) => setSort(Number(e.target.value))}
                    />
                  </Field>
                )}
              </div>
              <Field label="Description">
                <textarea
                  aria-label="Description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Field>
            </section>
            <section className="form-section">
              <h2>Pictures</h2>
              <div className="product-images">
                {images.map((i) => (
                  <div key={i.id}>
                    <img src={i.url} alt={name || "Product picture"} />
                    <Button
                      tone="quiet"
                      aria-label="Remove picture"
                      onClick={() =>
                        setImages((v) => v.filter((x) => x.id !== i.id))
                      }
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                ))}
              </div>
              {images.length < 8 && (
                <MediaPicker
                  purpose="product"
                  value={null}
                  onChange={(id, url) => {
                    if (id && url)
                      setImages((v) =>
                        v.some((i) => i.id === id) ? v : [...v, { id, url }],
                      );
                  }}
                />
              )}
            </section>
            <section className="form-section">
              <div className="row-between">
                <h2>Pack sizes</h2>
                <Button tone="quiet" onClick={() => setEditPack(null)}>
                  <Plus size={16} />
                  Add pack
                </Button>
              </div>
              {(record?.variants || packs).map((p: Pack, i: number) => (
                <div className="pack-row" key={p.id || i}>
                  <div>
                    <strong>{p.label}</strong>
                    <p>
                      {money(p.pricePaise)} <s>{money(p.mrpPaise)}</s> ·{" "}
                      {stock(p.stockUsage, unit)} per pack
                    </p>
                  </div>
                  <Button tone="quiet" onClick={() => setEditPack(p)}>
                    Edit
                  </Button>
                  {record ? (
                    <Confirm
                      onConfirm={() => api.delete(`/admin/variants/${p.id}`)}
                    />
                  ) : (
                    packs.length > 1 && (
                      <Button
                        tone="quiet"
                        aria-label="Remove pack"
                        onClick={() =>
                          setPacks((v) => v.filter((_, j) => i !== j))
                        }
                      >
                        <Trash2 size={16} />
                      </Button>
                    )
                  )}
                </div>
              ))}
            </section>
          </div>
          <aside>
            <section className="form-section">
              <h2>Inventory and visibility</h2>
              <Field label="Measured in">
                <select
                  aria-label="Measured in"
                  value={unit}
                  disabled={Boolean(record)}
                  onChange={(e) => setUnit(e.target.value)}
                >
                  <option value="g">Kilograms</option>
                  <option value="ml">Litres</option>
                  <option value="piece">Pieces</option>
                </select>
              </Field>
              <Field label={`Low-inventory limit (${unitLabel(unit)})`}>
                <input
                  aria-label={`Low-inventory limit (${unitLabel(unit)})`}
                  type="number"
                  min="0"
                  step={unit === "piece" ? "1" : "0.001"}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                />
              </Field>
              {record ? (
                <>
                  <dl>
                    <div>
                      <dt>On hand</dt>
                      <dd>{stock(record.stock.onHand, unit)}</dd>
                    </div>
                    <div>
                      <dt>Reserved</dt>
                      <dd>{stock(record.stock.reserved, unit)}</dd>
                    </div>
                    <div>
                      <dt>Available</dt>
                      <dd>{stock(record.stock.available, unit)}</dd>
                    </div>
                  </dl>
                  <A to="/admin/inventory" className="back-link">
                    Update inventory
                  </A>
                  <Switch
                    label="Visible to customers"
                    checked={active}
                    onChange={setActive}
                  />
                </>
              ) : (
                <Field label={`Opening inventory (${unitLabel(unit)})`}>
                  <input
                    aria-label={`Opening inventory (${unitLabel(unit)})`}
                    type="number"
                    min="0"
                    step={unit === "piece" ? "1" : "0.001"}
                    value={opening}
                    onChange={(e) => setOpening(Number(e.target.value))}
                  />
                </Field>
              )}
              <Button type="submit" disabled={busy} className="w-full">
                {busy ? "Saving…" : "Save product"}
              </Button>
            </section>
          </aside>
        </div>
      </form>
      {editPack !== undefined && (
        <PackEditor
          record={editPack}
          unit={unit}
          onClose={() => setEditPack(undefined)}
          onSave={async (b) => {
            if (record) {
              if (editPack?.id)
                await api.patch(`/admin/variants/${editPack.id}`, {
                  label: b.label,
                  pricePaise: b.pricePaise,
                  mrpPaise: b.mrpPaise,
                  active: b.active,
                  sortOrder: b.sortOrder,
                });
              else
                await api.post(`/admin/products/${record.id}/variants`, {
                  label: b.label,
                  stockUsage: b.stockUsage,
                  pricePaise: b.pricePaise,
                  mrpPaise: b.mrpPaise,
                  sortOrder: b.sortOrder,
                });
            } else {
              const index = editPack ? packs.indexOf(editPack) : -1;
              setPacks((v) =>
                index < 0 ? [...v, b] : v.map((p, i) => (i === index ? b : p)),
              );
            }
          }}
        />
      )}
    </>
  );
}
function PackEditor({
  record,
  unit,
  onSave,
  onClose,
}: {
  record: Pack | null;
  unit: string;
  onSave: (p: Pack) => Promise<void>;
  onClose: () => void;
}) {
  const [label, setLabel] = useState(record?.label || "");
  const [price, setPrice] = useState(fromPaise(record?.pricePaise));
  const [mrp, setMrp] = useState(fromPaise(record?.mrpPaise));
  const [usage, setUsage] = useState(fromStock(record?.stockUsage || 1, unit));
  const [active, setActive] = useState(record?.active ?? true);
  const [sort, setSort] = useState(record?.sortOrder || 0);
  const { busy, run } = useAction();
  return (
    <Modal title={record ? "Edit pack" : "Add pack"} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            await run(() =>
              onSave({
                label,
                pricePaise: toPaise(price),
                mrpPaise: toPaise(mrp),
                stockUsage: toStock(usage, unit),
                active,
                sortOrder: sort,
              }),
            )
          )
            onClose();
        }}
      >
        <Field label="Pack label">
          <input
            aria-label="Pack label"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </Field>
        <Field label="Selling price (₹)">
          <input
            aria-label="Selling price (₹)"
            required
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
          />
        </Field>
        <Field label="MRP (₹)">
          <input
            aria-label="MRP (₹)"
            required
            type="number"
            min={price}
            step="0.01"
            value={mrp}
            onChange={(e) => setMrp(Number(e.target.value))}
          />
        </Field>
        <Field label={`Quantity per pack (${unitLabel(unit)})`}>
          <input
            aria-label={`Quantity per pack (${unitLabel(unit)})`}
            disabled={Boolean(record?.id)}
            required
            type="number"
            min={unit === "piece" ? 1 : 0.001}
            step={unit === "piece" ? 1 : 0.001}
            value={usage}
            onChange={(e) => setUsage(Number(e.target.value))}
          />
        </Field>
        <Field label="Display order">
          <input
            aria-label="Display order"
            type="number"
            value={sort}
            onChange={(e) => setSort(Number(e.target.value))}
          />
        </Field>
        {record?.id && (
          <Switch label="Active" checked={active} onChange={setActive} />
        )}
        <div className="actions">
          <Button tone="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save pack"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
