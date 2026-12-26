import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Modal, ScrollView, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useCatalog } from "../hooks/catalog";
import { Filters, Country } from "../types";
import { useShop } from "../hooks/shop";
import {
  T,
  Hit,
  Icon,
  Field,
  Btn,
  Chip,
  Empty,
  Heading,
  Rule,
  row,
  wrap,
  flags,
} from "../components/ui";
import { ProductCard } from "../components/ProductCard";
import { categories } from "../components/images";
export default function Catalog({
  params,
}: {
  params: Record<string, string>;
}) {
  const { C, data, prefs, go, open, act, width, desktop } = useShop();
  const isWish = params.page === "wishlist",
    isSeller = params.page === "seller";
  const [text, S] = useState(params.q || ""),
    [search, U] = useState(text),
    [f, F] = useState<Filters>({
      origin: params.origin as Country | undefined,
      category: params.category || undefined,
      discount: params.deals === "1",
      sort: params.sort || "Relevance",
      seller: params.seller || undefined,
    }),
    [filter, Show] = useState(false),
    [list, L] = useState(false),
    [max, M] = useState("");
  useEffect(() => {
    const t = setTimeout(() => U(text.trim()), 320);
    return () => clearTimeout(t);
  }, [text]);
  const actual: Filters = {
    ...f,
    q: search,
    country: prefs.country,
    currency: prefs.currency,
    ...(isWish
      ? { ids: data!.account.wishes }
      : params.history === "recent"
        ? { ids: data!.account.recent }
        : {}),
  };
  const result = useCatalog(actual);
  const products = result.data?.pages.flatMap((p) => p.products) || [],
    cols = list ? 1 : width >= 1150 ? 5 : desktop ? 4 : width >= 600 ? 3 : 2;
  const rows = Array.from(
    { length: Math.ceil(products.length / cols) },
    (_, i) => products.slice(i * cols, (i + 1) * cols),
  );
  const title = isWish
    ? "Your wishlist"
    : isSeller
      ? params.seller
      : params.title ||
        params.category ||
        (params.origin
          ? `From ${params.origin === "GH" ? "Ghana" : "the UK"}`
          : "Explore the marketplace");
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) =>
    F((p) => ({ ...p, [k]: v }));
  const checks: [keyof Filters, string][] = [
    ["stock", "In stock"],
    ["rating", "4.8 stars & up"],
    ["discount", "On sale"],
    ["local", "Local delivery"],
    ["eligible", "Ships to my country"],
  ];
  const saved = data!.account.follows.includes(params.seller);
  const selected = Object.entries(f).filter(
    ([k, v]) => v && k !== "sort" && !(isSeller && k === "seller"),
  );
  const header = (
    <View style={{ gap: 17, paddingTop: 22, paddingBottom: 19 }}>
      <Hit onPress={() => go("home")} style={row}>
        <Icon name="arrow-left" size={13} color={C.muted} />
        <T size={11} color={C.muted}>
          Back to marketplace
        </T>
      </Hit>
      <T heading size={desktop ? 34 : 28}>
        {title}
      </T>
      {isSeller && (
        <View
          style={{
            backgroundColor: C.tint,
            padding: 18,
            borderRadius: 12,
            gap: 12,
          }}
        >
          <View style={row}>
            <Icon name="map-pin" color={C.brand} />
            <T>
              {data!.products.find((p) => p.seller === params.seller)?.city} ·
              Independent seller
            </T>
            <T bold color={C.brand}>
              ★ 4.8
            </T>
          </View>
          <View style={wrap}>
            <Btn
              small
              label={saved ? "Following seller" : "Follow seller"}
              icon={saved ? "check" : "plus"}
              onPress={() => void act({ type: "follow", value: params.seller })}
            />
            <Btn
              small
              secondary
              label="Message seller"
              icon="message-circle"
              onPress={() => open("chat", params.seller)}
            />
          </View>
        </View>
      )}
      {isWish ? (
        <T color={C.muted}>
          A collection of your favourite finds, saved for later.
        </T>
      ) : (
        <Field
          placeholder="Search products or sellers"
          value={text}
          onChangeText={S}
          onSubmitEditing={() => {
            U(text);
            if (text) void act({ type: "search", value: text });
          }}
          returnKeyType="search"
        />
      )}
      {!text && !isWish && !isSeller && (
        <View style={wrap}>
          <T size={12} color={C.muted}>
            {data!.account.searches.length
              ? "Recent searches"
              : "Popular searches"}
          </T>
          {(data!.account.searches.length
            ? data!.account.searches.slice(0, 4)
            : ["Kente", "Headphones", "Shea", "Trainers"]
          ).map((k) => (
            <Chip
              key={k}
              label={k}
              onPress={() => {
                S(k);
                void act({ type: "search", value: k });
              }}
            />
          ))}
        </View>
      )}
      <View style={{ ...row, justifyContent: "space-between" }}>
        <T bold size={12}>
          {result.isLoading
            ? "Finding products…"
            : `${result.data?.pages[0]?.total || 0} products`}
        </T>
        <View style={row}>
          <Chip
            icon="sliders"
            label={`Filters${selected.length ? ` · ${selected.length}` : ""}`}
            onPress={() => Show(true)}
          />
          <Hit
            label={list ? "Grid view" : "List view"}
            onPress={() => L(!list)}
            style={{ padding: 8 }}
          >
            <Icon name={list ? "grid" : "list"} size={18} />
          </Hit>
        </View>
      </View>
      {selected.length > 0 && (
        <View style={wrap}>
          {selected.map(([k, v]) => (
            <Chip
              key={k}
              label={`${typeof v === "boolean" ? checks.find((x) => x[0] === k)?.[1] : k === "maxPrice" ? `Under ${Number(v) / 100}` : String(v)}  ×`}
              onPress={() => F((p) => ({ ...p, [k]: undefined }))}
            />
          ))}
        </View>
      )}
    </View>
  );
  return (
    <View
      style={{
        flex: 1,
        width: "100%",
        maxWidth: 1560,
        alignSelf: "center",
        paddingHorizontal: desktop ? 40 : 16,
      }}
    >
      <FlashList
        data={rows}
        keyExtractor={(r) => r[0].id}
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <View
            style={{
              flexDirection: "row",
              gap: desktop ? 16 : 10,
              marginBottom: 18,
            }}
          >
            {item.map((p) => (
              <ProductCard key={p.id} p={p} list={list} move={isWish} />
            ))}
            {Array.from({ length: cols - item.length }, (_, i) => (
              <View key={i} style={{ flex: 1 }} />
            ))}
          </View>
        )}
        refreshing={result.isRefetching && !result.isFetchingNextPage}
        onRefresh={() => void result.refetch()}
        onEndReached={() => {
          if (result.hasNextPage && !result.isFetchingNextPage)
            void result.fetchNextPage();
        }}
        onEndReachedThreshold={0.35}
        ListEmptyComponent={
          result.isLoading ? (
            <View style={{ flexDirection: "row", gap: 14 }}>
              {Array.from({ length: cols }, (_, i) => (
                <View
                  key={i}
                  style={{
                    flex: 1,
                    height: 210,
                    backgroundColor: C.soft,
                    borderRadius: 12,
                  }}
                />
              ))}
            </View>
          ) : (
            <Empty
              icon={result.isError ? "wifi-off" : isWish ? "heart" : "search"}
              title={
                result.isError
                  ? "Could not load products"
                  : isWish
                    ? "Save something you love"
                    : "No matches just yet"
              }
              body={
                result.isError
                  ? result.error.message
                  : isWish
                    ? "Tap the heart on any product to keep it here."
                    : "Try a broader search or remove a filter."
              }
              button={
                result.isError
                  ? "Try again"
                  : isWish
                    ? "Explore products"
                    : "Clear filters"
              }
              onPress={() => {
                if (result.isError) void result.refetch();
                else if (isWish) go("shop");
                else {
                  S("");
                  F({});
                }
              }}
            />
          )
        }
        ListFooterComponent={
          <View style={{ paddingBottom: 45 }}>
            {result.isFetchingNextPage ? (
              <ActivityIndicator color={C.brand} />
            ) : result.hasNextPage ? (
              <Btn
                secondary
                label="Load more products"
                onPress={() => void result.fetchNextPage()}
              />
            ) : null}
          </View>
        }
      />
      <Modal
        visible={filter}
        transparent
        animationType="fade"
        onRequestClose={() => Show(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#25152366",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 560,
              maxHeight: "90%",
              borderRadius: 18,
              backgroundColor: C.surface,
              padding: 23,
              gap: 14,
            }}
          >
            <Heading
              title="Filter & sort"
              action="Done"
              onPress={() => Show(false)}
            />
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 16 }}
            >
              <T bold>Sort by</T>
              <View style={wrap}>
                {[
                  "Relevance",
                  "Newest",
                  "Price: low to high",
                  "Price: high to low",
                  "Top rated",
                  "Popular",
                ].map((x) => (
                  <Chip
                    key={x}
                    label={x}
                    active={f.sort === x}
                    onPress={() => set("sort", x)}
                  />
                ))}
              </View>
              <Rule />
              <T bold>Product origin</T>
              <View style={wrap}>
                {(["All", "GH", "UK"] as const).map((x) => (
                  <Chip
                    key={x}
                    label={
                      x === "All"
                        ? "All origins"
                        : `${flags[x]} ${x === "GH" ? "Ghana" : "United Kingdom"}`
                    }
                    active={x === "All" ? !f.origin : f.origin === x}
                    onPress={() => set("origin", x === "All" ? undefined : x)}
                  />
                ))}
              </View>
              <T bold>Category</T>
              <View style={wrap}>
                {categories.map((x) => (
                  <Chip
                    key={x.name}
                    label={x.name}
                    active={f.category === x.name}
                    onPress={() =>
                      set(
                        "category",
                        f.category === x.name ? undefined : x.name,
                      )
                    }
                  />
                ))}
              </View>
              <T bold>Availability & offers</T>
              <View style={wrap}>
                {checks.map(([k, l]) => (
                  <Chip
                    key={k}
                    label={l}
                    active={!!f[k]}
                    onPress={() => F((p) => ({ ...p, [k]: !p[k] }))}
                  />
                ))}
              </View>
              <Field
                label={`Maximum price (${prefs.currency})`}
                keyboardType="numeric"
                value={max}
                onChangeText={(v) => {
                  M(v);
                  set(
                    "maxPrice",
                    Number(v) > 0 ? Math.round(Number(v) * 100) : undefined,
                  );
                }}
                placeholder="No maximum"
              />
              <T bold>Seller / brand</T>
              <View style={wrap}>
                {Array.from(new Set(data!.products.map((p) => p.seller))).map(
                  (x) => (
                    <Chip
                      key={x}
                      label={x}
                      active={f.seller === x}
                      onPress={() =>
                        set("seller", f.seller === x ? undefined : x)
                      }
                    />
                  ),
                )}
              </View>
            </ScrollView>
            <View style={{ ...row, justifyContent: "space-between" }}>
              <Btn
                secondary
                label="Reset"
                onPress={() => {
                  F({ sort: "Relevance" });
                  M("");
                }}
              />
              <Btn
                label="Show results"
                icon="arrow-right"
                onPress={() => Show(false)}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
