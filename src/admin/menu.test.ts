import { expect, test } from "vitest";
import { placeOf, sections } from "./menu";
test("every page belongs to one menu item", () => {
  const pages = sections.flatMap((s) => s.tabs?.map((t) => t.path) ?? [s.path]);
  expect(new Set(pages).size).toBe(pages.length);
  for (const page of pages) expect(placeOf(page)?.section).toBeDefined();
  for (const s of sections) if (s.tabs) expect(s.tabs[0]!.path).toBe(s.path);
});
test("pages inside a list keep its menu item, and only lists show the tabs", () => {
  expect(placeOf("/admin")?.section.name).toBe("Overview");
  expect(placeOf("/admin/refunds")?.section.name).toBe("Orders");
  expect(placeOf("/admin/orders/1")).toMatchObject({ section: { name: "Orders" }, onTab: false });
  expect(placeOf("/admin/stock-alerts")).toMatchObject({ tab: { name: "Inventory" }, onTab: true });
  expect(placeOf("/admin/more")).toBeNull();
});
