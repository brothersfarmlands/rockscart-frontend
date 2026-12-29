import { describe, it, expect } from "vitest";
import {
  toPaise,
  fromPaise,
  toStock,
  fromStock,
  csvCell,
  newPackPayload,
  money,
  dateTime,
  dateOnly,
  toIndiaInput,
  fromIndiaInput,
  countdown,
  paidPaise,
} from "./format";
import { mayAccess, homeFor } from "./api";
import { rowCharges } from "./ui";
import { adminAddress, adminRoute, portalOfHost } from "../adminHost";
import { buildResourcePayload, resources } from "./resources";
describe("portal values and permissions", () => {
  it("keeps rupee prices as integer paise", () => {
    expect(toPaise(29)).toBe(2900);
    expect(toPaise(12.35)).toBe(1235);
    expect(fromPaise(2900)).toBe(29);
  });
  it("converts kg and L to inventory units, not piece counts", () => {
    expect(toStock(2.5, "g")).toBe(2500);
    expect(toStock(1.5, "ml")).toBe(1500);
    expect(toStock(8, "piece")).toBe(8);
    expect(fromStock(250, "g")).toBe(0.25);
  });
  it("riders cannot access Super Admin screens", () => {
    expect(mayAccess(["rider"], "/admin/products")).toBe(false);
    expect(mayAccess(["rider"], "/admin/orders/a")).toBe(false);
    expect(mayAccess(["rider"], "/admin/rider/orders/a")).toBe(true);
    expect(homeFor(["rider"])).toBe("/admin/rider/orders");
    expect(homeFor(["customer"])).toBe(null);
  });
  it("packers see only the packer portal, and riders not even that", () => {
    expect(homeFor(["packer"])).toBe("/admin/packer/orders");
    expect(mayAccess(["packer"], "/admin/packer/orders/a")).toBe(true);
    for (const p of ["/admin", "/admin/orders", "/admin/refunds", "/admin/rider/orders"])
      expect(mayAccess(["packer"], p)).toBe(false);
    expect(mayAccess(["rider"], "/admin/packer/orders")).toBe(false);
  });
  it("each staff website has its own short addresses", () => {
    expect(portalOfHost("packer.rockscart.com")).toBe("packer");
    expect(portalOfHost("www.rockscart.com")).toBe(null);
    for (const portal of ["packer", "rider"] as const) {
      expect(adminRoute("/", portal)).toBe(`/admin/${portal}/orders`);
      for (const [route, address] of [
        [`/admin/${portal}/orders`, "/"],
        [`/admin/${portal}/orders/7`, "/orders/7"],
        ["/admin/notifications", "/notifications"],
      ] as const) {
        expect(adminAddress(route, portal)).toBe(address);
        expect(adminRoute(address, portal)).toBe(route);
      }
    }
    expect(adminAddress("/admin/orders", "admin")).toBe("/orders");
    expect(adminRoute("/orders", "admin")).toBe("/admin/orders");
  });
  it("shows rupees, dates and times the Indian way", () => {
    expect(money(10000000)).toBe("₹1,00,000");
    expect(money(20050)).toBe("₹200.50");
    expect(dateOnly("2026-12-25T20:00:00Z")).toBe("26 Dec 2026");
    expect(dateTime("2026-12-26T09:05:00Z")).toMatch(/^26 Dec 2026, 2:35 pm$/i);
    expect(toIndiaInput("2026-12-26T09:05:00Z")).toBe("2026-12-26T14:35");
    expect(fromIndiaInput("2026-12-26T14:35")).toBe("2026-12-26T09:05:00.000Z");
  });
  it("counts the rider's 10 minutes down", () => {
    const until = "2026-12-26T10:10:00Z";
    const at = (t: string) => countdown(until, Date.parse(`2026-12-26T${t}Z`));
    expect(at("10:00:00")).toBe("10:00");
    expect(at("10:09:55")).toBe("0:05");
    expect(at("10:10:00")).toBe(null);
  });
  it("works out a refund from what was really paid", () => {
    const paid = paidPaise({
      payments: [
        { status: "paid", amountPaise: 20000 },
        { status: "paid", amountPaise: 2600 },
        { status: "pending", amountPaise: 900 },
      ],
    });
    expect(paid).toBe(22600);
    expect(
      rowCharges([
        { name: " Travelling charge ", amount: "26" },
        { name: "", amount: "5" },
      ]),
    ).toEqual([{ name: "Travelling charge", amountPaise: 2600 }]);
  });
  it("allows full Super Admin management", () => {
    for (const p of [
      "/admin/categories",
      "/admin/products/a",
      "/admin/settings",
      "/admin/history",
      "/admin/reports",
    ])
      expect(mayAccess(["super_admin"], p)).toBe(true);
  });
  it("serializes a flat coupon in paise", () => {
    const r = resources["coupons"];
    if (!r) throw Error("missing resource");
    const b = buildResourcePayload(
      r,
      { kind: "flat", value: 50, minOrderPaise: 199, active: true },
      false,
      new Set(),
    );
    expect(b["value"]).toBe(5000);
    expect(b["minOrderPaise"]).toBe(19900);
  });
  it("keeps a percentage coupon as a percentage", () => {
    const r = resources["coupons"];
    if (!r) throw Error("missing resource");
    expect(
      buildResourcePayload(r, { kind: "percent", value: 10 }, false, new Set())[
        "value"
      ],
    ).toBe(10);
  });
  it("does not overwrite untouched banner picture/video references", () => {
    const r = resources["banners"];
    if (!r) throw Error("missing resource");
    const b = buildResourcePayload(
      r,
      { title: "New title", imageId: "", videoId: "" },
      true,
      new Set(),
    );
    expect(b).not.toHaveProperty("imageId");
    expect(b).not.toHaveProperty("videoId");
    expect(b["title"]).toBe("New title");
  });
  it("removing a banner video sends null explicitly", () => {
    const r = resources["banners"];
    if (!r) throw Error("missing resource");
    expect(
      buildResourcePayload(r, { videoId: "" }, true, new Set(["videoId"]))[
        "videoId"
      ],
    ).toBe(null);
  });
  it("does not send immutable coupon code or kind on edits", () => {
    const r = resources["coupons"];
    if (!r) throw Error("missing resource");
    const b = buildResourcePayload(
      r,
      { code: "FRESH50", kind: "flat", value: 50 },
      true,
      new Set(),
    );
    expect(b).not.toHaveProperty("code");
    expect(b).not.toHaveProperty("kind");
    expect(b["value"]).toBe(5000);
  });
  it("creates pack sizes without edit-only fields", () => {
    const pack = {
      label: "1 pc",
      stockUsage: 1,
      pricePaise: 2900,
      mrpPaise: 3500,
      active: true,
    };
    expect(newPackPayload(pack)).toEqual({
      label: "1 pc",
      stockUsage: 1,
      pricePaise: 2900,
      mrpPaise: 3500,
    });
  });
  it("puts page content without a duplicate URL field", () => {
    const r = resources["pages"];
    if (!r) throw Error("missing resource");
    const b = buildResourcePayload(
      r,
      { slug: "about", title: "About", body: "Fresh", published: true },
      false,
      new Set(),
    );
    expect(b).not.toHaveProperty("slug");
    expect(b["title"]).toBe("About");
  });
  it("prevents spreadsheet formula execution in exported data", () => {
    expect(csvCell("=1+1")).toBe('"\'=1+1"');
    expect(csvCell("Tomato")).toBe('"Tomato"');
  });
});
