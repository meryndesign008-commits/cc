import React, { useEffect, useState } from "react";
import { Modal, Share, View, ScrollView, Platform } from "react-native";
import { useShop } from "../hooks/shop";
import { Page } from "../components/Shell";
import {
  T,
  Hit,
  Icon,
  Photo,
  Chip,
  Btn,
  Heading,
  Stepper,
  Origin,
  Rule,
  Empty,
  row,
  wrap,
  flags,
  countries,
} from "../components/ui";
import { money, price, quote } from "../utils/commerce";
import { currencies, methodsFor } from "../config/commerce";
import { ProductGrid } from "../components/ProductCard";
export default function ProductPage({ id }: { id: string }) {
  const { C, data, prefs, desktop, go, open, act, add, notify } = useShop();
  const p = data!.products.find((x) => x.id === id);
  const [variant, V] = useState(0),
    [qty, Q] = useState(1),
    [img, I] = useState(0),
    [zoom, Z] = useState(false),
    [large, L] = useState(false),
    [tab, B] = useState("Description"),
    [busy, Y] = useState(false);
  useEffect(() => {
    if (p) void act({ type: "view", value: id });
  }, [id]);
  if (!p)
    return (
      <Empty
        title="Product not found"
        body="This item is no longer in the collection."
        button="Browse products"
        onPress={() => go("shop")}
      />
    );
  const local = p.origin === prefs.country,
    blocked = p.restricted && !local,
    gallery = [p.image, p.secondImage],
    inventory = variant ? Math.min(7, p.stock) : p.stock,
    q = quote(
      [p],
      [{ id: p.id, qty: 1, variant, selected: true }],
      prefs.country,
      prefs.currency,
    ),
    s = q.shipments[0],
    saved = data!.account.wishes.includes(id),
    added = async (buy: boolean) => {
      Y(true);
      const ok = await add(p, qty, variant, buy);
      Y(false);
      if (ok && buy) {
        if (!data!.account.profile) open("auth", "checkout");
        else go("checkout");
      }
    };
  const reviews = data!.account.reviews.filter((r) => r.product === id);
  const actions = (
    <View
      style={{
        ...row,
        paddingHorizontal: desktop ? 0 : 12,
        paddingVertical: desktop ? 0 : 8,
        backgroundColor: C.surface,
      }}
    >
      <View style={{ flex: 1 }}>
        <Btn
          label="Add to cart"
          icon="shopping-bag"
          disabled={blocked || !inventory}
          loading={busy}
          onPress={() => void added(false)}
        />
      </View>
      <Btn
        secondary
        label="Buy now"
        disabled={blocked || !inventory || busy}
        onPress={() => void added(true)}
      />
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      <Page title="Product details">
        <View
          style={{
            flexDirection: desktop ? "row" : "column",
            gap: desktop ? 38 : 18,
          }}
        >
          <View style={{ flex: desktop ? 1 : undefined, gap: 10 }}>
            <Hit
              label="Open fullscreen product photo"
              onPress={() => Z(true)}
              style={{
                aspectRatio: 1.35,
                borderRadius: 15,
                overflow: "hidden",
                backgroundColor: "#ede8e1",
              }}
            >
              <Photo
                name={gallery[img]}
                fit={img === 0 ? "cover" : "contain"}
                style={{ width: "100%", height: "100%" }}
              />
              <View
                style={{
                  position: "absolute",
                  bottom: 12,
                  right: 12,
                  backgroundColor: "#ffffffd9",
                  padding: 9,
                  borderRadius: 20,
                }}
              >
                <Icon name="maximize-2" size={16} color="#45383e" />
              </View>
            </Hit>
            <View style={row}>
              {gallery.map((x, i) => (
                <Hit
                  key={i}
                  label={`View product image ${i + 1}`}
                  onPress={() => I(i)}
                  style={{
                    width: 66,
                    height: 56,
                    borderRadius: 7,
                    overflow: "hidden",
                    backgroundColor: C.soft,
                    borderWidth: 2,
                    borderColor: i === img ? C.brand : C.border,
                  }}
                >
                  <Photo
                    name={x}
                    style={{ width: "100%", height: "100%" }}
                    fit="contain"
                  />
                </Hit>
              ))}
            </View>
          </View>
          <View style={{ flex: 1, gap: 15 }}>
            <View style={{ ...row, justifyContent: "space-between" }}>
              <Origin o={p.origin} />
              <View style={row}>
                <Hit
                  label="Share product"
                  onPress={() => {
                    void Share.share({
                      message: `Discover ${p.name} on SankoBridge${Platform.OS === "web" ? ": " + window.location.href : ""}`,
                    }).catch(() =>
                      notify("Sharing is unavailable on this device."),
                    );
                  }}
                >
                  <Icon name="share-2" size={18} />
                </Hit>
                <Hit
                  label="Save product"
                  onPress={() => void act({ type: "wish", id })}
                >
                  <Icon
                    name="heart"
                    color={saved ? "#b74574" : C.ink}
                    size={20}
                  />
                </Hit>
              </View>
            </View>
            <T heading size={desktop ? 30 : 26}>
              {p.name}
            </T>
            <View style={row}>
              <T color="#c08432">★ {p.rating}</T>
              <T size={12} color={C.muted}>
                {p.reviews + reviews.length} reviews
              </T>
              <T size={12} color={C.green}>
                {inventory
                  ? inventory < 5
                    ? `Only ${inventory} left`
                    : "In stock"
                  : "Out of stock"}
              </T>
            </View>
            <View style={row}>
              <T heading color={C.brand} size={28}>
                {money(price(p, prefs.currency, variant), prefs.currency)}
              </T>
              {!!p.discount && (
                <T bold size={12} color="#a45132">
                  Save {p.discount}%
                </T>
              )}
            </View>
            {prefs.currency !== currencies[p.origin] && (
              <T size={12} color={C.muted}>
                Original price:{" "}
                {money(
                  price(p, currencies[p.origin], variant),
                  currencies[p.origin],
                )}{" "}
                · converted at demo FX
              </T>
            )}
            <Rule />
            <T bold size={13}>
              Choose your {p.category === "Footwear" ? "size" : "edition"}
            </T>
            <View style={wrap}>
              {p.variants.map((v, i) => (
                <Chip
                  key={v}
                  label={v}
                  active={variant === i}
                  onPress={() => {
                    V(i);
                    I(i);
                    Q(1);
                  }}
                />
              ))}
            </View>
            <View style={{ ...row, justifyContent: "space-between" }}>
              <T bold size={13}>
                Quantity
              </T>
              <Stepper value={qty} max={inventory} onChange={Q} />
            </View>
            <View
              style={{
                backgroundColor: blocked ? "#f9e1d9" : C.soft,
                borderRadius: 12,
                padding: 15,
                gap: 7,
              }}
            >
              <View style={row}>
                <Icon
                  name={local ? "truck" : "send"}
                  color={C.brand}
                  size={17}
                />
                <T bold>
                  {blocked
                    ? `Not available for delivery to ${countries[prefs.country]}`
                    : local
                      ? "Local delivery"
                      : "International delivery"}
                </T>
              </View>
              <T size={12}>
                {flags[p.origin]} {countries[p.origin]} → {flags[prefs.country]}{" "}
                {countries[prefs.country]}
              </T>
              <T color={C.muted} size={12}>
                {methodsFor(p.origin, prefs.country).join(" or ")} · {s.method}:{" "}
                {s.estimate} · {money(s.fee, prefs.currency)}
              </T>
              <T color={C.muted} size={11}>
                {local
                  ? "No international shipping or customs fees."
                  : `Estimated duties & taxes: ${money(s.duty, prefs.currency)}.`}
              </T>
              <Hit onPress={() => open("country")}>
                <T bold size={12} color={C.brand}>
                  Change delivery country
                </T>
              </Hit>
            </View>
            {desktop && actions}
          </View>
        </View>
        <Rule />
        <View style={wrap}>
          {["Description", "Specifications", "Reviews", "Q&A", "Returns"].map(
            (t) => (
              <Chip key={t} label={t} active={tab === t} onPress={() => B(t)} />
            ),
          )}
        </View>
        {tab === "Description" ? (
          <T style={{ lineHeight: 23 }}>{p.description}</T>
        ) : tab === "Specifications" ? (
          <View style={{ gap: 10 }}>
            {Object.entries({
              ...p.specs,
              Weight: `${p.weight} kg`,
              "Product code": p.id,
            }).map(([k, v]) => (
              <View key={k} style={{ ...row, justifyContent: "space-between" }}>
                <T color={C.muted}>{k}</T>
                <T bold>{v}</T>
              </View>
            ))}
          </View>
        ) : tab === "Reviews" ? (
          <View style={{ gap: 10 }}>
            <T heading size={22}>
              {p.reviews ? `${p.rating} / 5` : "No reviews yet"}
            </T>
            {reviews.map((r, i) => (
              <View
                key={i}
                style={{
                  padding: 14,
                  backgroundColor: C.soft,
                  borderRadius: 9,
                  gap: 5,
                }}
              >
                <T bold>
                  {r.name} · {r.stars} / 5
                </T>
                <T>{r.body}</T>
                {r.photo && (
                  <Photo
                    name={r.photo}
                    style={{ width: 120, height: 90, borderRadius: 8 }}
                  />
                )}
              </View>
            ))}
            {p.reviews > 0 && (
              <View
                style={{
                  padding: 15,
                  backgroundColor: C.soft,
                  borderRadius: 9,
                  gap: 7,
                }}
              >
                <T bold size={13}>
                  {p.origin === "GH" ? "Abena K." : "Oliver H."} · Verified demo
                  purchase
                </T>
                <T color="#b47b36">★★★★★</T>
                <T>
                  Exactly as described. The quality feels lovely and the parcel
                  arrived carefully packed.
                </T>
              </View>
            )}
            <T size={12} color={C.muted}>
              You can review your delivered purchases from My orders.
            </T>
          </View>
        ) : tab === "Q&A" ? (
          <View style={{ gap: 10 }}>
            <T bold>Where does this item ship from?</T>
            <T color={C.muted}>
              {p.city}, {countries[p.origin]}. Delivery estimates depend on your
              address.
            </T>
            <Btn
              secondary
              label="Ask the seller"
              icon="message-circle"
              onPress={() => open("chat", p.seller)}
            />
          </View>
        ) : (
          <T style={{ lineHeight: 22 }}>
            Request a return within 14 days of delivery from My orders. Items
            must be unused and in their original packaging. Your seller will
            review the request before a simulated refund is issued.
          </T>
        )}
        <Hit
          onPress={() => go("seller", { seller: p.seller })}
          style={{
            ...row,
            padding: 18,
            borderRadius: 12,
            backgroundColor: C.tint,
            gap: 15,
          }}
        >
          <Icon name="shopping-bag" size={23} color={C.brand} />
          <View style={{ flex: 1 }}>
            <T size={10} color={C.muted}>
              MEET THE SELLER
            </T>
            <T heading size={18}>
              {p.seller}
            </T>
            <T size={12} color={C.muted}>
              {p.city}, {countries[p.origin]}
            </T>
          </View>
          <Icon name="arrow-right" />
        </Hit>
        <View>
          <Heading title="You may also like" />
          <ProductGrid
            products={data!.products.filter(
              (x) => x.id !== p.id && x.category === p.category,
            )}
            limit={desktop ? 5 : 4}
          />
        </View>
        <Modal
          transparent
          visible={zoom}
          onRequestClose={() => Z(false)}
          animationType="fade"
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "#201b21f5",
              justifyContent: "center",
              padding: 20,
              gap: 20,
            }}
          >
            <View style={{ ...row, justifyContent: "space-between" }}>
              <T bold color="white">
                {p.name}
              </T>
              <Hit label="Close gallery" onPress={() => Z(false)}>
                <Icon name="x" color="white" size={25} />
              </Hit>
            </View>
            <ScrollView
              maximumZoomScale={4}
              minimumZoomScale={1}
              contentContainerStyle={{ flex: 1 }}
            >
              <Hit
                label="Toggle image zoom"
                onPress={() => L(!large)}
                style={{ flex: 1, overflow: "hidden" }}
              >
                <Photo
                  name={gallery[img]}
                  fit={large ? "cover" : "contain"}
                  style={{
                    width: "100%",
                    height: "100%",
                    transform: [{ scale: large ? 1.4 : 1 }],
                  }}
                />
              </Hit>
            </ScrollView>
            <View style={{ ...row, justifyContent: "space-between" }}>
              <Btn secondary label="Previous" onPress={() => I(img ? 0 : 1)} />
              <T color="white">{img + 1} / 2 · Tap to zoom</T>
              <Btn secondary label="Next" onPress={() => I(img ? 0 : 1)} />
            </View>
          </View>
        </Modal>
      </Page>
      {!desktop && actions}
    </View>
  );
}
