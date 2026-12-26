import React from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  View,
} from "react-native";
import { Slot } from "expo-router";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import Feather from "@expo/vector-icons/Feather";
import { StatusBar } from "expo-status-bar";
import Animated, { FadeInDown } from "react-native-reanimated";
import { ShopProvider, useController, useShop } from "./src/hooks/shop";
import { Header, BottomBar } from "./src/components/Shell";
import { T, Hit, Empty, Brand } from "./src/components/ui";
import Dialogs from "./src/features/Dialogs";
const client = new QueryClient({
  defaultOptions: { queries: { retry: 0, refetchOnWindowFocus: false } },
});
function Shell() {
  const shop = useController();
  return (
    <ShopProvider value={shop}>
      <SafeAreaView style={{ flex: 1, backgroundColor: shop.C.bg }}>
        <StatusBar style={shop.C.bg === "#ffffff" ? "dark" : "light"} />
        <Header />
        {shop.q.isError && shop.data && (
          <View
            style={{
              flexDirection: "row",
              gap: 12,
              alignItems: "center",
              paddingHorizontal: 20,
              paddingVertical: 10,
              backgroundColor: "#f8e4d8",
            }}
          >
            <T size={12} color="#764635" style={{ flex: 1 }}>
              {shop.q.error.message} Showing saved data.
            </T>
            <Hit onPress={() => void shop.q.refetch()}>
              <T bold color="#764635" size={12}>
                Retry
              </T>
            </Hit>
            {__DEV__ && (
              <Hit onPress={() => shop.open("dev")}>
                <T size={12} color="#764635">
                  Dev controls
                </T>
              </Hit>
            )}
          </View>
        )}
        {shop.q.isLoading ? (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
            }}
          >
            <Brand />
            <ActivityIndicator color={shop.C.brand} />
            <T color={shop.C.muted}>Gathering your marketplace…</T>
          </View>
        ) : shop.q.isError && !shop.data ? (
          <Empty
            icon="wifi-off"
            title="Connection interrupted"
            body={shop.q.error.message}
            button="Try again"
            onPress={() => void shop.q.refetch()}
          />
        ) : (
          <View style={{ flex: 1, minHeight: 0 }}>
            <Slot />
          </View>
        )}
        <BottomBar />
        <Dialogs />
        {shop.toast && (
          <Animated.View
            entering={FadeInDown.duration(170)}
            key={shop.toast.id}
            style={{
              position: "absolute",
              bottom: shop.desktop ? 24 : 72,
              alignSelf: "center",
              maxWidth: "92%",
              paddingVertical: 13,
              paddingHorizontal: 20,
              borderRadius: 10,
              backgroundColor: "#35232f",
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
            }}
          >
            <T color="white" size={13} style={{ flexShrink: 1 }}>
              {shop.toast.text}
            </T>
            {shop.toast.action && (
              <Hit
                onPress={() => {
                  shop.toast?.action?.();
                  shop.setToast(null);
                }}
              >
                <T bold size={12} color="#ffbe9e">
                  {shop.toast.label}
                </T>
              </Hit>
            )}
          </Animated.View>
        )}
      </SafeAreaView>
    </ShopProvider>
  );
}
export default function App() {
  const [loaded] = useFonts({
    ...Feather.font,
    DM: require("@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf"),
    DMB: require("@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf"),
    Manrope: require("@expo-google-fonts/manrope/800ExtraBold/Manrope_800ExtraBold.ttf"),
  });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: "#fff" }} />;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={client}>
          <Shell />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
