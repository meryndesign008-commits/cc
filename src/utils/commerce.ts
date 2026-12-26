import { z } from "zod";
import {
  Address,
  Country,
  Currency,
  Line,
  Method,
  Product,
  Quote,
  Shipment,
} from "../types";
import { config, countries, currencies, methodsFor } from "../config/commerce";
export const convert = (
  n: number,
  from: Currency,
  to: Currency,
  fx = config.ghsPerGbp,
) => Math.round(from === to ? n : from === "GBP" ? n * fx : n / fx);
export const money = (n: number, c: Currency) =>
  `${c === "GHS" ? "GH₵" : "£"}${(n / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const price = (p: Product, c: Currency, v = 0) =>
  convert(
    Math.round(p.price * (1 + (v ? config.variantPremium : 0))),
    currencies[p.origin],
    c,
  );
export const couponDiscount = (code: string, subtotal: number, c: Currency) => {
  if (!code.trim()) return { value: 0, error: "" };
  const k = code.trim().toUpperCase();
  const rule = config.coupons[k as keyof typeof config.coupons];
  if (!rule)
    return {
      value: 0,
      error:
        k === config.expired
          ? "This coupon has expired."
          : "This coupon is not recognised.",
    };
  const min = convert(rule.minGhs, "GHS", c);
  if (subtotal < min)
    return { value: 0, error: `Spend ${money(min, c)} to use ${k}.` };
  return { value: Math.round((subtotal * rule.percent) / 100), error: "" };
};
export function quote(
  ps: Product[],
  lines: Line[],
  dest: Country,
  c: Currency,
  methods: Partial<Record<Country, Method>> = {},
  coupon = "",
): Quote {
  const blocked: string[] = [];
  for (const line of lines) {
    const item = ps.find((p) => p.id === line.id);
    if (!item)
      blocked.push("An item is no longer available. Remove it from your cart.");
    else if (item.restricted && item.origin !== dest)
      blocked.push(
        `${item.name}: Not available for delivery to ${countries[dest]}.`,
      );
  }
  let subtotal = 0;
  const shipments: Shipment[] = [];
  for (const o of ["GH", "UK"] as Country[]) {
    const ls = lines.filter(
      (l) => l.selected && ps.find((p) => p.id === l.id)?.origin === o,
    );
    if (!ls.length) continue;
    let weight = 0,
      sub = 0;
    for (const l of ls) {
      const p = ps.find((x) => x.id === l.id)!;
      weight += p.weight * l.qty;
      sub += price(p, c, l.variant) * l.qty;
      if (l.qty < 1 || !Number.isInteger(l.qty) || l.qty > p.stock)
        blocked.push(`${p.name}: only ${p.stock} in stock.`);
      if (
        !p.variants[l.variant] ||
        (l.variant > 0 && l.qty > Math.min(p.stock, 7))
      )
        blocked.push(
          `${p.name}: this edition is not available in that quantity.`,
        );
    }
    const opts = methodsFor(o, dest);
    const m = methods[o] && opts.includes(methods[o]!) ? methods[o]! : opts[0];
    const r = m === "Air" ? config.air : config.sea;
    const fee =
      m === "Pickup"
        ? 0
        : m === "Local delivery"
          ? convert(config.local[o], currencies[o], c)
          : convert(Math.round(r.base + r.perKg * weight), "GHS", c);
    const duty = o === dest ? 0 : Math.round(sub * config.duty[dest]);
    shipments.push({
      origin: o,
      method: m,
      fee,
      duty,
      weight,
      lines: ls.map((l) => {
        const p = ps.find((x) => x.id === l.id)!;
        return {
          ...l,
          unitPrice: price(p, c, l.variant),
          productName: p.name,
          variantName: p.variants[l.variant],
        };
      }),
      estimate: config.estimates[m],
      step: 0,
    });
    subtotal += sub;
  }
  const cp = couponDiscount(coupon, subtotal, c);
  const shipping = shipments.reduce((s, x) => s + x.fee, 0),
    duties = shipments.reduce((s, x) => s + x.duty, 0);
  return {
    subtotal,
    discount: cp.value,
    shipping,
    duties,
    total: subtotal - cp.value + shipping + duties,
    shipments,
    blocked,
    couponError: cp.error,
  };
}
export const addressSchema = z
  .object({
    country: z.enum(["GH", "UK"]),
    name: z.string().trim().min(2, "Enter a full name."),
    phone: z.string(),
    city: z.string().trim().min(2, "Enter your town or city."),
    region: z.string(),
    line: z.string().trim().min(4, "Enter a street address or area."),
    code: z.string(),
    landmark: z.string(),
  })
  .superRefine((a, ctx) => {
    const gh = a.country === "GH";
    if (
      !(gh ? /^\+233\d{9}$/ : /^\+44\d{9,10}$/).test(
        a.phone.replace(/[\s()-]/g, ""),
      )
    )
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: gh
          ? "Use +233 followed by 9 digits."
          : "Use a valid +44 phone number.",
      });
    if (
      !(
        gh
          ? /^[A-Z]{2}-\d{3,4}-\d{4}$/i
          : /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i
      ).test(a.code.trim())
    )
      ctx.addIssue({
        code: "custom",
        path: ["code"],
        message: gh
          ? "Use a GhanaPost GPS code, e.g. GA-184-2917."
          : "Enter a valid UK postcode.",
      });
    if (gh && !a.region.trim())
      ctx.addIssue({
        code: "custom",
        path: ["region"],
        message: "Enter your region.",
      });
  });
export const sampleAddress = (c: Country): Address =>
  c === "GH"
    ? {
        country: c,
        name: "Ama Mensah",
        phone: "+233241234567",
        city: "Accra",
        region: "Greater Accra",
        line: "18 Oxford Street, Osu",
        code: "GA-184-2917",
        landmark: "Near Oxford Street Mall",
      }
    : {
        country: c,
        name: "Amelia Clarke",
        phone: "+447700900123",
        city: "London",
        region: "Greater London",
        line: "24 Willow Road",
        code: "NW3 1TJ",
        landmark: "",
      };
