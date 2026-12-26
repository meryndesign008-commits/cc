import { Country, Currency, Method } from "../types";
export const countries: Record<Country, string> = {
  GH: "Ghana",
  UK: "United Kingdom",
};
export const flags: Record<Country, string> = { GH: "🇬🇭", UK: "🇬🇧" };
export const currencies: Record<Country, Currency> = { GH: "GHS", UK: "GBP" };
export const config = {
  ghsPerGbp: 16,
  local: { GH: 2200, UK: 399 },
  air: { base: 8500, perKg: 6200 },
  sea: { base: 3800, perKg: 2000 },
  duty: { GH: 0.12, UK: 0.1 },
  estimates: {
    "Local delivery": "2–4 days",
    Pickup: "1–2 days",
    Air: "5–8 days",
    Sea: "21–35 days",
  } as Record<Method, string>,
  coupons: {
    BRIDGE10: { percent: 10, minGhs: 10000 },
    WELCOME15: { percent: 15, minGhs: 35000 },
  },
  expired: "HOLIDAY20",
  statusInterval: 300000,
  latency: [300, 1200],
  variantPremium: 0.15,
};
export const methodsFor = (o: Country, d: Country): Method[] =>
  o === d ? ["Local delivery", "Pickup"] : ["Air", "Sea"];
export const timeline = (m: Method) =>
  m === "Air" || m === "Sea"
    ? [
        "Order placed",
        "Confirmed",
        "Received at origin hub",
        "In transit",
        "Customs clearance",
        "Arrived at destination hub",
        "Out for delivery",
        "Delivered",
      ]
    : [
        "Order placed",
        "Confirmed",
        "Packed",
        m === "Pickup" ? "Ready for pickup" : "Out for delivery",
        m === "Pickup" ? "Collected" : "Delivered",
      ];
export const paymentMethods: Record<Country, string[]> = {
  GH: ["MTN MoMo", "Telecel Cash", "AT Money", "Demo card"],
  UK: ["Demo card", "Apple Pay", "Google Pay", "PayPal"],
};
export const demo = { email: "ama@sankobridge.demo", password: "BridgeDemo26" };
