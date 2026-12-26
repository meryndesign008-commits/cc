import React from "react";
import { View } from "react-native";
import { Product } from "../types";
import { useShop } from "../hooks/shop";
import { Hit, T, Photo, Icon, Origin, row } from "./ui";
import { price, money } from "../utils/commerce";
export const ProductCard = React.memo(function ProductCard({
  p,
  list = false,
  move = false,
}: {
  p: Product;
  list?: boolean;
  move?: boolean;
}) {
  const { C, prefs, data, act, add, go, desktop } = useShop(),
    saved = data?.account.wishes.includes(p.id);
  const open = () => go("product", { id: p.id });
  return (
    <View
      style={{
        borderRadius: 12,
        borderWidth: 1,
        borderColor: C.border,
        overflow: "hidden",
        backgroundColor: C.surface,
        flexDirection: list ? "row" : "column",
        flex: 1,
        minWidth: 0,
      }}
    >
      <Hit
        onPress={open}
        label={`View ${p.name}`}
        style={{
          width: list ? 130 : "100%",
          aspectRatio: list ? 1 : 1.43,
          backgroundColor: "#efeeeb",
          position: "relative",
        }}
      >
        <Photo name={p.image} style={{ width: "100%", height: "100%" }} />
        {p.discount > 0 && (
          <View
            style={{
              position: "absolute",
              left: 10,
              top: 10,
              backgroundColor: "#fae6d9",
              borderRadius: 5,
              paddingHorizontal: 7,
              paddingVertical: 3,
            }}
          >
            <T size={10} bold color="#9b492e">
              −{p.discount}%
            </T>
          </View>
        )}
      </Hit>
      <Hit
        label={saved ? "Remove from wishlist" : "Add to wishlist"}
        onPress={() => void act({ type: "wish", id: p.id })}
        style={{
          position: "absolute",
          right: 9,
          top: 9,
          width: 30,
          height: 30,
          backgroundColor: saved ? "#f5d9e6" : "#ffffffed",
          borderRadius: 20,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name="heart" size={15} color={saved ? "#a83269" : "#534b50"} />
      </Hit>
      <Hit
        onPress={open}
        style={{ padding: desktop ? 13 : 10, gap: 5, flex: 1 }}
      >
        <View style={{ ...row, justifyContent: "space-between" }}>
          <Origin o={p.origin} />
          <View style={{ ...row, gap: 3 }}>
            <T color="#d58a31" size={12}>
              ★
            </T>
            <T size={11} bold>
              {p.reviews ? p.rating.toFixed(1) : "New"}
            </T>
          </View>
        </View>
        <T
          bold
          numberOfLines={2}
          size={desktop ? 14 : 13}
          style={{ minHeight: 20 }}
        >
          {p.name}
        </T>
        <View style={{ ...row, gap: 7, flexWrap: "wrap" }}>
          <T bold size={16} color={C.brand}>
            {money(price(p, prefs.currency), prefs.currency)}
          </T>
          {p.discount > 0 && (
            <T
              size={10}
              color={C.muted}
              style={{ textDecorationLine: "line-through" }}
            >
              {money(
                Math.round(price(p, prefs.currency) / (1 - p.discount / 100)),
                prefs.currency,
              )}
            </T>
          )}
        </View>
        <View style={{ ...row, gap: 5, marginTop: 2 }}>
          <Icon
            name={p.origin === prefs.country ? "truck" : "send"}
            size={11}
            color={p.origin === prefs.country ? C.green : C.muted}
          />
          <T size={10} color={p.origin === prefs.country ? C.green : C.muted}>
            {!p.stock
              ? "Out of stock"
              : p.restricted && p.origin !== prefs.country
                ? "Delivery unavailable"
                : p.origin === prefs.country
                  ? "Local delivery"
                  : "International shipping"}
          </T>
        </View>
      </Hit>
      {move && (
        <Hit
          label={`Move ${p.name} to cart`}
          disabled={!p.stock}
          onPress={async () => {
            if (await add(p)) await act({ type: "wish", id: p.id });
          }}
          style={{
            ...row,
            justifyContent: "center",
            backgroundColor: C.tint,
            padding: 11,
          }}
        >
          <Icon name="shopping-bag" size={14} color={C.brand} />
          <T bold size={12} color={C.brand}>
            Move to cart
          </T>
        </Hit>
      )}
    </View>
  );
});
export function ProductGrid({
  products,
  limit,
  list = false,
}: {
  products: Product[];
  limit?: number;
  list?: boolean;
}) {
  const { width } = useShop(),
    cols = list
      ? 1
      : width >= 1150
        ? 5
        : width >= 900
          ? 4
          : width >= 600
            ? 3
            : 2;
  return (
    <View style={{ gap: 16 }}>
      {Array.from(
        {
          length: Math.ceil(
            Math.min(products.length, limit || products.length) / cols,
          ),
        },
        (_, r) => (
          <View
            key={r}
            style={{ flexDirection: "row", gap: width >= 900 ? 17 : 10 }}
          >
            {Array.from({ length: cols }, (_, i) => {
              const p = products[r * cols + i];
              return p && r * cols + i < (limit || Infinity) ? (
                <ProductCard key={p.id} p={p} list={list} />
              ) : (
                <View key={i} style={{ flex: 1 }} />
              );
            })}
          </View>
        ),
      )}
    </View>
  );
}
