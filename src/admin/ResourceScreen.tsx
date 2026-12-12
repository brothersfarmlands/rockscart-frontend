import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { api, qs, request } from "./api";
import { money, dateTime } from "./format";
import { resources, buildResourcePayload, type Resource } from "./resources";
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
  Switch,
  ErrorNote,
  useAction,
} from "./ui";
export function ProductSelector({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (v: string[]) => void;
}) {
  const [q, setQ] = useState("");
  const [offset, setOffset] = useState(0);
  return (
    <div>
      <div className="search-box">
        <Search size={17} />
        <input
          aria-label="Find products"
          placeholder="Find products"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOffset(0);
          }}
        />
      </div>
      <p className="muted">{selected.length} products selected</p>
      <Data path={`/admin/products${qs({ q, offset, limit: 50 })}`}>
        {(items: any[]) => (
          <>
            <div className="product-checks">
              {items.map((p) => (
                <label key={p.id}>
                  <input
                    type="checkbox"
                    checked={selected.includes(p.id)}
                    onChange={(e) =>
                      onChange(
                        e.target.checked
                          ? [...selected, p.id]
                          : selected.filter((id) => id !== p.id),
                      )
                    }
                  />
                  {p.name}
                </label>
              ))}
            </div>
            <Pagination
              offset={offset}
              setOffset={setOffset}
              count={items.length}
            />
          </>
        )}
      </Data>
    </div>
  );
}
export function ResourceEditor({
  resource,
  record,
  onClose,
}: {
  resource: Resource;
  record?: any;
  onClose: () => void;
}) {
  const { busy, run } = useAction();
  const [values, setValues] = useState<Record<string, any>>({});
  const [dirty, setDirty] = useState(new Set<string>());
  const [urls, setUrls] = useState<Record<string, string | null>>({});
  const [ready, setReady] = useState(!resource.detail || !record);
  const [loadError, setLoadError] = useState<unknown>(null);
  useEffect(() => {
    let live = true;
    async function setup() {
      const data =
        resource.detail && record
          ? await api.get(`${resource.path}/${record[resource.idKey || "id"]}`)
          : record || {};
      if (!live) return;
      const next: Record<string, any> = {};
      for (const f of resource.fields) {
        let v =
          data[f.key] ??
          f.default ??
          (f.kind === "boolean" ? false : f.kind === "products" ? [] : "");
        if (f.kind === "money") v = v === "" ? "" : Number(v) / 100;
        if (f.kind === "list") v = Array.isArray(v) ? v.join(", ") : v;
        if (f.kind === "date" && v) {
          const d = new Date(v);
          v = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 16);
        }
        if (f.key === "value" && data.kind === "flat") v = Number(v) / 100;
        if (f.key === "categorySlug") v = data.category || "";
        if (f.key === "productIds")
          v = (data.products || []).map((p: any) => p.id);
        next[f.key] = v;
      }
      setValues(next);
      setUrls({
        imageId: data.image || null,
        bannerId: data.banner || null,
        videoId: data.video || null,
      });
      setReady(true);
    }
    setup().catch((e) => {
      if (live) setLoadError(e);
    });
    return () => {
      live = false;
    };
  }, [record, resource]);
  function set(k: string, v: any) {
    setValues((x) => ({ ...x, [k]: v }));
    setDirty((x) => new Set([...x, k]));
  }
  return (
    <Modal
      title={`${record ? "Edit" : "Add"} ${resource.singular}`}
      onClose={onClose}
    >
      {loadError ? (
        <ErrorNote error={loadError} />
      ) : !ready ? (
        <Empty>Loading…</Empty>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const body = buildResourcePayload(
              resource,
              values,
              Boolean(record),
              dirty,
            );
            const id = record?.[resource.idKey || "id"] ?? values["slug"];
            const path =
              record || resource.update === "PUT"
                ? `${resource.path}/${id}`
                : resource.path;
            if (
              await run(() =>
                request(
                  path,
                  record
                    ? resource.update || "PATCH"
                    : resource.update || "POST",
                  body,
                ),
              )
            )
              onClose();
          }}
        >
          <div className="form-grid">
            {resource.fields.map((f) => (
              <Field
                key={f.key}
                label={f.label}
                {...(f.hint ? { hint: f.hint } : {})}
              >
                {f.kind === "boolean" ? (
                  <Switch
                    label={values[f.key] ? "On" : "Off"}
                    checked={Boolean(values[f.key])}
                    onChange={(v) => set(f.key, v)}
                  />
                ) : f.kind === "media" || f.kind === "video" ? (
                  <MediaPicker
                    purpose={f.purpose || "product"}
                    value={values[f.key] || null}
                    url={urls[f.key] || null}
                    video={f.kind === "video"}
                    allowClear={!f.required}
                    onChange={(id, url) => {
                      set(f.key, id);
                      setUrls((x) => ({ ...x, [f.key]: url }));
                    }}
                  />
                ) : f.kind === "products" ? (
                  <ProductSelector
                    selected={values[f.key] || []}
                    onChange={(v) => set(f.key, v)}
                  />
                ) : f.kind === "select" ? (
                  f.key === "categorySlug" ? (
                    <Data path="/admin/categories">
                      {(cats: any[]) => (
                        <select
                          aria-label={f.label}
                          value={values[f.key] || ""}
                          onChange={(e) => set(f.key, e.target.value)}
                        >
                          <option value="">None</option>
                          {cats.map((c) => (
                            <option key={c.id} value={c.slug}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </Data>
                  ) : (
                    <select
                      aria-label={f.label}
                      value={values[f.key] || ""}
                      disabled={Boolean(record && f.immutable)}
                      onChange={(e) => set(f.key, e.target.value)}
                    >
                      {f.nullable && <option value="">None</option>}
                      {f.options?.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  )
                ) : f.kind === "area" ? (
                  <textarea
                    aria-label={f.label}
                    required={f.required}
                    rows={f.key === "body" ? 12 : 4}
                    value={values[f.key] ?? ""}
                    onChange={(e) => set(f.key, e.target.value)}
                  />
                ) : (
                  <input
                    aria-label={f.label}
                    type={
                      f.kind === "date"
                        ? "datetime-local"
                        : f.kind === "money" || f.kind === "number"
                          ? "number"
                          : "text"
                    }
                    {...(f.min !== undefined ? { min: f.min } : {})}
                    {...(f.max !== undefined ? { max: f.max } : {})}
                    step={
                      f.kind === "money" ||
                      (f.key === "value" && values["kind"] === "flat")
                        ? "0.01"
                        : "1"
                    }
                    required={f.required}
                    disabled={Boolean(record && f.immutable)}
                    value={values[f.key] ?? ""}
                    onChange={(e) => set(f.key, e.target.value)}
                  />
                )}
              </Field>
            ))}
          </div>
          <div className="actions">
            <Button tone="quiet" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
function Subcategories({ category }: { category: any }) {
  const [edit, setEdit] = useState<any>(undefined);
  const r: Resource = {
    title: "Sub-categories",
    singular: "sub-category",
    path: `/admin/categories/${category.id}/subcategories`,
    nameKey: "name",
    fields: [
      { key: "name", label: "Name", required: true },
      { key: "slug", label: "URL name", required: true, immutable: true },
      { key: "sortOrder", label: "Display order", kind: "number", default: 0 },
      {
        key: "active",
        label: "Visible to customers",
        kind: "boolean",
        default: true,
      },
    ],
  };
  return (
    <div className="sub-list">
      <div className="row-between">
        <h3>Sub-categories</h3>
        <Button tone="quiet" onClick={() => setEdit(null)}>
          <Plus size={16} />
          Add
        </Button>
      </div>
      {category.subcategories.map((s: any) => (
        <div className="sub-row" key={s.id}>
          <div>
            <strong>{s.name}</strong>
            <small>
              {s.productCount} products · {s.active ? "On" : "Off"}
            </small>
          </div>
          <Button tone="quiet" onClick={() => setEdit(s)}>
            Edit
          </Button>
          <Confirm
            onConfirm={() => api.delete(`/admin/subcategories/${s.id}`)}
          />
        </div>
      ))}
      {edit !== undefined && (
        <ResourceEditor
          resource={edit ? { ...r, path: "/admin/subcategories" } : r}
          record={edit}
          onClose={() => setEdit(undefined)}
        />
      )}
    </div>
  );
}
export function ResourceScreen({ kind }: { kind: string }) {
  const resource = resources[kind];
  const [edit, setEdit] = useState<any>(undefined);
  const [q, setQ] = useState("");
  if (!resource) return <Empty>Page not found.</Empty>;
  return (
    <>
      <Head title={resource.title}>
        <Button onClick={() => setEdit(null)}>
          <Plus size={17} />
          Add {resource.singular}
        </Button>
      </Head>
      <div className="search-box">
        <Search size={17} />
        <input
          aria-label={`Search ${resource.title}`}
          placeholder={`Search ${resource.title.toLowerCase()}`}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <Data path={resource.path}>
        {(data) => {
          const items: any[] = resource.collectionKey
            ? data[resource.collectionKey]
            : data;
          const filtered = items.filter((x) =>
            String(x[resource.nameKey]).toLowerCase().includes(q.toLowerCase()),
          );
          return (
            <div className="resource-list">
              {!filtered.length && (
                <Empty>No {resource.title.toLowerCase()} found.</Empty>
              )}
              {filtered.map((x) => (
                <Card key={x[resource.idKey || "id"]}>
                  <div className="resource-top">
                    {x.image && (
                      <img
                        src={x.image}
                        alt={x.title || x.name}
                        className="resource-image"
                      />
                    )}
                    <div className="grow">
                      <h2>{x[resource.nameKey]}</h2>
                      {resource.descriptionKey && (
                        <p className="muted pre-wrap">
                          {x[resource.descriptionKey]}
                        </p>
                      )}
                      <div className="meta-line">
                        {"active" in x && (
                          <Badge tone={x.active ? "success" : "neutral"}>
                            {x.active ? "On" : "Off"}
                          </Badge>
                        )}
                        {"published" in x && (
                          <Badge>{x.published ? "Published" : "Draft"}</Badge>
                        )}
                        {kind === "categories" && (
                          <span>{x.productCount} products</span>
                        )}
                        {kind === "variety-groups" && (
                          <span>{x.products.length} products</span>
                        )}
                        {kind === "coupons" && (
                          <span>
                            {x.kind === "flat" ? money(x.value) : `${x.value}%`}{" "}
                            · {x.used} uses
                          </span>
                        )}
                        {x.updatedAt && <span>{dateTime(x.updatedAt)}</span>}
                      </div>
                    </div>
                    <div className="actions">
                      <Button tone="quiet" onClick={() => setEdit(x)}>
                        Edit
                      </Button>
                      <Confirm
                        onConfirm={() =>
                          api.delete(
                            `${resource.path}/${x[resource.idKey || "id"]}`,
                          )
                        }
                      />
                    </div>
                  </div>
                  {kind === "categories" && <Subcategories category={x} />}
                </Card>
              ))}
            </div>
          );
        }}
      </Data>
      {kind === "chatbot-rules" && <ChatTester />}
      {edit !== undefined && (
        <ResourceEditor
          resource={resource}
          record={edit}
          onClose={() => setEdit(undefined)}
        />
      )}
    </>
  );
}
function ChatTester() {
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const { busy, run } = useAction();
  return (
    <Card>
      <h2>Try a customer question</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await run(async () => {
            const r = await api.post("/chat", { message });
            setReply(r.text);
          }, "Answer received");
        }}
      >
        <Field label="Question">
          <input
            aria-label="Question"
            value={message}
            required
            onChange={(e) => setMessage(e.target.value)}
          />
        </Field>
        <Button type="submit" disabled={busy}>
          Ask
        </Button>
      </form>
      {reply && (
        <p className="chat-preview" aria-live="polite">
          {reply}
        </p>
      )}
    </Card>
  );
}
