import React, { useState } from "react";
import { View, TextInput, ScrollView } from "react-native";
import { useGlobalSearchParams } from "expo-router";
import { useShop } from "../hooks/shop";
import { useSuggestions } from "../hooks/catalog";
import { Brand, Icon, Hit, T, row, IconName, locationText } from "./ui";
export function Header() {
  const { C, data, desktop, wide, go, open, prefs, act } = useShop(),
    p = useGlobalSearchParams<{ page?: string; q?: string }>();
  const [search, S] = useState(""),
    [focused, Focus] = useState(false);
  const suggestions = useSuggestions(search, focused);
  const submit = () => {
    const term = search.trim();
    Focus(false);
    S("");
    if (term) void act({ type: "search", value: term });
    go("shop", { q: term });
  };
  const page = p.page || "home",
    cart = data?.account.cart.reduce((s, l) => s + l.qty, 0) || 0;
  const unread =
    data?.account.notifications.filter(
      (n) => !n.read && (n.order ? prefs.alerts : prefs.promos),
    ).length || 0;
  const nav = (
    label: string,
    icon: IconName,
    to: string,
    extra: Record<string, string> = {},
  ) => (
    <Hit
      key={label}
      onPress={() => go(to, extra)}
      style={{
        ...row,
        gap: 7,
        minHeight: 44,
        paddingHorizontal: 4,
        borderBottomWidth: 2,
        borderBottomColor: page === to ? C.brand : "transparent",
      }}
    >
      <Icon name={icon} size={15} color={page === to ? C.brand : C.muted} />
      <T size={12} bold={page === to} color={page === to ? C.brand : C.muted}>
        {label}
      </T>
    </Hit>
  );
  const searchBar = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: C.soft,
        borderWidth: 1,
        borderColor: C.border,
        borderRadius: 9,
        paddingLeft: 15,
        height: 43,
        flex: 1,
      }}
    >
      <Icon name="search" size={17} color={C.muted} />
      <TextInput
        accessibilityLabel="Search products"
        value={search}
        onChangeText={S}
        onSubmitEditing={submit}
        onFocus={() => Focus(true)}
        onBlur={() => setTimeout(() => Focus(false), 180)}
        placeholder="Search products, brands and more..."
        placeholderTextColor={C.muted}
        returnKeyType="search"
        style={{
          flex: 1,
          fontFamily: "DM",
          fontSize: 13,
          paddingHorizontal: 10,
          color: C.ink,
          height: 42,
        }}
      />
      <Hit
        label="Submit search"
        onPress={submit}
        style={{ padding: 8, marginRight: 5 }}
      >
        <Icon name="arrow-right" size={15} color={C.muted} />
      </Hit>
      {focused && search.trim().length > 1 && (
        <View
          style={{
            position: "absolute",
            top: 46,
            left: 0,
            right: 0,
            zIndex: 50,
            backgroundColor: C.surface,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: C.border,
            padding: 10,
            gap: 3,
          }}
        >
          <T size={10} bold color={C.muted} style={{ letterSpacing: 1 }}>
            PRODUCT SUGGESTIONS
          </T>
          {suggestions.data?.map((p) => (
            <Hit
              key={p.id}
              onPress={() => {
                Focus(false);
                S("");
                void act({ type: "search", value: search });
                go("product", { id: p.id });
              }}
              style={{ ...row, minHeight: 37, gap: 8 }}
            >
              <Icon name="search" size={13} color={C.muted} />
              <T size={12} style={{ flex: 1 }}>
                {p.name}
              </T>
            </Hit>
          ))}
          <Hit onPress={submit} style={{ ...row, paddingVertical: 9 }}>
            <T size={12} color={C.brand} bold>
              See results for “{search.trim()}”
            </T>
            <Icon name="arrow-right" size={13} color={C.brand} />
          </Hit>
        </View>
      )}
    </View>
  );
  return (
    <View
      style={{
        backgroundColor: C.surface,
        zIndex: 20,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
      }}
    >
      {desktop && (
        <View style={{ backgroundColor: "#4d243d" }}>
          <View
            style={{
              maxWidth: 1560,
              width: "100%",
              alignSelf: "center",
              paddingHorizontal: 40,
              height: 27,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View style={{ ...row, gap: 7 }}>
              <Icon name="globe" size={11} color="#edd3df" />
              <T size={10} color="#f6e6ee" style={{ letterSpacing: 0.25 }}>
                Your Ghana ↔ UK marketplace
              </T>
            </View>
            <Hit onPress={() => open("help")} style={{ ...row, gap: 5 }}>
              <T size={10} color="#f3e5ec">
                Help centre
              </T>
              <Icon name="arrow-up-right" size={11} color="#f3e5ec" />
            </Hit>
          </View>
        </View>
      )}
      <View
        style={{
          alignSelf: "center",
          maxWidth: 1560,
          width: "100%",
          paddingHorizontal: desktop ? 40 : 16,
          paddingVertical: desktop ? 19 : 12,
          gap: desktop ? 26 : 10,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <Hit label="SankoBridge home" onPress={() => go("home")}>
          <Brand small={!desktop} />
        </Hit>
        {desktop && searchBar}
        <View style={{ flex: desktop ? undefined : 1 }} />
        {desktop && (
          <Hit onPress={() => open("country")} style={{ ...row, gap: 9 }}>
            <Icon name="map-pin" size={19} color={C.brand} />
            <View>
              <T size={10} color={C.muted}>
                Deliver to
              </T>
              <View style={{ ...row, gap: 4 }}>
                <T size={12} bold>
                  {locationText(prefs.country)}
                </T>
                <Icon name="chevron-down" size={13} />
              </View>
            </View>
          </Hit>
        )}
        <View style={{ ...row, gap: desktop ? 17 : 10 }}>
          <Hit
            label="Notifications"
            onPress={() => open("notifications")}
            style={{ position: "relative", padding: 5 }}
          >
            <Icon name="bell" size={20} />
            {unread > 0 && (
              <View
                style={{
                  minWidth: 14,
                  height: 14,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#bf6744",
                  borderRadius: 8,
                  position: "absolute",
                  right: -1,
                  top: 0,
                  borderColor: C.surface,
                  borderWidth: 1,
                }}
              >
                <T size={8} bold color="#fff">
                  {unread > 9 ? "9+" : unread}
                </T>
              </View>
            )}
          </Hit>
          {desktop && (
            <Hit
              label="Shopping cart"
              onPress={() => go("cart")}
              style={{ padding: 5, position: "relative" }}
            >
              <Icon name="shopping-bag" size={20} />
              {cart > 0 && (
                <View
                  style={{
                    position: "absolute",
                    right: -4,
                    top: -4,
                    paddingHorizontal: 4,
                    backgroundColor: C.brand,
                    borderRadius: 8,
                  }}
                >
                  <T color={C.surface} size={9}>
                    {cart}
                  </T>
                </View>
              )}
            </Hit>
          )}
          <Hit
            label="Open account"
            onPress={() => go("account")}
            style={{
              width: 34,
              height: 34,
              borderRadius: 20,
              backgroundColor: "#f3e5da",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {data?.account.profile ? (
              <T bold color="#664a3d" size={12}>
                {data.account.profile.name
                  .split(" ")
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join("")}
              </T>
            ) : (
              <Icon name="user" color="#805b49" size={17} />
            )}
          </Hit>
        </View>
      </View>
      {desktop ? (
        <View style={{ borderTopWidth: 1, borderTopColor: C.border }}>
          <View
            style={{
              ...row,
              justifyContent: "space-between",
              paddingHorizontal: 40,
              maxWidth: 1560,
              alignSelf: "center",
              width: "100%",
            }}
          >
            <View style={{ ...row, gap: wide ? 27 : 19 }}>
              {nav("Home", "home", "home")}
              {nav("Categories", "grid", "categories")}
              {nav("Flash deals", "zap", "shop", {
                deals: "1",
                title: "Flash deals",
              })}
              {nav("Wishlist", "heart", "wishlist")}
              {nav("My orders", "package", "orders")}
            </View>
            <Hit onPress={() => open("country")} style={{ ...row, gap: 7 }}>
              <T size={13}>🇬🇭</T>
              <T size={10} color={C.muted}>
                Ghana
              </T>
              <Icon name="repeat" size={12} color={C.muted} />
              <T size={13}>🇬🇧</T>
              <T size={10} color={C.muted}>
                United Kingdom
              </T>
            </Hit>
          </View>
        </View>
      ) : (
        <View style={{ paddingHorizontal: 16, paddingBottom: 10, gap: 8 }}>
          {searchBar}
          <Hit onPress={() => open("country")} style={row}>
            <Icon name="map-pin" size={13} color={C.brand} />
            <T size={11} color={C.muted}>
              Deliver to{" "}
              <T bold size={11}>
                {locationText(prefs.country)}
              </T>
            </T>
            <Icon name="chevron-down" size={12} />
          </Hit>
        </View>
      )}
    </View>
  );
}
export function BottomBar() {
  const { desktop, C, go, data } = useShop(),
    { page } = useGlobalSearchParams<{ page?: string }>();
  if (desktop) return null;
  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: C.surface,
        borderTopWidth: 1,
        borderTopColor: C.border,
        paddingVertical: 6,
      }}
    >
      {(
        [
          ["Home", "home", "home"],
          ["Categories", "grid", "categories"],
          ["Cart", "shopping-bag", "cart"],
          ["Orders", "package", "orders"],
          ["Account", "user", "account"],
        ] as const
      ).map(([l, ic, to]) => (
        <Hit
          key={l}
          onPress={() => go(to)}
          style={{
            flex: 1,
            minHeight: 43,
            alignItems: "center",
            justifyContent: "center",
            gap: 3,
          }}
        >
          <Icon
            name={ic}
            size={18}
            color={(page || "home") === to ? C.brand : C.muted}
          />
          <T size={10} bold={(page || "home") === to}>
            {l}
            {to === "cart" && !!data?.account.cart.length
              ? ` (${data.account.cart.reduce((n, l) => n + l.qty, 0)})`
              : ""}
          </T>
        </Hit>
      ))}
    </View>
  );
}
export function Page({
  title,
  sub,
  children,
  narrow = false,
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
  narrow?: boolean;
}) {
  const { C, desktop, go } = useShop();
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        width: "100%",
        alignSelf: "center",
        maxWidth: narrow ? 850 : 1560,
        padding: desktop ? 32 : 16,
        paddingHorizontal: desktop ? 40 : 16,
        paddingBottom: 80,
        gap: 20,
      }}
    >
      <View style={{ gap: 12 }}>
        <Hit onPress={() => go("home")} style={row}>
          <Icon name="arrow-left" size={13} color={C.muted} />
          <T size={11} color={C.muted}>
            Back to marketplace
          </T>
        </Hit>
        <T heading size={desktop ? 32 : 27}>
          {title}
        </T>
        {sub && <T color={C.muted}>{sub}</T>}
      </View>
      {children}
    </ScrollView>
  );
}
