import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
  Package,
} from "lucide-react";
import { api, qs } from "./api";
import { imageOf } from "./menu";
import { statusLabel, type Charge } from "./format";
export function Button({
  tone = "primary",
  children,
  className = "",
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "quiet" | "danger";
  children: ReactNode;
}) {
  return (
    <button type="button" {...p} className={`btn btn-${tone} ${className}`}>
      {children}
    </button>
  );
}
export function A({
  to,
  children,
  className = "",
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      activeOptions={{ exact: true, includeSearch: false }}
      className={className}
    >
      {children}
    </Link>
  );
}
export function Head({
  title,
  children,
  back,
}: {
  title: string;
  children?: ReactNode;
  back?: string;
}) {
  const image = imageOf(useLocation({ select: (s) => s.pathname }));
  return (
    <div className="page-head">
      {image && !back && <img src={image} alt="" className="page-image" />}
      <div className="grow">
        {back && (
          <A to={back} className="back-link">
            <ChevronLeft size={16} />
            Back
          </A>
        )}
        <h1>{title}</h1>
      </div>
      <div className="head-actions">{children}</div>
    </div>
  );
}
export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`panel ${className}`}>{children}</div>;
}
export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
export function Status({ value }: { value: string }) {
  return (
    <Badge
      tone={
        value === "cancelled"
          ? "danger"
          : value === "delivered"
            ? "success"
            : value === "out_for_delivery"
              ? "sun"
              : "neutral"
      }
    >
      {statusLabel(value)}
    </Badge>
  );
}
export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  const id = useId();
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
export function Switch({
  label,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="switch-label">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}
/** A product's picture beside its name in a list. */
export function ProductPhoto({ src }: { src: string | null }) {
  return (
    <span className="product-photo">
      {src ? <img src={src} alt="" loading="lazy" /> : <Package size={24} />}
    </span>
  );
}
export function Empty({
  children = "Nothing here yet.",
}: {
  children?: ReactNode;
}) {
  return <div className="empty">{children}</div>;
}
export function ErrorNote({
  error,
  retry,
}: {
  error: unknown;
  retry?: () => void;
}) {
  return (
    <div role="alert" className="error-note">
      <p>{error instanceof Error ? error.message : "Something went wrong."}</p>
      {retry && (
        <Button tone="quiet" onClick={retry}>
          <RefreshCw size={16} />
          Try again
        </Button>
      )}
    </div>
  );
}
/** `every`: ask again after this many milliseconds, for screens that must stay up to date by themselves. */
export function Data({
  path,
  every,
  children,
}: {
  path: string;
  every?: number;
  children: (data: any) => ReactNode;
}) {
  const q = useQuery({
    queryKey: [path],
    queryFn: () => api.get(path),
    refetchInterval: every,
  });
  if (q.isPending)
    return (
      <div className="loading" role="status">
        <LoaderCircle size={20} className="spin" />
        Loading…
      </div>
    );
  if (q.data === undefined)
    return <ErrorNote error={q.error} retry={() => q.refetch()} />;
  return <>{children(q.data)}</>;
}
export function useAction() {
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  async function run(fn: () => Promise<unknown>, message = "Saved") {
    if (busy) return false;
    setBusy(true);
    try {
      await fn();
      await qc.invalidateQueries();
      toast.success(message);
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to save.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { busy, run };
}
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    const old = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const items = ref.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href]",
        );
        if (!items?.length) return;
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      if (old instanceof HTMLElement) old.focus();
    };
  }, [onClose]);
  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        ref={ref}
      >
        <div className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <Button tone="quiet" aria-label="Close dialog" onClick={onClose}>
            <X size={20} />
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}
export function Confirm({
  label = "Delete",
  text = "This cannot be undone.",
  icon = true,
  onConfirm,
}: {
  label?: string;
  text?: string;
  icon?: boolean;
  onConfirm: () => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const { busy, run } = useAction();
  return (
    <>
      <Button tone="danger" onClick={() => setOpen(true)}>
        {icon && <Trash2 size={16} />}
        {label}
      </Button>
      {open && (
        <Modal title={`${label}?`} onClose={() => setOpen(false)}>
          <p>{text}</p>
          <div className="actions">
            <Button tone="quiet" onClick={() => setOpen(false)}>
              Keep
            </Button>
            <Button
              tone="danger"
              disabled={busy}
              onClick={async () => {
                if (
                  await run(
                    onConfirm,
                    label === "Delete" ? "Deleted" : "Updated",
                  )
                )
                  setOpen(false);
              }}
            >
              {busy ? "Saving…" : label}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function Pagination({
  offset,
  setOffset,
  count,
  size = 50,
}: {
  offset: number;
  setOffset: (n: number) => void;
  count: number;
  size?: number;
}) {
  return (
    <div className="pagination">
      <Button
        tone="quiet"
        disabled={offset === 0}
        onClick={() => setOffset(Math.max(0, offset - size))}
      >
        <ChevronLeft size={16} />
        Previous
      </Button>
      <span>
        {offset + 1}–{offset + count}
      </span>
      <Button
        tone="quiet"
        disabled={count < size}
        onClick={() => setOffset(offset + size)}
      >
        Next
        <ChevronRight size={16} />
      </Button>
    </div>
  );
}
export function MediaPicker({
  purpose,
  value,
  url,
  onChange,
  video = false,
  allowClear = true,
}: {
  purpose: string;
  value: string | null;
  url?: string | null;
  onChange: (id: string | null, url: string | null) => void;
  video?: boolean;
  allowClear?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const { busy, run } = useAction();
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="media-picker">
      {url &&
        (video ? (
          <video src={url} muted preload="metadata" />
        ) : (
          <img src={url} alt="Selected picture" />
        ))}
      <div className="actions">
        <Button tone="quiet" onClick={() => setOpen(true)}>
          <Plus size={16} />
          {video ? "Choose video" : "Choose picture"}
        </Button>
        {value && allowClear && (
          <Button
            tone="quiet"
            aria-label="Remove media"
            onClick={() => onChange(null, null)}
          >
            <X size={16} />
          </Button>
        )}
      </div>
      {open && (
        <Modal
          title={video ? "Banner videos" : "Pictures"}
          onClose={() => setOpen(false)}
        >
          <input
            hidden
            type="file"
            accept={video ? "video/mp4" : "image/jpeg,image/png,image/webp"}
            ref={input}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const limit = (video ? 40 : 5) * 1024 * 1024;
              if (file.size > limit) {
                toast.error(`File must be ${video ? 40 : 5} MB or smaller.`);
                return;
              }
              const form = new FormData();
              form.append("purpose", purpose);
              form.append("file", file);
              await run(async () => {
                const m = await api.post("/admin/media", form);
                onChange(m.id, m.url);
                setOpen(false);
              }, "Uploaded");
            }}
          />
          <Button disabled={busy} onClick={() => input.current?.click()}>
            <Upload size={16} />
            {busy ? "Uploading…" : "Upload new"}
          </Button>
          <Data path={`/admin/media${qs({ purpose, limit: 50, offset })}`}>
            {(items: any[]) => {
              const filtered = items.filter((m) =>
                video
                  ? m.mimeType === "video/mp4"
                  : m.mimeType.startsWith("image/"),
              );
              return (
                <>
                  <div className="media-grid">
                    {filtered.map((m) => (
                      <Button
                        tone="quiet"
                        key={m.id}
                        aria-label={`Select ${m.id}`}
                        onClick={() => {
                          onChange(m.id, m.url);
                          setOpen(false);
                        }}
                      >
                        {video ? (
                          <video src={m.url} muted preload="metadata" />
                        ) : (
                          <img
                            src={m.url}
                            alt="Uploaded picture"
                            loading="lazy"
                          />
                        )}
                        {value === m.id && <Check size={18} />}
                      </Button>
                    ))}
                  </div>
                  {!filtered.length && <Empty>No matching uploads.</Empty>}
                  <Pagination
                    offset={offset}
                    setOffset={setOffset}
                    count={items.length}
                  />
                </>
              );
            }}
          </Data>
        </Modal>
      )}
    </div>
  );
}
export interface ChargeRow {
  name: string;
  amount: string;
}
export const chargeRows = (list: Charge[] = []): ChargeRow[] =>
  list.map((c) => ({ name: c.name, amount: String(c.amountPaise / 100) }));
/** What the rows mean, without lines that have no name. */
export const rowCharges = (rows: ChargeRow[]): Charge[] =>
  rows
    .filter((r) => r.name.trim())
    .map((r) => ({
      name: r.name.trim(),
      amountPaise: Math.round(Number(r.amount || 0) * 100),
    }));
/** Named amounts that can be added, changed and removed. */
export function ChargesEditor({
  rows,
  onChange,
  addLabel,
}: {
  rows: ChargeRow[];
  onChange: (rows: ChargeRow[]) => void;
  addLabel: string;
}) {
  const set = (i: number, change: Partial<ChargeRow>) =>
    onChange(rows.map((r, n) => (n === i ? { ...r, ...change } : r)));
  return (
    <div className="charges-editor">
      {rows.map((r, i) => (
        <div className="charge-row" key={i}>
          <input
            aria-label={`Charge ${i + 1} name`}
            placeholder="Name"
            required
            maxLength={40}
            value={r.name}
            onChange={(e) => set(i, { name: e.target.value })}
          />
          <span aria-hidden>₹</span>
          <input
            aria-label={`Charge ${i + 1} amount (₹)`}
            type="number"
            inputMode="decimal"
            required
            min="0"
            step="0.01"
            value={r.amount}
            onChange={(e) => set(i, { amount: e.target.value })}
          />
          <Button
            tone="quiet"
            aria-label={`Remove ${r.name || "charge"}`}
            onClick={() => onChange(rows.filter((_, n) => n !== i))}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      ))}
      {rows.length < 10 && (
        <Button
          tone="quiet"
          onClick={() => onChange([...rows, { name: "", amount: "" }])}
        >
          <Plus size={16} />
          {addLabel}
        </Button>
      )}
    </div>
  );
}
