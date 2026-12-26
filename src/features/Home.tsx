import React, { useEffect, useState } from "react";
import { FlatList, View, ScrollView, RefreshControl } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import { useShop } from "../hooks/shop";
import {
  T,
  Hit,
  Icon,
  Photo,
  Heading,
  row,
  flags,
  Chip,
} from "../components/ui";
import { ProductGrid } from "../components/ProductCard";
import { categories } from "../components/images";
import { Country } from "../types";
function Pattern({ rings = false }: { rings?: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        right: 0,
        top: 0,
        bottom: 0,
        width: "57%",
        overflow: "hidden",
      }}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
      >
        {rings ? (
          Array.from({ length: 9 }, (_, i) => (
            <Circle
              key={i}
              cx={360}
              cy={275}
              r={90 + i * 20}
              fill="none"
              stroke="#d697b5"
              strokeWidth={0.8}
              opacity={0.24}
            />
          ))
        ) : (
          <>
            {Array.from({ length: 8 }, (_, i) => (
              <Path
                key={i}
                d={`M ${205 + i * 23} -90 L ${30 + i * 23} 100 L ${205 + i * 23} 295 L ${380 + i * 23} 100 Z`}
                stroke="#c57e5d"
                strokeWidth={1.2}
                opacity={0.16}
                fill="none"
              />
            ))}
            <Circle cx="256" cy="177" r="117" fill="#e8ae88" opacity=".27" />
          </>
        )}
      </Svg>
    </View>
  );
}
const slides = [
  {
    tag: "THE CROSS-BORDER EDIT",
    one: "Two countries.",
    two: "Endless finds.",
    body: "Discover the best of Ghana and the UK,\nall in one marketplace.",
    cta: "Explore the collection",
    img: "collection",
  },
  {
    tag: "MADE IN GHANA",
    one: "Crafted by hand.",
    two: "Loved everywhere.",
    body: "Meet the makers behind our Ghanaian edit.",
    cta: "Shop Ghanaian finds",
    img: "kenteCut",
  },
  {
    tag: "THE BRITISH EDIT",
    one: "Everyday icons.",
    two: "Fresh discoveries.",
    body: "Explore standout styles from UK sellers.",
    cta: "Discover the UK edit",
    img: "shoeCut",
  },
];
function Hero() {
  const { desktop, wide, go } = useShop();
  const [slide, S] = useState(0),
    [now, N] = useState(Date.now());
  useEffect(() => {
    const i = setInterval(() => N(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  const end = new Date(now);
  end.setUTCHours(23, 59, 59, 999);
  const sec = Math.max(0, Math.floor((+end - now) / 1000)),
    times = [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60];
  const s = slides[slide];
  return (
    <View style={{ flexDirection: desktop ? "row" : "column", gap: 16 }}>
      <View
        style={{
          flex: desktop ? 2.12 : undefined,
          minHeight: desktop ? 268 : 252,
          borderRadius: 15,
          overflow: "hidden",
          backgroundColor: "#f5dfce",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <Pattern />
        <View
          style={{
            position: "absolute",
            right: "-12%",
            bottom: -65,
            width: "70%",
            height: 150,
            backgroundColor: "#e6bb9c",
            borderRadius: 200,
            transform: [{ rotate: "-9deg" }],
          }}
        />
        <Photo
          name={s.img}
          fit="contain"
          style={{
            position: "absolute",
            right: slide === 0 ? (desktop ? "-2%" : "-8%") : "1%",
            bottom: slide === 0 ? (desktop ? "-2%" : "-12%") : "7%",
            height: slide === 0 ? "96%" : "76%",
            width: desktop ? "59%" : "53%",
          }}
        />
        <View
          style={{
            paddingHorizontal: desktop ? 30 : 19,
            paddingTop: 22,
            paddingBottom: 30,
            alignItems: "flex-start",
            gap: 9,
          }}
        >
          <View
            style={{
              ...row,
              gap: 6,
              backgroundColor: "#fffbf18c",
              paddingHorizontal: 9,
              paddingVertical: 4,
              borderRadius: 4,
            }}
          >
            <View
              style={{
                width: 5,
                height: 5,
                borderRadius: 4,
                backgroundColor: "#b96b42",
              }}
            />
            <T color="#80543f" bold size={9} style={{ letterSpacing: 1.6 }}>
              {s.tag}
            </T>
          </View>
          <T
            heading
            size={wide ? 43 : desktop ? 37 : 33}
            color="#492b36"
            style={{
              lineHeight: wide ? 47 : desktop ? 41 : 37,
              letterSpacing: -1.9,
            }}
          >
            {s.one}
            {"\n"}
            {s.two}
          </T>
          <T
            size={desktop ? 13 : 11}
            color="#725a57"
            style={{ lineHeight: desktop ? 20 : 17, maxWidth: "63%" }}
          >
            {s.body}
          </T>
          <Hit
            onPress={() =>
              go(
                "shop",
                slide
                  ? { origin: slide === 1 ? "GH" : "UK" }
                  : { title: "The cross-border edit" },
              )
            }
            style={{
              ...row,
              marginTop: 4,
              backgroundColor: "#51263e",
              borderRadius: 7,
              paddingVertical: 11,
              paddingHorizontal: 16,
            }}
          >
            <T size={12} bold color="#fff">
              {s.cta}
            </T>
            <Icon name="arrow-right" color="#fff" size={14} />
          </Hit>
        </View>
        <View
          style={{
            position: "absolute",
            bottom: 12,
            left: desktop ? 30 : 19,
            ...row,
            gap: 5,
          }}
        >
          {slides.map((_, i) => (
            <Hit
              key={i}
              label={`Show collection ${i + 1}`}
              onPress={() => S(i)}
              style={{
                width: slide === i ? 21 : 7,
                height: 5,
                borderRadius: 4,
                backgroundColor: slide === i ? "#7b4b59" : "#bd9d92",
              }}
            />
          ))}
        </View>
      </View>
      <View
        style={{
          flex: desktop ? 1 : undefined,
          minHeight: desktop ? 268 : 145,
          borderRadius: 15,
          overflow: "hidden",
          backgroundColor: "#5c2b48",
          padding: desktop ? 24 : 18,
          justifyContent: "space-between",
        }}
      >
        <Pattern rings />
        <Photo
          name="ivoryCut"
          fit="contain"
          style={{
            position: "absolute",
            width: desktop ? "47%" : "27%",
            height: desktop ? "72%" : "91%",
            right: desktop ? "-1%" : "3%",
            top: desktop ? "21%" : "6%",
            transform: [{ rotate: "16deg" }],
          }}
        />
        <View style={{ alignItems: "flex-start", gap: desktop ? 10 : 6 }}>
          <View style={{ ...row, gap: 5 }}>
            <Icon name="zap" size={14} color="#ffb791" />
            <T bold size={10} color="#f7c7ac" style={{ letterSpacing: 1.8 }}>
              FLASH DEALS
            </T>
          </View>
          <T
            heading
            size={desktop ? 29 : 23}
            color="#fff7ef"
            style={{ letterSpacing: -1.1 }}
          >
            Up to 40% off
          </T>
          <T size={12} color="#e6cfdb">
            Big finds. Limited time.
          </T>
        </View>
        <View style={{ gap: 13, marginTop: 10, alignItems: "flex-start" }}>
          <View style={{ ...row, gap: 5 }}>
            {times.map((x, i) => (
              <React.Fragment key={i}>
                {i > 0 && (
                  <T bold color="#d5b8c8">
                    :
                  </T>
                )}
                <View
                  style={{
                    borderRadius: 5,
                    backgroundColor: "#ffffff16",
                    borderWidth: 1,
                    borderColor: "#ffffff23",
                    paddingHorizontal: 8,
                    paddingVertical: 5,
                  }}
                >
                  <T
                    bold
                    size={desktop ? 17 : 13}
                    color="#fff8f1"
                    style={{ fontVariant: ["tabular-nums"] }}
                  >
                    {String(x).padStart(2, "0")}
                  </T>
                </View>
              </React.Fragment>
            ))}
          </View>
          <Hit
            onPress={() => go("shop", { deals: "1", title: "Flash deals" })}
            style={{ ...row, gap: 8 }}
          >
            <T
              size={12}
              bold
              color="#fff3e8"
              style={{ textDecorationLine: "underline" }}
            >
              Shop deals
            </T>
            <Icon name="arrow-right" size={14} color="#fff3e8" />
          </Hit>
        </View>
      </View>
    </View>
  );
}
export function CategoryCards({ all = false }: { all?: boolean }) {
  const { go, desktop, width } = useShop();
  const list = all ? categories : categories.slice(0, 6);
  const card = (x: (typeof list)[number], i: number) => (
    <Hit
      key={x.name}
      label={`Shop ${x.name}`}
      onPress={() => go("shop", { category: x.name })}
      style={{
        flex: desktop && !all ? 1 : undefined,
        width: all ? (desktop ? "23%" : "47.5%") : desktop ? undefined : 137,
        height: all ? 140 : 100,
        backgroundColor: x.bg,
        borderRadius: 11,
        overflow: "hidden",
        padding: 13,
        justifyContent: "flex-end",
      }}
    >
      <Photo
        name={x.image}
        fit={["books", "baby"].includes(x.image) ? "cover" : "contain"}
        style={{
          position: "absolute",
          right: i === 0 ? 1 : 5,
          top: i === 0 ? -4 : 6,
          height: all ? 113 : i === 0 ? 96 : 78,
          width: "78%",
          transform: [
            {
              rotate:
                i === 1
                  ? "16deg"
                  : i === 2
                    ? "10deg"
                    : i === 5
                      ? "-12deg"
                      : "-5deg",
            },
          ],
        }}
      />
      <T
        size={13}
        bold
        color="#392f35"
        style={{
          alignSelf: "flex-start",
          backgroundColor: x.bg + "d9",
          borderRadius: 3,
          paddingRight: 3,
        }}
      >
        {x.name}
      </T>
    </Hit>
  );
  if (desktop || all)
    return (
      <View
        style={{
          flexDirection: "row",
          flexWrap: all ? "wrap" : "nowrap",
          gap: 12,
        }}
      >
        {list.map(card)}
      </View>
    );
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 10, paddingRight: 8 }}
    >
      {list.map(card)}
    </ScrollView>
  );
}
export default function Home() {
  const { data, C, prefs, go, desktop, width, q } = useShop();
  const [origin, O] = useState<Country | "All">("All");
  if (!data) return null;
  const ps = data.products,
    limit = width >= 1150 ? 5 : desktop ? 4 : 4;
  const trending = ps.filter((p) => origin === "All" || p.origin === origin);
  const sections = [
    "hero",
    "categories",
    "trending",
    "features",
    "new",
    "local",
    "abroad",
    "recommended",
    ...(data.account.recent.length ? ["recent"] : []),
  ];
  return (
    <FlatList
      data={sections}
      keyExtractor={(x) => x}
      refreshControl={
        <RefreshControl
          refreshing={q.isRefetching}
          onRefresh={() => void q.refetch()}
        />
      }
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        width: "100%",
        maxWidth: 1560,
        alignSelf: "center",
        paddingHorizontal: desktop ? 40 : 16,
        paddingTop: desktop ? 24 : 16,
        paddingBottom: 95,
        gap: desktop ? 28 : 24,
      }}
      renderItem={({ item }) =>
        item === "hero" ? (
          <Hero />
        ) : item === "categories" ? (
          <View>
            <Heading
              title="Shop by category"
              action="View all"
              onPress={() => go("categories")}
            />
            <CategoryCards />
          </View>
        ) : item === "trending" ? (
          <View>
            <View
              style={{
                flexDirection: desktop ? "row" : "column",
                alignItems: desktop ? "center" : "flex-start",
                justifyContent: "space-between",
                gap: 12,
                marginBottom: 16,
              }}
            >
              <View style={row}>
                <View
                  style={{
                    height: 29,
                    width: 29,
                    backgroundColor: "#fcf0e9",
                    borderRadius: 8,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="trending-up" color="#cf744c" size={18} />
                </View>
                <T heading size={24}>
                  Trending now
                </T>
              </View>
              <View style={{ ...row, gap: 6 }}>
                {(["All", "GH", "UK"] as const).map((o) => (
                  <Chip
                    key={o}
                    label={
                      o === "All"
                        ? "All origins"
                        : `${flags[o]}  From ${o === "GH" ? "Ghana" : "UK"}`
                    }
                    active={origin === o}
                    onPress={() => O(o)}
                  />
                ))}
              </View>
            </View>
            <ProductGrid products={trending} limit={limit} />
          </View>
        ) : item === "features" ? (
          <View
            style={{
              backgroundColor: C.soft,
              borderRadius: 12,
              padding: 17,
              flexDirection: desktop ? "row" : "column",
              justifyContent: "space-evenly",
              gap: 13,
            }}
          >
            {(
              [
                ["shield", "Secure demo checkout"],
                ["package", "Tracked shipments"],
                ["globe", "Two countries, one cart"],
              ] as const
            ).map(([ic, l]) => (
              <View key={l} style={row}>
                <Icon name={ic} color={C.brand} size={17} />
                <T size={12} bold>
                  {l}
                </T>
              </View>
            ))}
          </View>
        ) : (
          <View>
            <Heading
              title={
                item === "new"
                  ? "New arrivals"
                  : item === "local"
                    ? "Available near you"
                    : item === "abroad"
                      ? `Shipped from ${prefs.country === "GH" ? "the UK" : "Ghana"}`
                      : item === "recent"
                        ? "Recently viewed"
                        : "Recommended for you"
              }
              action="See all"
              onPress={() =>
                go(
                  "shop",
                  item === "new"
                    ? { sort: "Newest" }
                    : item === "local"
                      ? { origin: prefs.country }
                      : item === "abroad"
                        ? { origin: prefs.country === "GH" ? "UK" : "GH" }
                        : item === "recent"
                          ? { title: "Recently viewed", history: "recent" }
                          : { title: "Recommended for you" },
                )
              }
            />
            <ProductGrid
              products={
                item === "new"
                  ? [...ps].reverse()
                  : item === "recent"
                    ? data.account.recent
                        .map((id) => ps.find((p) => p.id === id)!)
                        .filter(Boolean)
                    : item === "recommended"
                      ? ps.slice(5)
                      : ps.filter((p) =>
                          item === "local"
                            ? p.origin === prefs.country
                            : p.origin !== prefs.country,
                        )
              }
              limit={limit}
            />
          </View>
        )
      }
    />
  );
}
