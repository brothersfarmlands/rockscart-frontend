import {
  Bike,
  Boxes,
  ChartNoAxesCombined,
  ClipboardList,
  House,
  type LucideIcon,
  MapPin,
  Settings,
  Tag,
  Users,
} from "lucide-react";
export interface Section {
  /** The page the menu item opens. */
  path: string;
  name: string;
  /** A shorter name for the bar at the bottom of a phone. */
  short?: string;
  icon: LucideIcon;
  /** Related pages, shown as tabs at the top. The first one is `path`. */
  tabs?: { path: string; name: string }[];
}
export const sections: Section[] = [
  { path: "/admin", name: "Overview", short: "Home", icon: House },
  {
    path: "/admin/orders",
    name: "Orders",
    icon: ClipboardList,
    tabs: [
      { path: "/admin/orders", name: "Orders" },
      { path: "/admin/refunds", name: "Refunds" },
    ],
  },
  {
    path: "/admin/products",
    name: "Products and inventory",
    short: "Products",
    icon: Boxes,
    tabs: [
      { path: "/admin/products", name: "Products" },
      { path: "/admin/inventory", name: "Inventory" },
      { path: "/admin/categories", name: "Categories" },
      { path: "/admin/variety-groups", name: "Product varieties" },
    ],
  },
  { path: "/admin/customers", name: "Customers", icon: Users },
  {
    path: "/admin/coupons",
    name: "Offers",
    icon: Tag,
    tabs: [
      { path: "/admin/coupons", name: "Coupons" },
      { path: "/admin/banners", name: "Banners" },
    ],
  },
  {
    path: "/admin/areas",
    name: "Delivery",
    icon: MapPin,
    tabs: [
      { path: "/admin/areas", name: "Delivery areas" },
      { path: "/admin/pricing", name: "Fees and charges" },
    ],
  },
  { path: "/admin/staff", name: "Packers and riders", icon: Bike },
  { path: "/admin/reports", name: "Sales reports", icon: ChartNoAxesCombined },
  {
    path: "/admin/settings",
    name: "Settings",
    icon: Settings,
    tabs: [
      { path: "/admin/settings", name: "Store details" },
      { path: "/admin/pages", name: "App pages" },
      { path: "/admin/chatbot-rules", name: "Chatbot replies" },
      { path: "/admin/history", name: "Activity log" },
    ],
  },
];
/** The first four sit in the bar at the bottom of a phone; the rest are under More. */
export const quick = sections.slice(0, 4);
/** Pages reached from inside another page, and the tab they belong to. */
const inside: Record<string, string> = {
  "/admin/stock-alerts": "/admin/inventory",
};
/** The menu item and tab for a page, such as an order opened from the list of orders. */
export function placeOf(path: string) {
  const page = Object.keys(inside).find((p) => path.startsWith(p));
  const at = page ? inside[page]! : path;
  const under = (p: string) =>
    at === p || (p !== "/admin" && at.startsWith(`${p}/`));
  for (const section of sections) {
    const tab = section.tabs?.find((t) => under(t.path));
    if (tab || under(section.path)) return { section, tab, onTab: tab?.path === at };
  }
  return null;
}
