import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import {
  Account,
  Checkout,
  Country,
  Filters,
  Method,
  Order,
  Product,
  Session,
  Snapshot,
} from "../types";
import {
  config,
  currencies,
  demo,
  paymentMethods,
  timeline,
} from "../config/commerce";
import { addressSchema, price, quote, sampleAddress } from "../utils/commerce";
import { ApiError, MarketplaceAPI } from "../services/api/contract";
import { seedProducts } from "./catalog";
const KEY = "sankobridge.db.v3",
  TOKEN = "sankobridge.session";
const blank = (): Account => ({
  profile: null,
  cart: [],
  wishes: [],
  addresses: [],
  orders: [],
  notifications: [
    {
      id: "drop-studio",
      title: "A price drop worth a listen",
      body: "Studio Wireless Headphones are 25% off in the UK edit.",
      product: "SB-1001",
      read: false,
      date: Date.now(),
    },
    {
      id: "welcome",
      title: "Welcome to SankoBridge",
      body: "Your first discovery awaits. Use BRIDGE10 for 10% off eligible orders.",
      read: false,
      date: Date.now(),
    },
  ],
  reviews: [],
  follows: [],
  chats: {},
  recent: [],
  searches: [],
  payments: [],
});
type DB = {
  products: Product[];
  accounts: Record<string, Account>;
  credentials: Record<string, string>;
  sessions: Record<string, string>;
};
let db: DB | null = null;
let init: Promise<DB> | null = null;
let token = "";
let offline = false,
  network = false,
  payfail = false;
let queue: Promise<unknown> = Promise.resolve();
async function setToken(v: string) {
  token = v;
  if (Platform.OS === "web") {
    if (typeof sessionStorage !== "undefined")
      v ? sessionStorage.setItem(TOKEN, v) : sessionStorage.removeItem(TOKEN);
  } else if (v) await SecureStore.setItemAsync(TOKEN, v);
  else await SecureStore.deleteItemAsync(TOKEN);
}
function setup(): DB {
  const p = seedProducts(),
    a = blank();
  a.profile = { name: "Ama Mensah", email: demo.email };
  a.addresses = [sampleAddress("GH"), sampleAddress("UK")];
  a.wishes = ["SB-1004", "SB-1005"];
  a.payments = ["MTN MoMo"];
  a.orders = Array.from({ length: 10 }, (_, i) => {
    const q = quote(
      p,
      [{ id: p[i % 2].id, qty: 1, selected: true, variant: 0 }],
      "GH",
      "GHS",
    );
    q.shipments[0].step = i % 8;
    if (i % 2 === 0) q.shipments[0].step = Math.min(i, 4);
    return {
      ...q,
      id: `SB-260${320 + i}`,
      key: `demo${i}`,
      date: Date.now() - (i + 1) * 86400000,
      updated: Date.now(),
      currency: "GHS",
      fx: config.ghsPerGbp,
      address: a.addresses[0],
      payment: "MTN MoMo",
      status:
        i === 9
          ? "returns"
          : i === 8
            ? "cancelled"
            : q.shipments[0].step === timeline(q.shipments[0].method).length - 1
              ? "completed"
              : "active",
    };
  });
  return {
    products: p,
    accounts: { guest: blank(), [demo.email]: a },
    credentials: {},
    sessions: {},
  };
}
async function load() {
  if (db) return db;
  if (!init)
    init = (async () => {
      const saved = await AsyncStorage.getItem(KEY);
      db = saved ? (JSON.parse(saved) as DB) : setup();
      token =
        Platform.OS === "web"
          ? typeof sessionStorage === "undefined"
            ? ""
            : sessionStorage.getItem(TOKEN) || ""
          : (await SecureStore.getItemAsync(TOKEN)) || "";
      if (!saved) await AsyncStorage.setItem(KEY, JSON.stringify(db));
      return db;
    })();
  return init;
}
const persist = async (d: DB) => {
  await AsyncStorage.setItem(KEY, JSON.stringify(d));
};
const current = (d: DB) =>
  d.accounts[d.sessions[token] || "guest"] || d.accounts.guest;
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
async function delay() {
  await new Promise((r) =>
    setTimeout(
      r,
      process.env.NODE_ENV === "test"
        ? 0
        : config.latency[0] +
            Math.random() * (config.latency[1] - config.latency[0]),
    ),
  );
  if (offline)
    throw new ApiError("OFFLINE", "You are offline. Reconnect and try again.");
  if (network)
    throw new ApiError(
      "NETWORK",
      "The marketplace could not be reached. Please retry.",
    );
}
function advance(a: Account, force = false) {
  let changed = false;
  for (const o of a.orders) {
    if (o.status !== "active") continue;
    const n = force
      ? 1
      : Math.floor((Date.now() - o.updated) / config.statusInterval);
    if (n <= 0) continue;
    for (const s of o.shipments) {
      const steps = timeline(s.method);
      const end = Math.min(steps.length - 1, s.step + n);
      for (let i = s.step + 1; i <= end; i++)
        a.notifications.unshift({
          id: `${o.id}-${s.origin}-${i}`,
          title: steps[i],
          body: `${o.id} · ${s.origin} shipment`,
          order: o.id,
          date: Date.now(),
          read: false,
        });
      s.step = end;
    }
    o.updated = Date.now();
    if (o.shipments.every((s) => s.step === timeline(s.method).length - 1))
      o.status = "completed";
    changed = true;
  }
  return changed;
}
const snapshot = (d: DB): Snapshot =>
  clone({ account: current(d), products: d.products });
// Mock credentials are test-only; store a salted verifier rather than the supplied password.
async function verifier(email: string, pass: string) {
  const { digestStringAsync, CryptoDigestAlgorithm } = await import(
    "expo-crypto"
  );
  return digestStringAsync(
    CryptoDigestAlgorithm.SHA256,
    `SankoBridge-demo:${email}:${pass}`,
  );
}
function serial<T>(f: () => Promise<T>) {
  const p = queue.then(f, f);
  queue = p.catch(() => undefined);
  return p;
}
export const mockApi: MarketplaceAPI = {
  async snapshot() {
    await delay();
    const d = await load();
    if (advance(current(d))) await persist(d);
    return snapshot(d);
  },
  async list(f: Filters, page: number) {
    await delay();
    const d = await load();
    let ps = d.products.filter(
      (p) =>
        (!f.q ||
          `${p.name} ${p.seller} ${p.category} ${p.origin}`
            .toLowerCase()
            .includes(f.q.toLowerCase())) &&
        (!f.origin || p.origin === f.origin) &&
        (!f.category || p.category === f.category) &&
        (!f.seller || p.seller === f.seller) &&
        (!f.discount || p.discount > 0) &&
        (!f.stock || p.stock > 0) &&
        (!f.local || p.origin === f.country) &&
        (!f.eligible || p.origin === f.country || !p.restricted) &&
        (!f.rating || p.rating >= 4.8) &&
        (!f.maxPrice || price(p, f.currency || "GHS") <= f.maxPrice) &&
        (!f.ids || f.ids.includes(p.id)),
    );
    if (f.sort === "Price: low to high")
      ps = ps.sort(
        (a, b) => price(a, f.currency || "GHS") - price(b, f.currency || "GHS"),
      );
    if (f.sort === "Price: high to low")
      ps = ps.sort(
        (a, b) => price(b, f.currency || "GHS") - price(a, f.currency || "GHS"),
      );
    if (f.sort === "Top rated") ps = ps.sort((a, b) => b.rating - a.rating);
    if (f.sort === "Popular") ps = ps.sort((a, b) => b.reviews - a.reviews);
    if (f.sort === "Newest") ps = ps.reverse();
    return clone({
      products: ps.slice(page * 20, (page + 1) * 20),
      total: ps.length,
      next: (page + 1) * 20 < ps.length ? page + 1 : null,
    });
  },
  async command(c) {
    return serial(async () => {
      await delay();
      const d = await load(),
        a = current(d);
      if (c.type === "cart") {
        for (const l of c.lines) {
          const p = d.products.find((p) => p.id === l.id);
          if (
            !p ||
            !p.variants[l.variant] ||
            l.qty > (l.variant ? Math.min(p.stock, 7) : p.stock) ||
            l.qty < 1 ||
            !Number.isInteger(l.qty)
          )
            throw new ApiError("INVALID", "That quantity is not available.");
        }
        a.cart = clone(c.lines);
      } else if (c.type === "wish")
        a.wishes = a.wishes.includes(c.id)
          ? a.wishes.filter((x) => x !== c.id)
          : [...a.wishes, c.id];
      else if (c.type === "address") {
        addressSchema.parse(c.address);
        if (c.index !== undefined) a.addresses[c.index] = c.address;
        else if (
          !a.addresses.some(
            (x) => JSON.stringify(x) === JSON.stringify(c.address),
          )
        )
          a.addresses.push(c.address);
      } else if (c.type === "removeAddress") a.addresses.splice(c.index, 1);
      else if (c.type === "seen")
        a.notifications.forEach((n) => {
          if (!c.id || n.id === c.id) n.read = true;
        });
      else if (c.type === "profile" && a.profile) a.profile.name = c.name;
      else if (c.type === "view")
        a.recent = [c.value, ...a.recent.filter((s) => s !== c.value)].slice(
          0,
          12,
        );
      else if (c.type === "search")
        a.searches = [
          c.value,
          ...a.searches.filter((s) => s !== c.value),
        ].slice(0, 8);
      else if (c.type === "payment")
        a.payments = a.payments.includes(c.value)
          ? a.payments.filter((p) => p !== c.value)
          : [...a.payments, c.value];
      else if (c.type === "follow")
        a.follows = a.follows.includes(c.value)
          ? a.follows.filter((p) => p !== c.value)
          : [...a.follows, c.value];
      else if (c.type === "message") {
        const m = a.chats[c.shop] || [];
        const text = c.text.toLowerCase();
        const reply = text.includes("return")
          ? "Returns can be requested from a delivered order. Open Orders, choose the delivery, and select Request a return."
          : text.includes("ship") || text.includes("deliver")
            ? `Local parcels arrive in ${config.estimates["Local delivery"]}. For international parcels, select Air or Sea at checkout to see the estimate.`
            : text.includes("stock")
              ? "The stock count on each product page is updated after every purchase. Choose your edition to see availability."
              : `Thanks for your message${a.profile ? ", " + a.profile.name.split(" ")[0] : ""}. This is the ${c.shop} demo assistant. I can help with shipping, stock and returns. What would you like to know?`;
        a.chats[c.shop] = [
          ...m,
          { who: "shopper", text: c.text },
          { who: "shop", text: reply },
        ];
      } else if (c.type === "cancel" || c.type === "return") {
        const o = a.orders.find((o) => o.id === c.id);
        if (
          !o ||
          (c.type === "cancel" &&
            (o.status !== "active" || o.shipments.some((s) => s.step > 1))) ||
          (c.type === "return" &&
            (o.status !== "completed" || Date.now() - o.date > 14 * 86400000))
        )
          throw new ApiError(
            "INVALID",
            "This order is not eligible for that action.",
          );
        o.status = c.type === "cancel" ? "cancelled" : "returns";
        o.reason = c.reason;
        o.returnPhoto = c.photo;
        if (c.type === "cancel")
          o.shipments.forEach((s) =>
            s.lines.forEach((l) => {
              const p = d.products.find((p) => p.id === l.id);
              if (p) p.stock += l.qty;
            }),
          );
        a.notifications.unshift({
          id: String(Date.now()),
          title:
            c.type === "cancel" ? "Order cancelled" : "Return request received",
          body: o.id,
          order: o.id,
          read: false,
          date: Date.now(),
        });
      } else if (c.type === "review") {
        if (
          !a.orders.some(
            (o) =>
              o.status === "completed" &&
              o.shipments.some((s) =>
                s.lines.some((l) => l.id === c.review.product),
              ),
          )
        )
          throw new ApiError(
            "INVALID",
            "Reviews are available for delivered purchases.",
          );
        a.reviews = [
          c.review,
          ...a.reviews.filter((r) => r.product !== c.review.product),
        ];
      }
      await persist(d);
      return snapshot(d);
    });
  },
  async auth(mode, email, password, name) {
    await delay();
    const d = await load();
    email = email.toLowerCase().trim();
    if (mode === "Google" || mode === "Apple") {
      email = `shopper.${mode.toLowerCase()}@sankobridge.demo`;
      name = `${mode} Shopper`;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      throw new ApiError("INVALID", "Enter a valid email address.");
    if (mode === "login") {
      const ok = d.credentials[email]
        ? d.credentials[email] === (await verifier(email, password))
        : email === demo.email && password === demo.password;
      if (!d.accounts[email] || !ok)
        throw new ApiError("AUTH", "Email or password is incorrect.");
    } else if (mode === "signup") {
      if (d.accounts[email])
        throw new ApiError(
          "AUTH",
          "An account with this email already exists.",
        );
      if (password.length < 8 || name.trim().length < 2)
        throw new ApiError(
          "INVALID",
          "Enter your name and a password of at least 8 characters.",
        );
      d.credentials[email] = await verifier(email, password);
    }
    if (!d.accounts[email])
      d.accounts[email] = { ...blank(), profile: { name: name.trim(), email } };
    const a = d.accounts[email],
      g = d.accounts.guest;
    for (const l of g.cart) {
      const same = a.cart.find((x) => x.id === l.id && x.variant === l.variant);
      if (same)
        same.qty = Math.min(
          d.products.find((p) => p.id === l.id)!.stock,
          same.qty + l.qty,
        );
      else a.cart.push(l);
    }
    a.wishes = Array.from(new Set([...a.wishes, ...g.wishes]));
    d.accounts.guest = blank();
    const t = `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    d.sessions[t] = email;
    await setToken(t);
    await persist(d);
    return { email, token: t } as Session;
  },
  async resetPassword(email, otp, pass) {
    await delay();
    const d = await load();
    if (otp !== "246810" || !d.accounts[email] || pass.length < 8)
      throw new ApiError(
        "INVALID",
        "Check the email, six-digit demo code and new password (8+ characters).",
      );
    d.credentials[email] = await verifier(email, pass);
    await persist(d);
  },
  async logout(remove) {
    const d = await load(),
      email = d.sessions[token];
    if (remove && email) {
      delete d.accounts[email];
      delete d.credentials[email];
    }
    delete d.sessions[token];
    await setToken("");
    await persist(d);
  },
  async placeOrder(input: Checkout) {
    await delay();
    return serial(async () => {
      const d = await load(),
        a = current(d);
      if (!a.profile)
        throw new ApiError("AUTH", "Please sign in to place your order.");
      const prior = a.orders.find((o) => o.key === input.key);
      if (prior) return clone(prior);
      const parsed = addressSchema.safeParse(input.address);
      if (
        !parsed.success ||
        input.address.country !== input.country ||
        !input.terms ||
        !paymentMethods[input.country].includes(input.payment)
      )
        throw new ApiError(
          "INVALID",
          "Check your address, payment method and terms.",
        );
      const q = quote(
        d.products,
        a.cart,
        input.country,
        input.currency,
        input.methods,
        input.coupon,
      );
      if (!q.shipments.length || q.blocked.length || q.couponError)
        throw new ApiError(
          "INVALID",
          q.blocked[0] || q.couponError || "Your cart has no selected items.",
        );
      for (const p of d.products) {
        const n = a.cart
          .filter((l) => l.selected && l.id === p.id)
          .reduce((s, l) => s + l.qty, 0);
        if (n > p.stock)
          throw new ApiError(
            "INVALID",
            `${p.name} has only ${p.stock} remaining.`,
          );
      }
      if (payfail) {
        payfail = false;
        throw new ApiError(
          "PAYMENT",
          "Your simulated payment was declined. No order was created. Please retry.",
        );
      }
      const o: Order = {
        ...q,
        id: `SB-${Date.now().toString().slice(-8)}`,
        key: input.key,
        date: Date.now(),
        updated: Date.now(),
        currency: input.currency,
        fx: config.ghsPerGbp,
        address: input.address,
        payment: input.payment,
        status: "active",
      };
      for (const l of a.cart.filter((l) => l.selected))
        d.products.find((p) => p.id === l.id)!.stock -= l.qty;
      a.orders.unshift(o);
      a.cart = a.cart.filter((l) => !l.selected);
      a.notifications.unshift({
        id: o.id,
        title: "Order placed",
        body: `Your order ${o.id} is confirmed. Follow each shipment in Orders.`,
        order: o.id,
        read: false,
        date: Date.now(),
      });
      await persist(d);
      return clone(o);
    });
  },
  async dev(action) {
    if (!__DEV__ && process.env.NODE_ENV !== "test") return;
    if (action === "offline") offline = !offline;
    if (action === "network") network = !network;
    if (action === "payment") payfail = true;
    if (action === "reset") {
      db = setup();
      offline = network = payfail = false;
      await setToken("");
      await persist(db);
    }
    if (action === "advance") {
      const d = await load();
      advance(current(d), true);
      await persist(d);
    }
  },
};
