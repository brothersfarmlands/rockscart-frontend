import { fromIndiaInput } from "./format";
export type FieldKind =
  | "text"
  | "area"
  | "number"
  | "money"
  | "boolean"
  | "list"
  | "select"
  | "date"
  | "media"
  | "video"
  | "products";
export interface FieldDef {
  key: string;
  label: string;
  kind?: FieldKind;
  required?: boolean;
  options?: string[];
  immutable?: boolean;
  nullable?: boolean;
  default?: unknown;
  purpose?: string;
  min?: number;
  max?: number;
  hint?: string;
}
export interface Resource {
  title: string;
  singular: string;
  path: string;
  fields: FieldDef[];
  nameKey: string;
  descriptionKey?: string;
  collectionKey?: string;
  update?: "PATCH" | "PUT";
  idKey?: string;
  detail?: boolean;
}
const active: FieldDef = {
  key: "active",
  label: "Visible to customers",
  kind: "boolean",
  default: true,
};
const sort: FieldDef = {
  key: "sortOrder",
  label: "Display order",
  kind: "number",
  default: 0,
};
const name: FieldDef = { key: "name", label: "Name", required: true };
const slug: FieldDef = {
  key: "slug",
  label: "URL name",
  required: true,
  immutable: true,
  hint: "Lowercase letters, numbers and hyphens.",
};
const tone: FieldDef = {
  key: "tone",
  label: "Colour",
  kind: "select",
  options: ["brand", "sun", "leaf"],
  default: "brand",
};
const dates: FieldDef[] = [
  { key: "startsAt", label: "Starts at", kind: "date", nullable: true },
  { key: "endsAt", label: "Ends at", kind: "date", nullable: true },
];
export const resources: Record<string, Resource> = {
  categories: {
    title: "Categories",
    singular: "category",
    path: "/admin/categories",
    nameKey: "name",
    descriptionKey: "tagline",
    fields: [
      name,
      slug,
      { key: "tagline", label: "Tagline" },
      tone,
      {
        key: "imageId",
        label: "Category picture",
        kind: "media",
        purpose: "category",
        nullable: true,
      },
      {
        key: "bannerId",
        label: "Category banner",
        kind: "media",
        purpose: "category",
        nullable: true,
      },
      sort,
      active,
    ],
  },
  "variety-groups": {
    title: "Product varieties",
    singular: "variety",
    path: "/admin/variety-groups",
    nameKey: "name",
    fields: [
      name,
      { key: "productIds", label: "Products in this variety", kind: "products" },
    ],
  },
  coupons: {
    title: "Coupons",
    singular: "coupon",
    path: "/admin/coupons",
    nameKey: "code",
    descriptionKey: "title",
    fields: [
      { key: "code", label: "Coupon code", required: true, immutable: true },
      { key: "title", label: "Title", required: true },
      { key: "description", label: "Description", kind: "area" },
      {
        key: "kind",
        label: "Discount type",
        kind: "select",
        options: ["flat", "percent"],
        default: "flat",
        immutable: true,
      },
      {
        key: "value",
        label: "Discount (₹ or %)",
        kind: "number",
        required: true,
        min: 0.01,
      },
      {
        key: "minOrderPaise",
        label: "Minimum order (₹)",
        kind: "money",
        default: 0,
      },
      {
        key: "maxDiscountPaise",
        label: "Maximum discount (₹)",
        kind: "money",
        nullable: true,
      },
      {
        key: "firstOrderOnly",
        label: "First order only",
        kind: "boolean",
        default: false,
      },
      {
        key: "perCustomerLimit",
        label: "Uses per customer",
        kind: "number",
        nullable: true,
        min: 1,
      },
      {
        key: "totalLimit",
        label: "Total uses",
        kind: "number",
        nullable: true,
        min: 1,
      },
      ...dates,
      active,
    ],
  },
  banners: {
    title: "Banners",
    singular: "banner",
    path: "/admin/banners",
    nameKey: "title",
    descriptionKey: "subtitle",
    fields: [
      { key: "title", label: "Title", required: true },
      { key: "label", label: "Small heading" },
      { key: "subtitle", label: "Subtitle" },
      { key: "cta", label: "Button text" },
      {
        key: "imageId",
        label: "Picture / video cover",
        kind: "media",
        purpose: "banner",
        required: true,
      },
      {
        key: "videoId",
        label: "Video",
        kind: "video",
        purpose: "banner",
        nullable: true,
      },
      {
        key: "categorySlug",
        label: "Category link",
        kind: "select",
        nullable: true,
      },
      {
        key: "placement",
        label: "Where to show",
        kind: "select",
        options: ["home", "deals", "both"],
        default: "both",
      },
      tone,
      sort,
      ...dates,
      active,
    ],
  },
  "chatbot-rules": {
    title: "Chatbot replies",
    singular: "chatbot reply",
    path: "/admin/chatbot-rules",
    nameKey: "topic",
    descriptionKey: "reply",
    collectionKey: "rules",
    fields: [
      { key: "topic", label: "Topic", required: true },
      {
        key: "matchTerms",
        label: "Customer words (comma separated)",
        kind: "list",
        required: true,
      },
      {
        key: "reply",
        label: "Reply",
        kind: "area",
        required: true,
        hint: "Live values: {delivery_fee}, {free_delivery_min}, {add_items_minutes}, {coupons}, {support_hours}",
      },
      {
        key: "action",
        label: "Linked screen",
        kind: "select",
        options: [
          "help",
          "orders",
          "deals",
          "payments",
          "addresses",
          "notifications",
          "order_status",
        ],
        nullable: true,
      },
      {
        key: "priority",
        label: "Priority",
        kind: "number",
        min: -100,
        max: 1000,
        default: 50,
      },
      active,
    ],
  },
  pages: {
    title: "App pages",
    singular: "page",
    path: "/admin/pages",
    nameKey: "title",
    descriptionKey: "slug",
    idKey: "slug",
    update: "PUT",
    detail: true,
    fields: [
      slug,
      { key: "title", label: "Title", required: true },
      { key: "body", label: "Page text", kind: "area", required: true },
      { key: "published", label: "Published", kind: "boolean", default: false },
    ],
  },
};
export function buildResourcePayload(
  resource: Resource,
  values: Record<string, any>,
  editing: boolean,
  dirty: Set<string>,
) {
  const body: Record<string, unknown> = {};
  for (const f of resource.fields) {
    if (editing && f.immutable) continue;
    if (resource.update === "PUT" && f.key === "slug") continue;
    if (
      (f.kind === "media" || f.kind === "video") &&
      editing &&
      !dirty.has(f.key)
    )
      continue;
    let v = values[f.key];
    if (f.kind === "boolean") v = Boolean(v);
    else if (f.kind === "money")
      v = v === "" || v == null ? null : Math.round(Number(v) * 100);
    else if (f.kind === "number") v = v === "" || v == null ? null : Number(v);
    else if (f.kind === "list")
      v = String(v || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    else if (f.kind === "date") v = v ? fromIndiaInput(String(v).slice(0, 16)) : null;
    else if (v === "") v = f.nullable ? null : "";
    if (
      v === undefined ||
      ((f.kind === "media" || f.kind === "video") && v === null && !f.nullable)
    )
      continue;
    body[f.key] = v;
  }
  if (
    resource.path === "/admin/coupons" &&
    values["kind"] === "flat" &&
    body["value"] != null
  )
    body["value"] = Math.round(Number(body["value"]) * 100);
  return body;
}
