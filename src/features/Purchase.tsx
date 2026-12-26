import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useShop } from "../hooks/shop";
import { Page } from "../components/Shell";
import {
  T,
  Hit,
  Icon,
  Photo,
  Btn,
  Chip,
  Field,
  Empty,
  Heading,
  Rule,
  Stepper,
  row,
  wrap,
  flags,
  countries,
} from "../components/ui";
import { money, price, quote } from "../utils/commerce";
import { Address, Country, Method, Quote, Line, Currency } from "../types";
import { config, methodsFor, paymentMethods } from "../config/commerce";
import { api } from "../services/api";
import AddressForm from "../components/AddressForm";
import { create } from "zustand";
const useCartOptions = create<{
  coupon: string;
  methods: Partial<Record<Country, Method>>;
  setCoupon: (s: string) => void;
  setMethod: (c: Country, m: Method) => void;
}>((set) => ({
  coupon: "",
  methods: {},
  setCoupon: (coupon) => set({ coupon }),
  setMethod: (c, m) => set((s) => ({ methods: { ...s.methods, [c]: m } })),
}));
export function Breakdown({ q, c }: { q: Quote; c: Currency }) {
  const { C } = useShop();
  return (
    <View style={{ gap: 12 }}>
      {(
        [
          ["Items subtotal", q.subtotal],
          ["Coupon discount", -q.discount],
          ["Shipping", q.shipping],
          ["Estimated duties & taxes", q.duties],
        ] as const
      ).map(([l, v]) => (
        <View key={l} style={{ ...row, justifyContent: "space-between" }}>
          <T color={C.muted} size={13}>
            {l}
          </T>
          <T size={13}>{money(v, c)}</T>
        </View>
      ))}
      <Rule />
      <View style={{ ...row, justifyContent: "space-between" }}>
        <T bold>Total</T>
        <T heading size={23} color={C.brand}>
          {money(q.total, c)}
        </T>
      </View>
    </View>
  );
}
function DeliveryOptions({ origin, q }: { origin: Country; q: Quote }) {
  const { prefs, C, data } = useShop(),
    { setMethod, methods, coupon } = useCartOptions();
  return (
    <View style={{ gap: 10 }}>
      <T bold size={13}>
        {flags[origin]} {countries[origin]} → {countries[prefs.country]}
      </T>
      <View style={wrap}>
        {methodsFor(origin, prefs.country).map((m) => {
          const sq = quote(
            data!.products,
            data!.account.cart,
            prefs.country,
            prefs.currency,
            { ...methods, [origin]: m },
            coupon,
          ).shipments.find((s) => s.origin === origin)!;
          return (
            <Chip
              key={m}
              active={
                q.shipments.find((s) => s.origin === origin)?.method === m
              }
              label={`${m} · ${money(sq.fee, prefs.currency)} · ${sq.estimate}`}
              onPress={() => setMethod(origin, m)}
            />
          );
        })}
      </View>
    </View>
  );
}
export function Cart() {
  const { C, data, prefs, go, open, act, notify, desktop } = useShop(),
    a = data!.account,
    ps = data!.products,
    { methods, coupon, setCoupon } = useCartOptions();
  const [code, Code] = useState(coupon),
    [err, E] = useState("");
  const q = quote(ps, a.cart, prefs.country, prefs.currency, methods, coupon);
  const update = (l: Line, patch: Partial<Line>) =>
    void act({
      type: "cart",
      lines: a.cart.map((x) =>
        x.id === l.id && x.variant === l.variant ? { ...x, ...patch } : x,
      ),
    });
  const remove = async (l: Line, save = false) => {
    const before = [...a.cart];
    if (save && !a.wishes.includes(l.id)) await act({ type: "wish", id: l.id });
    await act({
      type: "cart",
      lines: before.filter((x) => !(x.id === l.id && x.variant === l.variant)),
    });
    notify(
      save ? "Moved to wishlist" : "Item removed",
      () => void act({ type: "cart", lines: before }),
      "Undo",
    );
  };
  return (
    <Page
      title="Your cart"
      sub={
        a.cart.length
          ? "Your finds, grouped into shipments by origin."
          : "Your next favourite is waiting."
      }
    >
      {!a.cart.length ? (
        <Empty
          icon="shopping-bag"
          title="Your cart is ready for a discovery"
          body="Explore Ghanaian craftsmanship and British favourites. Add something you love to get started."
          button="Explore the collection"
          onPress={() => go("shop")}
        />
      ) : (
        <View
          style={{
            flexDirection: desktop ? "row" : "column",
            gap: 24,
            alignItems: "flex-start",
          }}
        >
          <View
            style={{
              flex: desktop ? 1.55 : undefined,
              width: desktop ? undefined : "100%",
              gap: 16,
            }}
          >
            {(["GH", "UK"] as Country[]).map((o) => {
              const ls = a.cart.filter(
                (l) => ps.find((p) => p.id === l.id)?.origin === o,
              );
              return ls.length ? (
                <View
                  key={o}
                  style={{
                    borderWidth: 1,
                    borderColor: C.border,
                    borderRadius: 12,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      ...row,
                      padding: 15,
                      backgroundColor: C.soft,
                      justifyContent: "space-between",
                    }}
                  >
                    <T bold>
                      {flags[o]} Shipment from {countries[o]}
                    </T>
                    <T size={11} color={C.muted}>
                      {o === prefs.country ? "Local" : "International"}
                    </T>
                  </View>
                  {ls.map((l) => {
                    const p = ps.find((p) => p.id === l.id)!;
                    return (
                      <View
                        key={l.id + l.variant}
                        style={{
                          padding: 14,
                          gap: 12,
                          borderTopWidth: 1,
                          borderTopColor: C.border,
                        }}
                      >
                        <View style={row}>
                          <Hit
                            label="Select item"
                            onPress={() => update(l, { selected: !l.selected })}
                          >
                            <Icon
                              name={l.selected ? "check-square" : "square"}
                              color={C.brand}
                              size={18}
                            />
                          </Hit>
                          <Hit onPress={() => go("product", { id: p.id })}>
                            <Photo
                              name={p.image}
                              style={{ width: 75, height: 75, borderRadius: 7 }}
                            />
                          </Hit>
                          <View style={{ flex: 1, gap: 5 }}>
                            <T bold>{p.name}</T>
                            <T size={11} color={C.muted}>
                              {p.variants[l.variant]} · {p.weight} kg
                            </T>
                            <T bold color={C.brand}>
                              {money(
                                price(p, prefs.currency, l.variant) * l.qty,
                                prefs.currency,
                              )}
                            </T>
                          </View>
                        </View>
                        <View
                          style={{ ...row, justifyContent: "space-between" }}
                        >
                          <Stepper
                            value={l.qty}
                            max={p.stock}
                            onChange={(qty) => update(l, { qty })}
                          />
                          <View style={row}>
                            <Hit onPress={() => void remove(l, true)}>
                              <T size={11} color={C.brand}>
                                Save for later
                              </T>
                            </Hit>
                            <Hit
                              label="Remove item"
                              onPress={() => void remove(l)}
                              style={{ padding: 8 }}
                            >
                              <Icon name="trash-2" size={16} color={C.muted} />
                            </Hit>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                  {q.shipments.some((s) => s.origin === o) && (
                    <View style={{ padding: 15, backgroundColor: C.soft }}>
                      <DeliveryOptions origin={o} q={q} />
                    </View>
                  )}
                </View>
              ) : null;
            })}
          </View>
          <View
            style={{
              flex: desktop ? 1 : undefined,
              width: desktop ? undefined : "100%",
              padding: 20,
              backgroundColor: C.soft,
              borderRadius: 13,
              gap: 17,
            }}
          >
            <T heading size={22}>
              Order summary
            </T>
            <Hit
              onPress={() => open("country")}
              style={{ ...row, justifyContent: "space-between" }}
            >
              <T size={13}>
                Delivering to {flags[prefs.country]} {countries[prefs.country]}
              </T>
              <Icon name="edit-2" size={14} color={C.brand} />
            </Hit>
            <View style={row}>
              <View style={{ flex: 1 }}>
                <Field
                  placeholder="Coupon code"
                  value={code}
                  autoCapitalize="characters"
                  onChangeText={Code}
                />
              </View>
              <Btn
                small
                secondary
                label="Apply"
                onPress={() => {
                  const test = quote(
                    ps,
                    a.cart,
                    prefs.country,
                    prefs.currency,
                    methods,
                    code,
                  );
                  E(test.couponError);
                  if (!test.couponError) {
                    setCoupon(code.toUpperCase().trim());
                    notify(code ? "Coupon applied" : "Coupon removed");
                  }
                }}
              />
            </View>
            {!!err && (
              <T size={12} color="#ad4235">
                {err}
              </T>
            )}
            {coupon !== "" && (
              <Chip
                label={`${coupon}  ×`}
                onPress={() => {
                  setCoupon("");
                  Code("");
                  E("");
                }}
              />
            )}
            <Breakdown q={q} c={prefs.currency} />
            {q.blocked.map((x) => (
              <T key={x} size={12} color="#a94337">
                {x}
              </T>
            ))}
            <Btn
              label="Continue to checkout"
              icon="arrow-right"
              disabled={
                !q.shipments.length || !!q.blocked.length || !!q.couponError
              }
              onPress={() =>
                a.profile ? go("checkout") : open("auth", "checkout")
              }
            />
            <T size={11} color={C.muted} style={{ textAlign: "center" }}>
              Secure, simulated payment. No real charges.
            </T>
          </View>
        </View>
      )}
    </Page>
  );
}
export function CheckoutPage() {
  const { C, data, prefs, go, open, act, refresh, desktop } = useShop(),
    a = data!.account,
    { coupon, methods, setCoupon } = useCartOptions();
  const [step, S] = useState(0),
    [address, A] = useState<Address | undefined>(
      a.addresses.find((x) => x.country === prefs.country),
    ),
    [edit, E] = useState(!address),
    [payment, P] = useState(
      a.payments.find((m) => paymentMethods[prefs.country].includes(m)) ||
        paymentMethods[prefs.country][0],
    ),
    [terms, Tm] = useState(false),
    [busy, B] = useState(false),
    [error, Err] = useState(""),
    [success, Ok] = useState("");
  const key = useRef(
      `checkout-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    ),
    lock = useRef(false),
    prevCountry = useRef(prefs.country);
  useEffect(() => {
    if (prevCountry.current === prefs.country) return;
    prevCountry.current = prefs.country;
    const saved = a.addresses.find((x) => x.country === prefs.country);
    A(saved);
    E(!saved);
    P(paymentMethods[prefs.country][0]);
    S(0);
    Tm(false);
  }, [prefs.country]);
  const q = quote(
    data!.products,
    a.cart,
    prefs.country,
    prefs.currency,
    methods,
    coupon,
  );
  async function place() {
    if (lock.current || !terms || !address) return;
    lock.current = true;
    B(true);
    Err("");
    try {
      const o = await api.placeOrder({
        key: key.current,
        methods,
        country: prefs.country,
        currency: prefs.currency,
        coupon,
        address,
        payment,
        terms,
      });
      Ok(o.id);
      setCoupon("");
      await refresh();
    } catch (e) {
      Err(e instanceof Error ? e.message : "Payment could not be completed.");
    } finally {
      B(false);
      lock.current = false;
    }
  }
  if (success)
    return (
      <Page title="Order confirmed" narrow>
        <View
          style={{
            alignItems: "center",
            backgroundColor: C.soft,
            borderRadius: 16,
            padding: 30,
            gap: 16,
          }}
        >
          <Icon name="check-circle" size={48} color={C.green} />
          <T heading size={26}>
            Your finds are on their way.
          </T>
          <T color={C.muted}>Order {success} has been placed successfully.</T>
          <Btn
            label="Track your order"
            icon="package"
            onPress={() => go("order", { id: success })}
          />
          <Btn secondary label="Continue shopping" onPress={() => go("home")} />
        </View>
      </Page>
    );
  if (!a.profile)
    return (
      <Page title="Checkout" narrow>
        <Empty
          icon="lock"
          title="Sign in to check out"
          body="Your guest cart will be kept when you sign in."
          button="Sign in"
          onPress={() => open("auth", "checkout")}
        />
      </Page>
    );
  if (!q.shipments.length)
    return (
      <Page title="Checkout" narrow>
        <Empty
          title="No items selected"
          body="Return to your cart and select the products to order."
          button="View cart"
          onPress={() => go("cart")}
        />
      </Page>
    );
  return (
    <Page
      title="Checkout"
      sub="A few simple steps to bring your finds home."
      narrow
    >
      <View style={{ ...row, justifyContent: "space-between" }}>
        {["Address", "Delivery", "Payment", "Review"].map((s, i) => (
          <Hit
            key={s}
            disabled={i > step || busy}
            onPress={() => S(i)}
            style={{ alignItems: "center", gap: 6 }}
          >
            <View
              style={{
                width: 29,
                height: 29,
                borderRadius: 20,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: i <= step ? C.brand : C.soft,
              }}
            >
              {i < step ? (
                <Icon name="check" size={14} color={C.surface} />
              ) : (
                <T size={12} bold color={i === step ? C.surface : C.muted}>
                  {i + 1}
                </T>
              )}
            </View>
            <T size={11} bold={i === step}>
              {s}
            </T>
          </Hit>
        ))}
      </View>
      <Rule />
      {step === 0 ? (
        <View style={{ gap: 16 }}>
          <Heading
            title="Delivery address"
            action="Change country"
            onPress={() => open("country")}
          />
          <T size={13}>
            {flags[prefs.country]} {countries[prefs.country]}
          </T>
          {!edit && address ? (
            <>
              <View
                style={{
                  padding: 16,
                  backgroundColor: C.soft,
                  borderRadius: 10,
                  gap: 5,
                }}
              >
                <T bold>{address.name}</T>
                <T>
                  {address.line}, {address.city}
                </T>
                <T>
                  {address.region} · {address.code}
                </T>
                <T size={12} color={C.muted}>
                  {address.phone}
                </T>
              </View>
              <View style={wrap}>
                {a.addresses
                  .filter((x) => x.country === prefs.country)
                  .map((x, i) => (
                    <Chip
                      key={i}
                      active={x.line === address.line}
                      label={x.line}
                      onPress={() => A(x)}
                    />
                  ))}
              </View>
              <Btn
                secondary
                label="Edit or add an address"
                onPress={() => E(true)}
              />
              <Btn
                label="Continue to delivery"
                icon="arrow-right"
                onPress={() => S(1)}
              />
            </>
          ) : (
            <AddressForm
              key={prefs.country}
              country={prefs.country}
              initial={address}
              label="Save & continue"
              onSave={async (addr) => {
                if (await act({ type: "address", address: addr })) {
                  A(addr);
                  E(false);
                  S(1);
                }
              }}
            />
          )}
        </View>
      ) : step === 1 ? (
        <View style={{ gap: 20 }}>
          <Heading
            title="Choose delivery"
            subtitle="Each origin travels as its own shipment."
          />
          {q.shipments.map((s) => (
            <View
              key={s.origin}
              style={{
                padding: 18,
                borderRadius: 12,
                backgroundColor: C.soft,
                gap: 10,
              }}
            >
              <DeliveryOptions origin={s.origin} q={q} />
              <T size={12} color={C.muted}>
                {s.weight.toFixed(2)} kg · Estimated duties & taxes:{" "}
                {money(s.duty, prefs.currency)}
              </T>
            </View>
          ))}
          <Btn
            label="Continue to payment"
            icon="arrow-right"
            disabled={!!q.blocked.length}
            onPress={() => S(2)}
          />
        </View>
      ) : step === 2 ? (
        <View style={{ gap: 14 }}>
          <Heading
            title="Payment method"
            subtitle="A simulated transaction. Never enter real payment details."
          />
          {paymentMethods[prefs.country].map((m) => (
            <Hit
              key={m}
              onPress={() => P(m)}
              style={{
                ...row,
                borderWidth: 1,
                borderColor: payment === m ? C.brand : C.border,
                padding: 15,
                borderRadius: 10,
                backgroundColor: payment === m ? C.tint : C.surface,
              }}
            >
              <Icon
                name={m === "Demo card" ? "credit-card" : "smartphone"}
                size={20}
              />
              <T bold style={{ flex: 1 }}>
                {m}
              </T>
              <Icon
                name={payment === m ? "check-circle" : "circle"}
                color={C.brand}
              />
            </Hit>
          ))}
          <Btn label="Review order" icon="arrow-right" onPress={() => S(3)} />
        </View>
      ) : (
        <View style={{ gap: 16 }}>
          <Heading title="Review your order" />
          <View
            style={{
              backgroundColor: C.soft,
              padding: 17,
              borderRadius: 12,
              gap: 5,
            }}
          >
            <T bold>{address?.name}</T>
            <T size={13}>
              {address?.line}, {address?.city}, {address?.code}
            </T>
            <T size={12} color={C.muted}>
              {address?.phone} · {payment}
            </T>
          </View>
          {q.shipments.map((s) => (
            <View key={s.origin} style={{ gap: 8 }}>
              <T bold>
                {flags[s.origin]} {countries[s.origin]} · {s.method} ·{" "}
                {s.estimate}
              </T>
              {s.lines.map((l) => (
                <T key={l.id + l.variant} size={13}>
                  {l.qty} × {data!.products.find((p) => p.id === l.id)?.name}
                </T>
              ))}
            </View>
          ))}
          <Breakdown q={q} c={prefs.currency} />
          <Hit onPress={() => Tm(!terms)} style={row}>
            <Icon name={terms ? "check-square" : "square"} color={C.brand} />
            <T size={13} style={{ flex: 1 }}>
              I agree to the marketplace terms and estimated customs charges.
            </T>
          </Hit>
          <Hit onPress={() => open("policy", "Terms of service")}>
            <T size={12} color={C.brand}>
              Read terms of service
            </T>
          </Hit>
          {!!error && (
            <View
              style={{
                padding: 14,
                backgroundColor: "#f9e8df",
                borderRadius: 8,
              }}
            >
              <T color="#823c34">{error}</T>
            </View>
          )}
          {busy && (
            <T size={13} color={C.brand}>
              {payment.includes("MoMo")
                ? "Simulating approval on your phone…"
                : "Authorising simulated payment…"}
            </T>
          )}
          <Btn
            label={
              error
                ? "Retry payment"
                : `Place order · ${money(q.total, prefs.currency)}`
            }
            loading={busy}
            disabled={!terms || !!q.blocked.length || !!q.couponError}
            onPress={() => void place()}
          />
        </View>
      )}
      {q.blocked.map((msg) => (
        <T key={msg} color="#a74736">
          {msg}
        </T>
      ))}
      {step > 0 && !busy && (
        <Btn secondary label="Back one step" onPress={() => S(step - 1)} />
      )}
    </Page>
  );
}
