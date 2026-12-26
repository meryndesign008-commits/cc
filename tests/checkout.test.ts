import { api } from "../src/services/api";
import { Checkout, Country, Method } from "../src/types";
import { config, currencies, demo, timeline } from "../src/config/commerce";
import { sampleAddress } from "../src/utils/commerce";
import AsyncStorage from "@react-native-async-storage/async-storage";
const input = (
  dest: Country,
  methods: Checkout["methods"] = {},
  key = "test-order",
): Checkout => ({
  key,
  country: dest,
  currency: currencies[dest],
  methods,
  coupon: "",
  address: sampleAddress(dest),
  payment: dest === "GH" ? "MTN MoMo" : "Demo card",
  terms: true,
});
const login = () => api.auth("login", demo.email, demo.password, "");
beforeEach(async () => {
  await api.dev("reset");
});
test.each([
  ["UK", "GH", "Air"],
  ["GH", "UK", "Sea"],
  ["GH", "GH", "Local delivery"],
  ["UK", "UK", "Pickup"],
] as [Country, Country, Method][])(
  "Product-to-order: %s → %s, %s",
  async (origin, dest, method) => {
    const list = await api.list({ origin, stock: true }, 0),
      p = list.products[0];
    await api.command({
      type: "cart",
      lines: [{ id: p.id, qty: 1, variant: 0, selected: true }],
    });
    await login();
    const before = await api.snapshot();
    expect(before.account.cart).toHaveLength(1);
    const order = await api.placeOrder(input(dest, { [origin]: method }));
    expect(order.shipments[0].method).toEqual(method);
    expect(order.duties === 0).toBe(origin === dest);
    expect(order.fx).toBe(config.ghsPerGbp);
    const after = await api.snapshot();
    expect(after.account.cart).toHaveLength(0);
    expect(after.products.find((x) => x.id === p.id)!.stock).toBe(p.stock - 1);
    expect(after.account.orders[0].id).toBe(order.id);
    expect(after.account.notifications[0].order).toBe(order.id);
  },
);
test("Mixed cart creates two independently tracked shipments and notifications", async () => {
  await login();
  await api.command({
    type: "cart",
    lines: ["SB-1000", "SB-1001"].map((id) => ({
      id,
      variant: 0,
      selected: true,
      qty: 1,
    })),
  });
  const order = await api.placeOrder(input("GH"));
  expect(order.shipments).toHaveLength(2);
  await api.dev("advance");
  const after = await api.snapshot();
  expect(after.account.orders[0].shipments.every((s) => s.step === 1)).toBe(
    true,
  );
  expect(
    after.account.notifications.filter(
      (n) => n.order === order.id && n.title === "Confirmed",
    ),
  ).toHaveLength(2);
});
test("Payment failure, retry, and duplicate concurrent submissions create exactly one order", async () => {
  await login();
  await api.command({
    type: "cart",
    lines: [{ id: "SB-1000", variant: 0, selected: true, qty: 1 }],
  });
  const before = await api.snapshot(),
    intent = input("UK", { GH: "Sea" });
  await api.dev("payment");
  await expect(api.placeOrder(intent)).rejects.toMatchObject({
    code: "PAYMENT",
  });
  expect((await api.snapshot()).account.orders).toHaveLength(
    before.account.orders.length,
  );
  const [a, b] = await Promise.all([
    api.placeOrder(intent),
    api.placeOrder(intent),
  ]);
  expect(a.id).toBe(b.id);
  expect((await api.snapshot()).account.orders).toHaveLength(
    before.account.orders.length + 1,
  );
});
test("Changed delivery country, restricted item blocks order placement", async () => {
  await login();
  const p = (await api.snapshot()).products.find((p) => p.restricted)!;
  await api.command({
    type: "cart",
    lines: [{ id: p.id, qty: 1, variant: 0, selected: true }],
  });
  await expect(api.placeOrder(input("UK"))).rejects.toMatchObject({
    code: "INVALID",
  });
  expect((await api.snapshot()).account.cart).toHaveLength(1);
});
test("Persistence stores stock, orders, wishlist and addresses without payment secrets", async () => {
  await login();
  await api.command({ type: "wish", id: "SB-1002" });
  await api.command({
    type: "cart",
    lines: [{ id: "SB-1002", qty: 1, variant: 0, selected: true }],
  });
  const o = await api.placeOrder(input("GH"));
  const db = await AsyncStorage.getItem("sankobridge.db.v3");
  expect(db).toContain(o.id);
  expect(db).toContain("SB-1002");
  expect(db).not.toContain(demo.password);
  expect(db).not.toMatch(/cvv|cardNumber/i);
  await api.logout();
  await login();
  const reloaded = await api.snapshot();
  expect(reloaded.account.orders.some((x) => x.id === o.id)).toBe(true);
  expect(reloaded.account.wishes).toContain("SB-1002");
});
test("Guest checkout and invalid coupons cannot place an order", async () => {
  await expect(api.placeOrder(input("GH"))).rejects.toMatchObject({
    code: "AUTH",
  });
  await login();
  await api.command({
    type: "cart",
    lines: [{ id: "SB-1000", qty: 1, variant: 0, selected: true }],
  });
  await expect(
    api.placeOrder({ ...input("GH"), coupon: "HOLIDAY20" }),
  ).rejects.toMatchObject({ code: "INVALID" });
});
test("Server pagination and typed offline error", async () => {
  const p1 = await api.list({}, 0),
    p2 = await api.list({}, 1);
  expect(p1.products.length).toBe(20);
  expect(p1.next).toBe(1);
  expect(p1.products[0].id).not.toBe(p2.products[0].id);
  await api.dev("offline");
  await expect(api.list({}, 0)).rejects.toMatchObject({ code: "OFFLINE" });
  await api.dev("offline");
  expect((await api.list({ q: "kente" }, 0)).total).toBeGreaterThan(0);
});
