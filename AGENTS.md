# Architecture
- Keep this standalone Vite React project separate from the grocery UI reference and backend; it only calls the existing v1 HTTP API.
- Use TanStack Router for website and portal URLs; query state is server-owned and fetched with TanStack Query.
- Keep the session in sessionStorage, refresh tokens once through a shared promise, and clear query caches on account changes to prevent cross-account data reuse.
- Store all visual values in global CSS tokens and use the shared Button and form controls throughout the portal.
- Use metadata-driven editors for simple catalogue/content resources and dedicated screens for products, stock, orders, people and reports.
- Never infer a successful mutation from a click: invalidate and read the API result; enforce real staff roles both in the UI and the backend.
