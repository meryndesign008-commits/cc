import React, { useState } from "react";
import { View } from "react-native";
import { useShop } from "../hooks/shop";
import {
  T,
  Hit,
  Icon,
  IconName,
  Photo,
  Btn,
  Chip,
  Empty,
  Heading,
  Rule,
  row,
  wrap,
  flags,
  countries,
} from "../components/ui";
import { Page } from "../components/Shell";
import { Breakdown } from "./Purchase";
import { timeline } from "../config/commerce";
import { money } from "../utils/commerce";
export function Account() {
  const { C, data, go, open, desktop } = useShop(),
    a = data!.account;
  const groups: [string, [IconName, string, string][]][] = [
    [
      "Your marketplace",
      [
        ["heart", "Wishlist", "wishlist"],
        ["package", "My orders", "orders"],
        ["map-pin", "Delivery addresses", "addresses"],
        ["credit-card", "Saved payment methods", "payments"],
        ["tag", "My coupons", "coupons"],
        ["star", "My reviews", "reviews"],
      ],
    ],
    [
      "Preferences & support",
      [
        ["settings", "Shopping preferences", "settings"],
        ["bell", "Notifications", "notifications"],
        ["help-circle", "Help centre", "help"],
        ["globe", "Shipping & customs guide", "shipping"],
      ],
    ],
    [
      "About SankoBridge",
      [
        ["compass", "Welcome tour", "intro"],
        ["file-text", "Terms of service", "policy"],
        ["shield", "Privacy policy", "policy"],
        ["rotate-ccw", "Returns policy", "policy"],
      ],
    ],
  ];
  return (
    <Page title="Your account" narrow>
      <View
        style={{
          ...row,
          padding: 21,
          borderRadius: 15,
          backgroundColor: C.tint,
          gap: 16,
        }}
      >
        <View
          style={{
            width: 53,
            height: 53,
            backgroundColor: "#e8d4c4",
            borderRadius: 30,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="user" color="#6e4b3b" size={25} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <T heading size={22}>
            {a.profile?.name || "Welcome to SankoBridge"}
          </T>
          <T color={C.muted} size={12}>
            {a.profile?.email || "Two countries. A world of possibilities."}
          </T>
        </View>
        <Btn
          small
          label={a.profile ? "Edit" : "Sign in"}
          onPress={() => open(a.profile ? "profile" : "auth")}
        />
      </View>
      {groups.map(([title, items]) => (
        <View key={title} style={{ gap: 6 }}>
          <T heading size={18}>
            {title}
          </T>
          {items.map(([ic, label, action]) => (
            <Hit
              key={label}
              onPress={() =>
                ["orders", "wishlist"].includes(action)
                  ? go(action)
                  : open(action, action === "policy" ? label : undefined)
              }
              style={{
                ...row,
                paddingVertical: 13,
                borderBottomWidth: 1,
                borderBottomColor: C.border,
                gap: 14,
              }}
            >
              <Icon name={ic} size={18} color={C.brand} />
              <T style={{ flex: 1 }}>{label}</T>
              <Icon name="chevron-right" size={16} color={C.muted} />
            </Hit>
          ))}
        </View>
      ))}
      {a.profile && (
        <View style={wrap}>
          <Btn
            secondary
            label="Sign out"
            onPress={() => open("confirm", "logout")}
          />
          <Btn
            secondary
            label="Delete account"
            onPress={() => open("confirm", "delete")}
          />
        </View>
      )}
      {__DEV__ && (
        <Btn secondary label="Developer controls" onPress={() => open("dev")} />
      )}
      <T size={11} color={C.muted}>
        SankoBridge · Mock marketplace · Version 1.0
      </T>
    </Page>
  );
}
export function Orders() {
  const { C, data, go, open } = useShop(),
    a = data!.account;
  const [tab, S] = useState("active");
  const os = a.orders.filter((o) => o.status === tab);
  return (
    <Page
      title="My orders"
      sub="From the maker's hands to your doorstep."
      narrow
    >
      {!a.profile ? (
        <Empty
          icon="package"
          title="Your orders live here"
          body="Sign in to track shipments, view receipts and reorder your favourites."
          button="Sign in to view orders"
          onPress={() => open("auth")}
        />
      ) : (
        <>
          <View style={wrap}>
            {["active", "completed", "cancelled", "returns"].map((x) => (
              <Chip
                key={x}
                label={x[0].toUpperCase() + x.slice(1)}
                active={x === tab}
                onPress={() => S(x)}
              />
            ))}
          </View>
          {os.length ? (
            os.map((o) => (
              <Hit
                key={o.id}
                onPress={() => go("order", { id: o.id })}
                style={{
                  padding: 17,
                  borderWidth: 1,
                  borderColor: C.border,
                  borderRadius: 12,
                  gap: 12,
                }}
              >
                <View style={{ ...row, justifyContent: "space-between" }}>
                  <T bold>Order {o.id}</T>
                  <T bold color={C.brand}>
                    {money(o.total, o.currency)}
                  </T>
                </View>
                <T color={C.muted} size={12}>
                  {new Date(o.date).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}{" "}
                  · {o.shipments.length} shipment
                  {o.shipments.length > 1 ? "s" : ""}
                </T>
                {o.shipments.map((s) => (
                  <View key={s.origin} style={row}>
                    <Photo
                      name={
                        data!.products.find((p) => p.id === s.lines[0].id)
                          ?.image || "tote"
                      }
                      style={{ width: 50, height: 45, borderRadius: 6 }}
                    />
                    <View style={{ flex: 1 }}>
                      <T bold size={12}>
                        {flags[s.origin]} {countries[s.origin]} →{" "}
                        {countries[o.address.country]}
                      </T>
                      <T size={12} color={C.green}>
                        {o.status === "active" || o.status === "completed"
                          ? timeline(s.method)[s.step]
                          : o.status === "cancelled"
                            ? "Cancelled"
                            : "Return requested"}
                      </T>
                    </View>
                    <Icon name="chevron-right" size={16} />
                  </View>
                ))}
              </Hit>
            ))
          ) : (
            <Empty
              icon="package"
              title={`No ${tab} orders`}
              body="Orders matching this status will appear here."
              button="Explore the marketplace"
              onPress={() => go("shop")}
            />
          )}
        </>
      )}
    </Page>
  );
}
export function OrderDetail({ id }: { id: string }) {
  const { C, data, go, open, act, notify } = useShop(),
    o = data!.account.orders.find((o) => o.id === id);
  if (!o)
    return (
      <Page title="Order details" narrow>
        <Empty
          title="Order not available"
          body="Sign in to the account that placed this order."
          button="My orders"
          onPress={() => go("orders")}
        />
      </Page>
    );
  const reorder = async () => {
    const ls = data!.account.cart.map((l) => ({ ...l }));
    let n = 0;
    for (const s of o.shipments)
      for (const l of s.lines) {
        const p = data!.products.find((p) => p.id === l.id);
        if (!p || !p.stock) continue;
        const found = ls.find((x) => x.id === l.id && x.variant === l.variant);
        if (found) found.qty = Math.min(found.qty + l.qty, p.stock);
        else ls.push({ ...l, qty: Math.min(l.qty, p.stock), selected: true });
        n++;
      }
    if (!n) {
      notify("These items are currently sold out.");
      return;
    }
    if (await act({ type: "cart", lines: ls })) go("cart");
  };
  return (
    <Page
      title={`Order ${o.id}`}
      sub={`${new Date(o.date).toLocaleDateString("en-GB")} · ${o.status === "returns" ? "Return requested" : o.status[0].toUpperCase() + o.status.slice(1)}`}
      narrow
    >
      {o.shipments.map((s, i) => (
        <View
          key={s.origin}
          style={{
            borderWidth: 1,
            borderColor: C.border,
            borderRadius: 13,
            padding: 19,
            gap: 13,
          }}
        >
          <T heading size={20}>
            Shipment {i + 1} · {s.method}
          </T>
          <View
            style={{
              ...row,
              justifyContent: "space-between",
              backgroundColor: C.tint,
              borderRadius: 9,
              padding: 15,
            }}
          >
            <T bold>
              {flags[s.origin]} {countries[s.origin]}
            </T>
            <Icon
              name={
                s.method === "Sea"
                  ? "anchor"
                  : s.method === "Air"
                    ? "send"
                    : "truck"
              }
              color={C.brand}
            />
            <T bold>
              {flags[o.address.country]} {countries[o.address.country]}
            </T>
          </View>
          <T size={12} color={C.muted}>
            Delivery estimate: {s.estimate} · {s.weight.toFixed(2)} kg
          </T>
          {s.lines.map((l) => {
            const p = data!.products.find((p) => p.id === l.id)!;
            return (
              <View key={l.id + l.variant} style={row}>
                <Photo
                  name={p.image}
                  style={{ width: 46, height: 46, borderRadius: 6 }}
                />
                <View style={{ flex: 1 }}>
                  <T bold size={13}>
                    {p.name}
                  </T>
                  <T size={12} color={C.muted}>
                    {l.qty} × {p.variants[l.variant]}
                  </T>
                </View>
                {o.status === "completed" && (
                  <Hit onPress={() => open("review", p.id)}>
                    <T bold size={12} color={C.brand}>
                      Review
                    </T>
                  </Hit>
                )}
              </View>
            );
          })}
          <Rule />
          {o.status === "cancelled" || o.status === "returns" ? (
            <T bold color={C.brand}>
              {o.status === "cancelled" ? "Cancelled" : "Return requested"} ·{" "}
              {o.reason || "Demo order"}
            </T>
          ) : (
            <View style={{ gap: 0 }}>
              {timeline(s.method).map((l, idx) => (
                <View key={l} style={{ ...row, minHeight: 31, gap: 12 }}>
                  <Icon
                    name={
                      idx < s.step
                        ? "check-circle"
                        : idx === s.step
                          ? "map-pin"
                          : "circle"
                    }
                    size={15}
                    color={idx <= s.step ? C.green : C.muted}
                  />
                  <T
                    size={12}
                    bold={idx === s.step}
                    color={idx <= s.step ? C.ink : C.muted}
                  >
                    {l}
                  </T>
                </View>
              ))}
            </View>
          )}
        </View>
      ))}
      {o.returnPhoto && (
        <Photo
          name={o.returnPhoto}
          style={{ width: 180, height: 130, borderRadius: 10 }}
        />
      )}
      <Heading title="Payment & totals" />
      <Breakdown q={o} c={o.currency} />
      <T size={12} color={C.muted}>
        {o.payment} · Locked rate: £1 = GH₵{o.fx.toFixed(2)}
      </T>
      <T bold>Deliver to</T>
      <T>
        {o.address.name} · {o.address.line}, {o.address.city}, {o.address.code}
      </T>
      <View style={wrap}>
        <Btn label="Buy again" onPress={() => void reorder()} />
        <Btn
          secondary
          label="View receipt"
          onPress={() => open("receipt", o.id)}
        />
        {o.status === "active" && o.shipments.every((s) => s.step <= 1) && (
          <Btn
            secondary
            label="Cancel order"
            onPress={() => open("cancel", o.id)}
          />
        )}{" "}
        {o.status === "completed" && Date.now() - o.date < 14 * 86400000 && (
          <Btn
            secondary
            label="Request a return"
            onPress={() => open("return", o.id)}
          />
        )}
      </View>
    </Page>
  );
}
