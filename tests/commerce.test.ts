import { seedProducts } from "../src/mocks/catalog";
import { Country, Line, Method } from "../src/types";
import { config, currencies } from "../src/config/commerce";
import {
  addressSchema,
  convert,
  couponDiscount,
  money,
  quote,
  sampleAddress,
} from "../src/utils/commerce";
const ps = seedProducts(),
  line = (id: string, qty = 1): Line => ({
    id,
    qty,
    variant: 0,
    selected: true,
  });
describe("Country-aware commerce", () => {
  test.each([
    ["GH", "GH", "Local delivery"],
    ["UK", "UK", "Pickup"],
    ["GH", "UK", "Sea"],
    ["UK", "GH", "Air"],
  ] as [Country, Country, Method][])(
    "%s → %s with %s",
    (origin, dest, method) => {
      const p = ps.find((p) => p.origin === origin)!;
      const q = quote(ps, [line(p.id)], dest, currencies[dest], {
        [origin]: method,
      });
      expect(q.blocked).toEqual([]);
      expect(q.shipments).toHaveLength(1);
      expect(q.shipments[0].method).toBe(method);
      expect(q.duties === 0).toBe(origin === dest);
      expect(q.total).toBe(q.subtotal + q.shipping + q.duties);
      if (method === "Pickup") expect(q.shipping).toBe(0);
    },
  );
  test("Mixed cart splits by origin and sums total shipment weight", () => {
    const q = quote(ps, [line(ps[0].id, 2), line(ps[1].id, 3)], "GH", "GHS");
    expect(q.shipments).toHaveLength(2);
    expect(q.shipments[1].weight).toBeCloseTo(ps[1].weight * 3);
    expect(q.shipments[0].duty).toBe(0);
    expect(q.shipments[1].duty).toBeGreaterThan(0);
  });
  test("FX uses integer minor units and deterministic rounding", () => {
    expect(convert(999, "GBP", "GHS")).toBe(999 * config.ghsPerGbp);
    expect(convert(1599, "GHS", "GBP")).toBe(100);
    expect(convert(1234, "GBP", "GBP")).toBe(1234);
    expect(money(105, "GBP")).toBe("£1.05");
  });
  test("Coupon minimum, expiration and discount recomputation", () => {
    expect(couponDiscount("BRIDGE10", 9999, "GHS").error).toContain("Spend");
    expect(couponDiscount("HOLIDAY20", 45000, "GHS").error).toContain(
      "expired",
    );
    expect(couponDiscount("unknown", 45000, "GHS").error).toContain(
      "recognised",
    );
    const q = quote(ps, [line(ps[0].id)], "GH", "GHS", {}, "bridge10");
    expect(q.discount).toBe(2400);
    expect(q.total).toBe(q.subtotal - q.discount + q.shipping);
  });
  test("Restricted products are blocked only across borders", () => {
    const p = ps.find((x) => x.restricted)!;
    expect(quote(ps, [line(p.id)], p.origin, "GHS").blocked).toHaveLength(0);
    expect(
      quote(ps, [line(p.id)], p.origin === "GH" ? "UK" : "GH", "GBP")
        .blocked[0],
    ).toContain("Not available for delivery");
  });
  test("Country change resets an incompatible method and recalculates duties", () => {
    const l = [line(ps[0].id)];
    const first = quote(ps, l, "GH", "GHS", { GH: "Pickup" }),
      next = quote(ps, l, "UK", "GBP", { GH: "Pickup" });
    expect(first.shipping).toBe(0);
    expect(next.shipments[0].method).toBe("Air");
    expect(next.duties).toBeGreaterThan(0);
  });
  test("Air is faster and costs more than sea at equal weight", () => {
    const ls = [line(ps[1].id, 2)];
    expect(quote(ps, ls, "GH", "GHS", { UK: "Air" }).shipping).toBeGreaterThan(
      quote(ps, ls, "GH", "GHS", { UK: "Sea" }).shipping,
    );
  });
  test.each(["GH", "UK"] as Country[])("%s address validation", (country) => {
    const a = sampleAddress(country);
    expect(addressSchema.safeParse(a).success).toBe(true);
    expect(addressSchema.safeParse({ ...a, phone: "123" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...a, code: "????" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...a, line: "" }).success).toBe(false);
  });
  test("Catalog has realistic coverage and edge cases", () => {
    expect(ps).toHaveLength(84);
    expect(ps.filter((p) => p.origin === "GH")).toHaveLength(42);
    expect(new Set(ps.map((p) => p.category)).size).toBeGreaterThanOrEqual(10);
    expect(new Set(ps.map((p) => p.seller)).size).toBeGreaterThanOrEqual(12);
    expect(ps.some((p) => p.stock === 0)).toBe(true);
    expect(ps.some((p) => p.reviews === 0)).toBe(true);
  });
});
