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
import overview from "../assets/admin/overview.webp";
import orders from "../assets/admin/orders.webp";
import refunds from "../assets/admin/refunds.webp";
import products from "../assets/admin/products.webp";
import inventory from "../assets/admin/inventory.webp";
import categories from "../assets/admin/categories.webp";
import varieties from "../assets/admin/varieties.webp";
import customers from "../assets/admin/customers.webp";
import coupons from "../assets/admin/coupons.webp";
import banners from "../assets/admin/banners.webp";
import areas from "../assets/admin/areas.webp";
import pricing from "../assets/admin/pricing.webp";
import staff from "../assets/admin/staff.webp";
import reports from "../assets/admin/reports.webp";
import settings from "../assets/admin/settings.webp";
import pages from "../assets/admin/pages.webp";
import chatbot from "../assets/admin/chatbot.webp";
import history from "../assets/admin/history.webp";
export interface Section {
  /** The page the menu item opens. */
  path: string;
  name: string;
  /** A shorter name for the bar at the bottom of a phone. */
  short?: string;
  icon: LucideIcon;
  /** The picture in the menu and beside the page title. */
  image: string;
  /** Related pages, shown as tabs at the top. The first one is `path`. */
  tabs?: { path: string; name: string; image: string }[];
}
export const sections: Section[] = [
  { path: "/admin", name: "Overview", short: "Home", icon: House, image: overview },
  {
    path: "/admin/orders",
    name: "Orders",
    icon: ClipboardList,
    image: orders,
    tabs: [
      { path: "/admin/orders", name: "Orders", image: orders },
      { path: "/admin/refunds", name: "Refunds", image: refunds },
    ],
  },
  {
    path: "/admin/products",
    name: "Products and inventory",
    short: "Products",
    icon: Boxes,
    image: products,
    tabs: [
      { path: "/admin/products", name: "Products", image: products },
      { path: "/admin/inventory", name: "Inventory", image: inventory },
      { path: "/admin/categories", name: "Categories", image: categories },
      { path: "/admin/variety-groups", name: "Product varieties", image: varieties },
    ],
  },
  { path: "/admin/customers", name: "Customers", icon: Users, image: customers },
  {
    path: "/admin/coupons",
    name: "Offers",
    icon: Tag,
    image: coupons,
    tabs: [
      { path: "/admin/coupons", name: "Coupons", image: coupons },
      { path: "/admin/banners", name: "Banners", image: banners },
    ],
  },
  {
    path: "/admin/areas",
    name: "Delivery",
    icon: MapPin,
    image: areas,
    tabs: [
      { path: "/admin/areas", name: "Delivery areas", image: areas },
      { path: "/admin/area-requests", name: "Area requests", image: customers },
      { path: "/admin/pricing", name: "Fees and charges", image: pricing },
    ],
  },
  {
    path: "/admin/packers",
    name: "Packers and riders",
    icon: Bike,
    image: staff,
    tabs: [
      { path: "/admin/packers", name: "Packers", image: products },
      { path: "/admin/riders", name: "Riders", image: staff },
    ],
  },
  { path: "/admin/reports", name: "Sales reports", icon: ChartNoAxesCombined, image: reports },
  {
    path: "/admin/settings",
    name: "Settings",
    icon: Settings,
    image: settings,
    tabs: [
      { path: "/admin/settings", name: "Store details", image: settings },
      { path: "/admin/pages", name: "App pages", image: pages },
      { path: "/admin/chatbot-rules", name: "Chatbot replies", image: chatbot },
      { path: "/admin/history", name: "Activity log", image: history },
    ],
  },
];
/** The first four sit in the bar at the bottom of a phone; the rest are under More. */
export const quick = sections.slice(0, 4);
/** Pages reached from inside another page, and the tab they belong to. */
const inside: Record<string, string> = {
  "/admin/stock-alerts": "/admin/inventory",
};
/** The picture beside the title of a menu item's own page or one of its tabs. */
export function imageOf(path: string) {
  const place = placeOf(path);
  if (place?.tab) return place.onTab ? place.tab.image : null;
  return place?.section.path === path ? place.section.image : null;
}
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
