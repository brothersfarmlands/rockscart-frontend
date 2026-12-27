import {
  createRootRoute,
  createRoute,
  createRouter,
  HeadContent,
  Outlet,
} from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { Website } from "./website/Website";
import { DeleteAccountPage, PrivacyPage, TermsPage } from "./website/Legal";
import { Portal } from "./admin/Portal";
import { ResourceScreen } from "./admin/ResourceScreen";
import { Products, ProductPage } from "./admin/Products";
import { Inventory, StockAlerts } from "./admin/Inventory";
import { Orders, OrderPage } from "./admin/Orders";
import { StaffList, StaffPage, Customers, CustomerPage } from "./admin/People";
import {
  Dashboard,
  More,
  Notifications,
  SettingsScreen,
  Reports,
  Refunds,
  History,
} from "./admin/Overview";
import { FeesAndCharges } from "./admin/Fees";
import { AreaRequests, DeliveryAreas } from "./admin/Areas";
import { Deliveries, DeliveryPage } from "./admin/Rider";
import { PackerOrder, PackerOrders } from "./admin/Packer";
import { A } from "./admin/ui";
import { adminAddress, adminRoute, hostPortal } from "./adminHost";
const client = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 10_000, refetchOnWindowFocus: true },
  },
});
const root = createRootRoute({
  component: () => (
    <QueryClientProvider client={client}>
      <HeadContent />
      <Outlet />
      <Toaster richColors position="top-center" />
    </QueryClientProvider>
  ),
  notFoundComponent: () => (
    <main className="access-page">
      <h1>Page not found</h1>
      <A to="/" className="btn btn-primary">
        RocksCart home
      </A>
    </main>
  ),
});
function meta(title: string, description: string, privatePage = false) {
  return {
    meta: [
      { title: `${title} — RocksCart` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} — RocksCart` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(privatePage
        ? [{ name: "robots", content: "noindex, nofollow" }]
        : []),
    ],
  };
}
const home = createRoute({
  getParentRoute: () => root,
  path: "/",
  component: Website,
  head: () =>
    meta(
      "Freshness at your doorstep",
      "Meet RocksCart: fresh vegetables, fruits, pulses, oils and rice. Download the app for Android and iPhone.",
    ),
});
const privacy = createRoute({
  getParentRoute: () => root,
  path: "/privacy",
  component: PrivacyPage,
  head: () => meta("Privacy Policy", "How RocksCart collects, uses and protects your personal data."),
});
const terms = createRoute({
  getParentRoute: () => root,
  path: "/terms",
  component: TermsPage,
  head: () => meta("Terms & Conditions", "The terms for ordering from RocksCart."),
});
const deleteAccount = createRoute({
  getParentRoute: () => root,
  path: "/delete-account",
  component: DeleteAccountPage,
  head: () => meta("Delete your account", "How to delete your RocksCart account and what happens to your data."),
});
const admin = createRoute({
  getParentRoute: () => root,
  path: "/admin",
  component: Portal,
});
const routes = [
  createRoute({
    getParentRoute: () => admin,
    path: "/",
    component: Dashboard,
    head: () =>
      meta(
        "Store overview",
        "RocksCart Super Admin store overview and recent orders.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "login",
    component: Dashboard,
    head: () =>
      meta(
        "Staff sign in",
        "Sign in to the RocksCart Super Admin, Packer or Rider portal.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "more",
    component: More,
    head: () =>
      meta(
        "Store management",
        "RocksCart catalogue, offers and store management.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "notifications",
    component: Notifications,
    head: () =>
      meta(
        "Staff notifications",
        "RocksCart order updates and stock alerts.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "products",
    component: Products,
    head: () =>
      meta(
        "Product catalogue",
        "Manage RocksCart products, pack sizes and prices.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "products/$id",
    component: ProductPage,
    head: () =>
      meta(
        "Product editor",
        "Edit RocksCart product details, pictures, stock limits and pack sizes.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "inventory",
    component: () => <Inventory />,
    head: () =>
      meta(
        "Inventory",
        "Manage RocksCart on-hand stock, reservations and low-stock limits.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "stock-alerts/history",
    component: StockAlerts,
    head: () =>
      meta(
        "Low inventory alerts",
        "When RocksCart products ran low and were restocked.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "stock-alerts",
    component: () => <Inventory low />,
    head: () =>
      meta(
        "Low inventory",
        "Review RocksCart products that are running low.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "orders",
    component: Orders,
    head: () =>
      meta(
        "Order management",
        "Manage RocksCart orders and assign riders.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "orders/$id",
    component: OrderPage,
    head: () =>
      meta(
        "Order details",
        "RocksCart order details, delivery status and delivery proof.",
        true,
      ),
  }),
  ...(["packer", "rider"] as const).flatMap((kind) => [
    createRoute({
      getParentRoute: () => admin,
      path: `${kind}s`,
      component: () => <StaffList kind={kind} />,
      head: () => meta(kind === "packer" ? "Packers" : "Riders", `Manage RocksCart ${kind} accounts.`, true),
    }),
    createRoute({
      getParentRoute: () => admin,
      path: `${kind}s/$id`,
      component: () => <StaffPage kind={kind} />,
      head: () => meta(kind === "packer" ? "Packer details" : "Rider details", `One RocksCart ${kind} and their orders.`, true),
    }),
  ]),
  createRoute({
    getParentRoute: () => admin,
    path: "customers",
    component: Customers,
    head: () =>
      meta("Customer list", "View RocksCart customers and orders.", true),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "customers/$id",
    component: CustomerPage,
    head: () =>
      meta(
        "Customer details",
        "RocksCart customer addresses and recent orders.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "pricing",
    component: FeesAndCharges,
    head: () =>
      meta(
        "Fees and charges",
        "Manage RocksCart delivery fees, other charges and refund deductions.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "settings",
    component: SettingsScreen,
    head: () =>
      meta(
        "Store settings",
        "Manage RocksCart popular searches and support details.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "reports",
    component: Reports,
    head: () =>
      meta(
        "Sales reports",
        "RocksCart daily sales, products and category reports.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "refunds",
    component: Refunds,
    head: () => meta("Refunds", "Review and settle RocksCart refunds.", true),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "history",
    component: History,
    head: () =>
      meta(
        "Activity log",
        "Who changed what in the RocksCart admin portal.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "areas",
    component: DeliveryAreas,
    head: () =>
      meta(
        "Delivery areas",
        "Manage the sectors and societies RocksCart delivers to.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "area-requests",
    component: AreaRequests,
    head: () =>
      meta(
        "Area requests",
        "Customers who live outside the areas RocksCart delivers to.",
        true,
      ),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "packer/orders",
    component: PackerOrders,
    head: () => meta("Orders to pack", "RocksCart Packer orders.", true),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "packer/orders/$id",
    component: PackerOrder,
    head: () =>
      meta("Pack order", "RocksCart Packer order details and riders.", true),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "rider/orders",
    component: Deliveries,
    head: () =>
      meta("My deliveries", "RocksCart Rider assigned deliveries.", true),
  }),
  createRoute({
    getParentRoute: () => admin,
    path: "rider/orders/$id",
    component: DeliveryPage,
    head: () =>
      meta(
        "Rider delivery",
        "RocksCart Rider delivery address, items and photo confirmation.",
        true,
      ),
  }),
  ...[
    "categories",
    "variety-groups",
    "coupons",
    "banners",
    "chatbot-rules",
    "pages",
  ].map((kind) =>
    createRoute({
      getParentRoute: () => admin,
      path: kind,
      component: () => <ResourceScreen kind={kind} />,
      head: () =>
        meta(
          `${kind.replaceAll("-", " ")} management`,
          `Manage RocksCart ${kind.replaceAll("-", " ")}.`,
          true,
        ),
    }),
  ),
];
export const router = createRouter({
  routeTree: root.addChildren([home, privacy, terms, deleteAccount, admin.addChildren(routes)]),
  defaultPreload: "intent",
  scrollRestoration: true,
  // admin., packer. and rider.rockscart.com show their portal at the root of the site.
  rewrite: hostPortal
    ? {
        input: ({ url }) => {
          url.pathname = adminRoute(url.pathname);
          return url;
        },
        output: ({ url }) => {
          url.pathname = adminAddress(url.pathname);
          return url;
        },
      }
    : undefined,
});
