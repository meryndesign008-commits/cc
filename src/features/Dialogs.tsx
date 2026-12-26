import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  View,
  Switch,
  Share,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { useShop } from "../hooks/shop";
import { api } from "../services/api";
import {
  Btn,
  Chip,
  Empty,
  Field,
  Heading,
  Hit,
  Icon,
  Rule,
  T,
  row,
  wrap,
  countries,
  flags,
} from "../components/ui";
import { Country } from "../types";
import { config, demo, paymentMethods } from "../config/commerce";
import { money } from "../utils/commerce";
import { Breakdown } from "./Purchase";
import AddressForm from "../components/AddressForm";
const faqs = [
  [
    "How does cross-border shopping work?",
    "Shop from Ghanaian and British sellers in one cart. We split products by their country of origin. Each shipment has its own delivery method and tracking.",
  ],
  [
    "How are duties calculated?",
    "Estimated duties apply to international goods only. The marketplace displays the estimate before payment. Local orders never incur international shipping or duties.",
  ],
  [
    "How do I track a shipment?",
    "Open My orders, select an order and follow the timeline for each shipment. Status updates also appear in Notifications.",
  ],
  [
    "Can I return a product?",
    "Open a completed order within 14 days and choose Request a return. Add your reason and an optional photo.",
  ],
  [
    "Is payment real?",
    "No. All payments, social sign-ins, OTP codes, stock updates and tracking events in this app are simulated. Do not enter actual card or bank details.",
  ],
  [
    "Can I change my currency?",
    "Open Shopping preferences and choose GBP, GHS or Automatic. Automatic follows the delivery country. Your order keeps the exchange rate used at checkout.",
  ],
];
const titles: Record<string, string> = {
  country: "Delivery destination",
  intro: "Meet SankoBridge",
  auth: "Welcome to SankoBridge",
  notifications: "Notifications",
  settings: "Shopping preferences",
  help: "Help centre",
  shipping: "Shipping & customs",
  addresses: "Delivery addresses",
  address: "Add an address",
  payments: "Saved payment methods",
  coupons: "Your coupons",
  reviews: "My reviews",
  chat: "Messages",
  profile: "Edit profile",
  confirm: "Confirm your choice",
  receipt: "Order receipt",
  return: "Request a return",
  cancel: "Cancel order",
  review: "Write a review",
  dev: "Developer controls",
};
function Auth({ after }: { after?: string }) {
  const { C, refresh, notify, setSheet, go } = useShop();
  const [mode, M] = useState<"login" | "signup" | "forgot">("login"),
    [email, E] = useState(""),
    [pass, P] = useState(""),
    [name, N] = useState(""),
    [otp, O] = useState(""),
    [sent, S] = useState(false),
    [busy, B] = useState(false),
    [error, R] = useState("");
  async function submit(social?: "Google" | "Apple", demoLogin = false) {
    if (busy) return;
    R("");
    B(true);
    try {
      if (mode === "forgot" && !social) {
        if (!sent) {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
            throw Error("Enter a valid email address.");
          S(true);
          return;
        }
        await api.resetPassword(email.trim().toLowerCase(), otp, pass);
        M("login");
        S(false);
        P("");
        notify("Password reset. Sign in with your new password.");
        return;
      }
      await api.auth(
        social || (mode === "signup" ? "signup" : "login"),
        demoLogin ? demo.email : email,
        demoLogin ? demo.password : pass,
        name,
      );
      await refresh();
      setSheet(null);
      notify("You’re signed in. Welcome to the marketplace.");
      if (after === "checkout") go("checkout");
    } catch (e) {
      R(e instanceof Error ? e.message : "Please try again.");
    } finally {
      B(false);
    }
  }
  return (
    <View style={{ gap: 14 }}>
      <T color={C.muted}>
        {mode === "forgot"
          ? "Recover your demo account with a mock one-time code."
          : "A bridge between Ghana and the UK. Sign in to keep your finds and track your orders."}
      </T>
      {mode !== "forgot" && (
        <View style={wrap}>
          <Chip
            label="Sign in"
            active={mode === "login"}
            onPress={() => {
              M("login");
              R("");
            }}
          />
          <Chip
            label="Create account"
            active={mode === "signup"}
            onPress={() => {
              M("signup");
              R("");
            }}
          />
        </View>
      )}
      {mode === "signup" && (
        <Field
          label="Full name"
          value={name}
          onChangeText={N}
          placeholder="Your full name"
        />
      )}
      <Field
        label="Email address"
        value={email}
        onChangeText={E}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="you@example.com"
      />
      {(mode !== "forgot" || sent) && (
        <Field
          label={mode === "forgot" ? "New demo password" : "Demo password"}
          secureTextEntry
          value={pass}
          onChangeText={P}
          placeholder="At least 8 characters"
        />
      )}
      {mode === "forgot" && sent && (
        <>
          <T size={12} color={C.brand}>
            Demo OTP: 246810. No SMS or email is sent.
          </T>
          <Field
            label="Six-digit code"
            value={otp}
            onChangeText={O}
            keyboardType="number-pad"
            maxLength={6}
          />
        </>
      )}
      {!!error && (
        <T size={12} color="#a44135">
          {error}
        </T>
      )}
      <Btn
        loading={busy}
        label={
          mode === "signup"
            ? "Create demo account"
            : mode === "forgot"
              ? sent
                ? "Reset password"
                : "Request demo code"
              : "Sign in"
        }
        onPress={() => void submit()}
      />
      <Hit
        onPress={() => {
          M(mode === "forgot" ? "login" : "forgot");
          R("");
        }}
      >
        <T color={C.brand} bold size={12}>
          {mode === "forgot" ? "Back to sign in" : "Forgot password?"}
        </T>
      </Hit>
      {mode !== "forgot" && (
        <>
          <Rule />
          <View
            style={{
              backgroundColor: C.tint,
              borderRadius: 10,
              padding: 14,
              gap: 6,
            }}
          >
            <T bold size={13}>
              Take the demo account for a spin
            </T>
            <T size={12}>
              {demo.email} · {demo.password}
            </T>
            <Btn
              secondary
              small
              label="Sign in with demo account"
              disabled={busy}
              onPress={() => void submit(undefined, true)}
            />
          </View>
          <View style={wrap}>
            <Btn
              small
              secondary
              label="Demo Google sign-in"
              disabled={busy}
              onPress={() => void submit("Google")}
            />
            <Btn
              small
              secondary
              label="Demo Apple sign-in"
              disabled={busy}
              onPress={() => void submit("Apple")}
            />
          </View>
        </>
      )}
    </View>
  );
}
function Content({ kind, value }: { kind: string; value?: string }) {
  const { C, data, prefs, go, open, act, notify, refresh, setSheet } =
      useShop(),
    a = data?.account;
  const [text, S] = useState(kind === "profile" ? a?.profile?.name || "" : ""),
    [choice, K] = useState(""),
    [stars, Stars] = useState(5),
    [photo, Photo] = useState(""),
    [busy, B] = useState(false),
    [error, E] = useState("");
  const done = () => setSheet(null);
  const attach = async () => {
    try {
      const r = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.4,
        base64: true,
      });
      if (!r.canceled) {
        const image = r.assets[0];
        if ((image.base64?.length || 0) > 2500000) {
          E("Choose a smaller photo (under 2 MB).");
          return;
        }
        Photo(
          image.base64 ? `data:image/jpeg;base64,${image.base64}` : image.uri,
        );
      }
    } catch {
      E("Photo access is unavailable. You can submit without a photo.");
    }
  };
  if (kind === "auth") return <Auth after={value} />;
  if (kind === "intro")
    return (
      <View style={{ gap: 18 }}>
        <View
          style={{
            padding: 23,
            backgroundColor: "#f5dfce",
            borderRadius: 14,
            gap: 10,
          }}
        >
          <T bold size={10} color="#80543f" style={{ letterSpacing: 1.4 }}>
            THE TWO-WAY MARKETPLACE
          </T>
          <T heading size={30} color="#512c3d">
            From Accra to London.\nAnd back again.
          </T>
          <T size={13} color="#725a57">
            Shop local makers and cross-border discoveries in one place.
          </T>
        </View>
        {choice === "country" ? (
          <>
            <T bold>Where are you shopping from?</T>
            <T size={12} color={C.muted}>
              Start with your delivery country. You can change it at any time.
            </T>
            <View style={wrap}>
              {(["GH", "UK"] as Country[]).map((c) => (
                <Chip
                  key={c}
                  label={`${flags[c]} ${countries[c]}`}
                  active={prefs.country === c}
                  onPress={() => prefs.countryTo(c)}
                />
              ))}
            </View>
            <Btn
              label="Start exploring"
              icon="arrow-right"
              onPress={() => go("home")}
            />
          </>
        ) : (
          <>
            <T>
              Every item shows its origin. Local finds travel locally;
              international finds arrive by Air or Sea, with shipping and
              estimated duties shown before payment.
            </T>
            <Btn
              label="Choose your country"
              icon="arrow-right"
              onPress={() => K("country")}
            />
          </>
        )}
      </View>
    );
  if (kind === "country")
    return (
      <View style={{ gap: 14 }}>
        <T color={C.muted}>
          Where should we deliver your finds? Shipping, eligibility and duties
          update with your destination.
        </T>
        {(["GH", "UK"] as Country[]).map((c) => (
          <Hit
            key={c}
            onPress={() => {
              prefs.countryTo(c);
              done();
              notify(`Delivery destination updated to ${countries[c]}.`);
            }}
            style={{
              ...row,
              padding: 16,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: prefs.country === c ? C.brand : C.border,
              backgroundColor: prefs.country === c ? C.tint : C.surface,
            }}
          >
            <T size={27}>{flags[c]}</T>
            <View style={{ flex: 1 }}>
              <T bold>{countries[c]}</T>
              <T size={12} color={C.muted}>
                {c === "GH" ? "Ghanaian cedi · GH₵" : "British pound · £"}
              </T>
            </View>
            <Icon
              name={prefs.country === c ? "check-circle" : "circle"}
              color={C.brand}
            />
          </Hit>
        ))}
      </View>
    );
  if (kind === "settings")
    return (
      <View style={{ gap: 16 }}>
        <T bold>Delivery country</T>
        <View style={wrap}>
          {(["GH", "UK"] as Country[]).map((c) => (
            <Chip
              key={c}
              label={`${flags[c]} ${countries[c]}`}
              active={prefs.country === c}
              onPress={() => prefs.countryTo(c)}
            />
          ))}
        </View>
        <T bold>Display currency</T>
        <View style={wrap}>
          {(["Automatic", "GHS", "GBP"] as const).map((c) => (
            <Chip
              key={c}
              label={c}
              active={
                c === "Automatic"
                  ? !prefs.manual
                  : prefs.currency === c && prefs.manual
              }
              onPress={() => prefs.currencyTo(c)}
            />
          ))}
        </View>
        <T bold>Appearance</T>
        <View style={wrap}>
          {(["Light", "Dark", "System"] as const).map((c) => (
            <Chip
              key={c}
              label={c}
              active={prefs.theme === c}
              onPress={() => prefs.setTheme(c)}
            />
          ))}
        </View>
        <Rule />
        {(
          [
            ["promos", "Promo & price-drop messages"],
            ["alerts", "Order update messages"],
          ] as const
        ).map(([k, l]) => (
          <View key={k} style={{ ...row, justifyContent: "space-between" }}>
            <T size={13}>{l}</T>
            <Switch
              value={prefs[k]}
              onValueChange={() => prefs.toggle(k)}
              accessibilityLabel={l}
            />
          </View>
        ))}
        <T size={12} color={C.muted}>
          Preferences control which messages appear in your notification feed.
          Settings are saved automatically.
        </T>
        <Btn label="Done" onPress={done} />
      </View>
    );
  if (kind === "notifications") {
    const ns =
      a?.notifications.filter((n) => (n.order ? prefs.alerts : prefs.promos)) ||
      [];
    return (
      <View style={{ gap: 12 }}>
        <Hit onPress={() => void act({ type: "seen" })}>
          <T bold color={C.brand} size={12}>
            Mark all as read
          </T>
        </Hit>
        {ns.length ? (
          ns.map((n) => (
            <Hit
              key={n.id}
              onPress={async () => {
                await act({ type: "seen", id: n.id });
                if (n.order) go("order", { id: n.order });
                else if (n.product) go("product", { id: n.product });
                else open("coupons");
              }}
              style={{
                padding: 14,
                backgroundColor: n.read ? C.soft : C.tint,
                borderRadius: 10,
                gap: 7,
              }}
            >
              <T bold>
                {!n.read ? "• " : ""}
                {n.title}
              </T>
              <T size={13} color={C.muted}>
                {n.body}
              </T>
              <T size={10} color={C.muted}>
                {new Date(n.date).toLocaleDateString("en-GB")} ·{" "}
                {n.read ? "Read" : "Unread"}
              </T>
            </Hit>
          ))
        ) : (
          <Empty
            icon="bell"
            title="You're all caught up"
            body="Messages matching your preferences appear here."
          />
        )}
      </View>
    );
  }
  if (kind === "help")
    return (
      <View style={{ gap: 14 }}>
        <Field
          placeholder="Search help articles"
          value={text}
          onChangeText={S}
        />
        {faqs
          .filter((f) => f.join(" ").toLowerCase().includes(text.toLowerCase()))
          .map(([q, answer]) => (
            <Hit
              key={q}
              onPress={() => K(choice === q ? "" : q)}
              style={{
                paddingVertical: 11,
                borderBottomWidth: 1,
                borderBottomColor: C.border,
                gap: 8,
              }}
            >
              <View style={{ ...row, justifyContent: "space-between" }}>
                <T bold size={13} style={{ flex: 1 }}>
                  {q}
                </T>
                <Icon name={choice === q ? "minus" : "plus"} size={15} />
              </View>
              {choice === q && (
                <T size={13} color={C.muted} style={{ lineHeight: 21 }}>
                  {answer}
                </T>
              )}
            </Hit>
          ))}
        {!faqs.some((f) =>
          f.join(" ").toLowerCase().includes(text.toLowerCase()),
        ) && (
          <T color={C.muted}>
            No matching articles. Try asking our support assistant.
          </T>
        )}
        <Btn
          label="Chat with support"
          icon="message-circle"
          onPress={() => open("chat", "SankoBridge Support")}
        />
        <Btn
          secondary
          label="Shipping & customs guide"
          onPress={() => open("shipping")}
        />
      </View>
    );
  if (kind === "chat") {
    const shop = value || "SankoBridge Support";
    return (
      <View style={{ gap: 13 }}>
        <T bold>{shop}</T>
        <T size={12} color={C.muted}>
          Demo conversation · automated replies
        </T>
        {!a?.chats[shop]?.length && (
          <T color={C.muted}>Ask about delivery, returns or product stock.</T>
        )}
        {(a?.chats[shop] || []).map((m, i) => (
          <View
            key={i}
            style={{
              alignSelf: m.who === "shop" ? "flex-start" : "flex-end",
              maxWidth: "87%",
              padding: 12,
              borderRadius: 10,
              backgroundColor: m.who === "shop" ? C.soft : C.tint,
            }}
          >
            <T size={11} bold>
              {m.who === "shop" ? shop : "You"}
            </T>
            <T size={13} style={{ lineHeight: 20, marginTop: 3 }}>
              {m.text}
            </T>
          </View>
        ))}
        <Field
          label="Your message"
          placeholder="Write a message…"
          multiline
          value={text}
          onChangeText={S}
        />
        <Btn
          label="Send message"
          icon="send"
          disabled={!text.trim()}
          loading={busy}
          onPress={async () => {
            B(true);
            if (await act({ type: "message", shop, text: text.trim() })) S("");
            B(false);
          }}
        />
      </View>
    );
  }
  if (kind === "shipping")
    return (
      <View style={{ gap: 14 }}>
        <T color={C.muted}>
          Delivery follows the item’s origin and your delivery address, not your
          browsing location.
        </T>
        {(["GH", "UK"] as const).map((c) => (
          <View
            key={c}
            style={{
              padding: 14,
              backgroundColor: C.soft,
              borderRadius: 10,
              gap: 6,
            }}
          >
            <T bold>
              {flags[c]} Local in {countries[c]}
            </T>
            <T size={13}>
              Local delivery:{" "}
              {money(config.local[c], c === "GH" ? "GHS" : "GBP")} ·{" "}
              {config.estimates["Local delivery"]}. Pickup: free ·{" "}
              {config.estimates.Pickup}. No international duties.
            </T>
          </View>
        ))}
        <T bold>Cross-border shipments</T>
        <T size={13}>
          Air: {config.estimates.Air}, from {money(config.air.base, "GHS")} +{" "}
          {money(config.air.perKg, "GHS")} per kg. Sea: {config.estimates.Sea},
          from {money(config.sea.base, "GHS")} +{" "}
          {money(config.sea.perKg, "GHS")} per kg.
        </T>
        <T size={13}>
          Estimated duties & taxes: {config.duty.GH * 100}% for Ghana and{" "}
          {config.duty.UK * 100}% for UK destinations. These are fictional demo
          rates, not tax advice.
        </T>
        <T size={13}>
          Mixed-origin carts travel as two independent shipments.
          Export-restricted goods must be removed before checkout.
        </T>
      </View>
    );
  if (kind === "addresses")
    return (
      <View style={{ gap: 12 }}>
        {a?.addresses.length ? (
          a.addresses.map((x, i) => (
            <View
              key={i}
              style={{
                padding: 14,
                borderRadius: 10,
                backgroundColor: C.soft,
                gap: 5,
              }}
            >
              <T bold>
                {flags[x.country]} {x.name}
              </T>
              <T size={13}>
                {x.line}, {x.city}, {x.code}
              </T>
              <T size={12} color={C.muted}>
                {x.phone}
              </T>
              <View style={wrap}>
                <Hit onPress={() => open("address", String(i))}>
                  <T size={12} bold color={C.brand}>
                    Edit
                  </T>
                </Hit>
                <Hit
                  onPress={() => void act({ type: "removeAddress", index: i })}
                >
                  <T size={12} color={C.muted}>
                    Remove
                  </T>
                </Hit>
              </View>
            </View>
          ))
        ) : (
          <T color={C.muted}>
            No saved addresses. Add a destination for your next delivery.
          </T>
        )}
        <Btn label="Add address" icon="plus" onPress={() => open("address")} />
      </View>
    );
  if (kind === "address") {
    const idx = value === undefined ? undefined : Number(value),
      init = idx !== undefined ? a?.addresses[idx] : undefined,
      c = init?.country || (choice as Country) || prefs.country;
    return (
      <View style={{ gap: 15 }}>
        {!init && (
          <View style={wrap}>
            {(["GH", "UK"] as const).map((x) => (
              <Chip
                key={x}
                label={countries[x]}
                active={c === x}
                onPress={() => K(x)}
              />
            ))}
          </View>
        )}
        <AddressForm
          key={c}
          country={c}
          initial={init}
          onSave={async (address) => {
            if (await act({ type: "address", address, index: idx }))
              open("addresses");
          }}
        />
      </View>
    );
  }
  if (kind === "payments")
    return (
      <View style={{ gap: 13 }}>
        <T color={C.muted}>
          Choose your saved demo methods. No card numbers or banking details are
          collected.
        </T>
        {paymentMethods[prefs.country].map((m) => (
          <Hit
            key={m}
            onPress={() => void act({ type: "payment", value: m })}
            style={{
              ...row,
              backgroundColor: C.soft,
              padding: 15,
              borderRadius: 9,
            }}
          >
            <Icon name="credit-card" />
            <T style={{ flex: 1 }}>{m}</T>
            <Icon
              name={a?.payments.includes(m) ? "check-square" : "square"}
              color={C.brand}
            />
          </Hit>
        ))}
      </View>
    );
  if (kind === "coupons")
    return (
      <View style={{ gap: 14 }}>
        {Object.entries(config.coupons).map(([k, v]) => (
          <View
            key={k}
            style={{
              padding: 20,
              borderRadius: 12,
              backgroundColor: C.tint,
              gap: 7,
            }}
          >
            <T color={C.brand} heading size={25}>
              {v.percent}% off your finds
            </T>
            <T bold>{k}</T>
            <T color={C.muted} size={12}>
              Minimum merchandise spend {money(v.minGhs, "GHS")} or equivalent.
              Enter this code in your cart.
            </T>
          </View>
        ))}
        <Btn label="Shop the marketplace" onPress={() => go("shop")} />
      </View>
    );
  if (kind === "profile")
    return (
      <View style={{ gap: 14 }}>
        <Field label="Display name" value={text} onChangeText={S} />
        <T size={12} color={C.muted}>
          {a?.profile?.email}
        </T>
        <Btn
          label="Save profile"
          disabled={text.trim().length < 2}
          onPress={async () => {
            if (await act({ type: "profile", name: text.trim() })) {
              done();
              notify("Profile updated");
            }
          }}
        />
      </View>
    );
  if (kind === "reviews")
    return (
      <View style={{ gap: 12 }}>
        {a?.reviews.length ? (
          a.reviews.map((r) => (
            <Hit
              key={r.product}
              onPress={() => go("product", { id: r.product })}
              style={{
                padding: 14,
                backgroundColor: C.soft,
                borderRadius: 9,
                gap: 6,
              }}
            >
              <T bold>{data?.products.find((p) => p.id === r.product)?.name}</T>
              <T color={C.accent}>{"★".repeat(r.stars)}</T>
              <T>{r.body}</T>
            </Hit>
          ))
        ) : (
          <Empty
            icon="star"
            title="Tell the story of your finds"
            body="After delivery, open your order to leave a product review."
            button="View orders"
            onPress={() => go("orders")}
          />
        )}
      </View>
    );
  if (kind === "confirm")
    return (
      <View style={{ gap: 16 }}>
        <T>
          {value === "delete"
            ? "Delete this demo account and its saved orders, addresses, messages and wishlist? This cannot be undone."
            : "Sign out of your account? Your orders and wishlist will be saved for your next visit."}
        </T>
        <Btn
          label={value === "delete" ? "Delete my account" : "Sign out"}
          onPress={async () => {
            await api.logout(value === "delete");
            await refresh();
            go("home");
            notify(value === "delete" ? "Account deleted" : "Signed out");
          }}
        />
        <Btn secondary label="Keep my account" onPress={done} />
      </View>
    );
  if (kind === "receipt") {
    const o = a?.orders.find((x) => x.id === value);
    return o ? (
      <View style={{ gap: 13 }}>
        <T heading size={22}>
          SankoBridge
        </T>
        <T bold>{o.id}</T>
        <T size={12} color={C.muted}>
          {new Date(o.date).toLocaleString("en-GB")} · Simulated transaction
        </T>
        <T>
          {o.address.name} · {o.address.line}, {o.address.city}
        </T>
        {o.shipments.map((s) => (
          <View key={s.origin} style={{ gap: 6 }}>
            <T bold>
              {flags[s.origin]} {s.method}
            </T>
            {s.lines.map((l) => (
              <T key={l.id + l.variant} size={12}>
                {l.qty} × {data?.products.find((p) => p.id === l.id)?.name}
              </T>
            ))}
          </View>
        ))}
        <Rule />
        <Breakdown q={o} c={o.currency} />
        <T size={12}>
          {o.payment} · FX locked at {o.fx} GHS per GBP
        </T>
        <Btn
          secondary
          label="Share receipt"
          icon="share-2"
          onPress={() =>
            void Share.share({
              message: `SankoBridge demo receipt ${o.id}\n${o.address.name}\nSubtotal ${money(o.subtotal, o.currency)}\nShipping ${money(o.shipping, o.currency)}\nEstimated duties ${money(o.duties, o.currency)}\nCoupon −${money(o.discount, o.currency)}\nTotal ${money(o.total, o.currency)}\n${o.payment}`,
            }).catch(() =>
              notify("Receipt sharing is unavailable on this device."),
            )
          }
        />
      </View>
    ) : null;
  }
  if (kind === "review" || kind === "return" || kind === "cancel")
    return (
      <View style={{ gap: 13 }}>
        <T color={C.muted}>
          {kind === "cancel"
            ? "Eligible shipments will be cancelled and their stock restored."
            : kind === "return"
              ? "Tell us why you would like to return your order. Your seller will review the request."
              : "Share your experience with this verified purchase."}
        </T>
        {kind === "review" && (
          <View style={wrap}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Hit key={n} label={`Rate ${n} stars`} onPress={() => Stars(n)}>
                <T size={30} color={n <= stars ? "#c9933a" : C.muted}>
                  ★
                </T>
              </Hit>
            ))}
          </View>
        )}
        <Field
          label={kind === "review" ? "Your review" : "Reason"}
          multiline
          value={text}
          onChangeText={S}
          placeholder="Add a few details (at least 5 characters)"
        />
        {kind !== "cancel" && (
          <Btn
            secondary
            label={photo ? "Replace photo" : "Attach a photo (optional)"}
            icon="image"
            onPress={() => void attach()}
          />
        )}{" "}
        {!!photo && (
          <Image
            source={{ uri: photo }}
            style={{ width: 110, height: 80, borderRadius: 8 }}
          />
        )}
        {!!error && <T color="#a44135">{error}</T>}
        <Btn
          loading={busy}
          disabled={text.trim().length < 5}
          label={
            kind === "review"
              ? "Publish review"
              : kind === "return"
                ? "Submit return request"
                : "Confirm cancellation"
          }
          onPress={async () => {
            B(true);
            const ok = await act(
              kind === "review"
                ? {
                    type: "review",
                    review: {
                      product: value!,
                      stars,
                      body: text.trim(),
                      photo: photo || undefined,
                      name: a?.profile?.name || "Shopper",
                      date: Date.now(),
                    },
                  }
                : {
                    type: kind,
                    id: value!,
                    reason: text.trim(),
                    photo: photo || undefined,
                  },
            );
            B(false);
            if (ok) {
              done();
              notify(kind === "review" ? "Review published" : "Order updated");
            }
          }}
        />
      </View>
    );
  if (kind === "policy")
    return (
      <View style={{ gap: 14 }}>
        <T heading size={21}>
          {value}
        </T>
        <T style={{ lineHeight: 23 }}>
          {value === "Privacy policy"
            ? "This demo keeps your marketplace data on this device. Orders, favourites, addresses and messages are stored locally. Native session tokens use SecureStore. Web sessions use session storage. No payment card numbers or CVVs are collected. Delete your demo account in Account to remove its records."
            : value === "Returns policy"
              ? "Request a return within 14 days of a completed order. Products must be unused with original packaging. Include your reason and an optional photo. Each request is connected to the original order. This demo records return requests and does not move real funds."
              : "SankoBridge is a simulated two-way marketplace. Prices, discounts, exchange rates, stock, seller profiles and delivery estimates are demonstration data. Placing an order does not charge a payment method or purchase real goods. Delivery eligibility is based on the product origin and delivery country. Exchange rates are locked when an order is placed."}
        </T>
      </View>
    );
  if (kind === "dev" && __DEV__)
    return (
      <View style={{ gap: 12 }}>
        <T color={C.muted}>
          Development-only controls. Network and offline switches toggle on each
          press.
        </T>
        {[
          ["offline", "Toggle offline"],
          ["network", "Toggle network errors"],
          ["payment", "Fail next payment"],
          ["advance", "Advance shipment statuses"],
          ["reset", "Reset all demo data"],
        ].map(([k, l]) => (
          <Btn
            key={k}
            secondary
            label={l}
            onPress={async () => {
              if (k === "reset" && choice !== "reset") {
                K("reset");
                E("Press Reset all demo data again to confirm.");
                return;
              }
              await api.dev(k);
              K("");
              E(`${l}: applied.`);
              await refresh();
            }}
          />
        ))}
        <T size={12}>{error}</T>
      </View>
    );
  return null;
}
export default function Dialogs() {
  const { C, sheet, setSheet, desktop } = useShop();
  if (!sheet) return null;
  return (
    <Modal
      transparent
      visible
      animationType="fade"
      onRequestClose={() => setSheet(null)}
      accessibilityViewIsModal
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          flex: 1,
          backgroundColor: "#24151f70",
          alignItems: "center",
          justifyContent: desktop ? "center" : "flex-end",
          padding: desktop ? 22 : 0,
        }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 530,
            maxHeight: desktop ? "88%" : "92%",
            backgroundColor: C.surface,
            borderRadius: desktop ? 17 : 20,
            padding: desktop ? 25 : 20,
            paddingBottom: 24,
            gap: 18,
          }}
        >
          <View style={{ ...row, justifyContent: "space-between" }}>
            <T heading size={23} style={{ flex: 1 }}>
              {sheet.kind === "policy"
                ? "Marketplace policies"
                : titles[sheet.kind] || "SankoBridge"}
            </T>
            <Hit
              label="Close dialog"
              onPress={() => setSheet(null)}
              style={{
                height: 33,
                width: 33,
                borderRadius: 20,
                backgroundColor: C.soft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="x" size={18} />
            </Hit>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Content
              key={sheet.kind + (sheet.value || "")}
              kind={sheet.kind}
              value={sheet.value}
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
