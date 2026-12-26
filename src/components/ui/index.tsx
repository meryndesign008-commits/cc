import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  View,
  ViewStyle,
} from "react-native";
import Feather from "@expo/vector-icons/Feather";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import Svg, { Path } from "react-native-svg";
import { useShop } from "../../hooks/shop";
import { images } from "../images";
import { Country } from "../../types";
import { countries, flags } from "../../config/commerce";
export type IconName = React.ComponentProps<typeof Feather>["name"];
export const Icon = ({
  name,
  size = 18,
  color,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) => {
  const { C } = useShop();
  return <Feather name={name} size={size} color={color || C.ink} />;
};
export function T({
  children,
  size = 14,
  bold = false,
  heading = false,
  color,
  style,
  ...props
}: TextProps & {
  size?: number;
  bold?: boolean;
  heading?: boolean;
  color?: string;
}) {
  const { C } = useShop();
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily: heading ? "Manrope" : bold ? "DMB" : "DM",
          fontSize: size,
          color: color || C.ink,
          letterSpacing: heading ? -0.8 : 0,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Hit({
  children,
  onPress,
  style,
  label,
  disabled = false,
}: {
  children?: React.ReactNode;
  onPress: () => void;
  style?: ViewStyle | ViewStyle[];
  label?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      hitSlop={5}
      onPress={onPress}
      style={({
        pressed,
        hovered,
      }: {
        pressed: boolean;
        hovered?: boolean;
      }) => [
        style,
        { opacity: disabled ? 0.45 : pressed ? 0.76 : hovered ? 0.91 : 1 },
      ]}
    >
      {children}
    </Pressable>
  );
}
export function Btn({
  label,
  onPress,
  icon,
  secondary = false,
  loading = false,
  disabled = false,
  small = false,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  secondary?: boolean;
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
}) {
  const { C } = useShop();
  return (
    <Hit
      label={label}
      onPress={() => {
        if (Platform.OS !== "web")
          void Haptics.selectionAsync().catch(() => undefined);
        onPress();
      }}
      disabled={disabled || loading}
      style={{
        minHeight: small ? 38 : 46,
        backgroundColor: secondary ? C.soft : C.brand,
        borderRadius: 8,
        paddingHorizontal: small ? 15 : 20,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 9,
      }}
    >
      {loading ? (
        <ActivityIndicator color={secondary ? C.brand : C.surface} />
      ) : (
        <>
          <T
            bold
            size={small ? 12 : 14}
            color={secondary ? C.brand : C.surface}
          >
            {label}
          </T>
          {icon && (
            <Icon
              name={icon}
              color={secondary ? C.brand : C.surface}
              size={16}
            />
          )}
        </>
      )}
    </Hit>
  );
}
export function Chip({
  label,
  active,
  onPress,
  icon,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
  icon?: IconName;
}) {
  const { C } = useShop();
  return (
    <Hit
      onPress={onPress}
      style={{
        paddingHorizontal: 13,
        minHeight: 36,
        borderRadius: 20,
        backgroundColor: active ? C.brand : C.surface,
        borderWidth: 1,
        borderColor: active ? C.brand : C.border,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
      }}
    >
      {icon && (
        <Icon name={icon} size={14} color={active ? C.surface : C.muted} />
      )}
      <T size={12} bold={active} color={active ? C.surface : C.ink}>
        {label}
      </T>
    </Hit>
  );
}
export function Field({
  label,
  error,
  ...props
}: TextInputProps & { label?: string; error?: string }) {
  const { C } = useShop();
  return (
    <View style={{ gap: 7 }}>
      {label && (
        <T size={12} bold>
          {label}
        </T>
      )}
      <TextInput
        placeholderTextColor={C.muted}
        {...props}
        accessibilityLabel={label || props.placeholder}
        style={[
          {
            color: C.ink,
            backgroundColor: C.surface,
            borderWidth: 1,
            borderColor: error ? "#ad4142" : C.border,
            borderRadius: 8,
            minHeight: 45,
            paddingHorizontal: 13,
            paddingVertical: 10,
            fontFamily: "DM",
            fontSize: 14,
          },
          props.style,
        ]}
      />
      {!!error && (
        <T color="#bd5541" size={12}>
          {error}
        </T>
      )}
    </View>
  );
}
export function Photo({
  name,
  style,
  fit = "cover",
}: {
  name: string;
  style?: React.ComponentProps<typeof Image>["style"];
  fit?: "cover" | "contain";
}) {
  const [failed, F] = React.useState("");
  const remote = /^(https:\/\/|data:image\/|file:\/\/|blob:)/.test(name);
  return (
    <Image
      source={
        remote && failed !== name ? { uri: name } : images[name] || images.tote
      }
      onError={() => F(name)}
      contentFit={fit}
      cachePolicy="memory-disk"
      transition={120}
      style={style}
    />
  );
}
export function Brand({ small = false }: { small?: boolean }) {
  const { C } = useShop();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Svg width={small ? 30 : 37} height={small ? 31 : 39} viewBox="0 0 44 44">
        <Path
          d="M3 34V24C3 14 8 9 17 9h4v7h-4c-5 0-7 3-7 8v10z"
          fill="#e58056"
        />
        <Path
          d="M15 34V21c0-10 6-16 16-16h4v7h-4c-6 0-9 3-9 9v13z"
          fill="#e58056"
        />
        <Path d="M27 34V23c0-7 5-12 13-12v7c-4 0-6 2-6 6v10z" fill="#e58056" />
      </Svg>
      <T
        heading
        size={small ? 23 : 28}
        color={C.ink}
        style={{ letterSpacing: -1.5 }}
      >
        SankoBridge
      </T>
    </View>
  );
}
export function Origin({ o }: { o: Country }) {
  const { C } = useShop();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
      <T size={12}>{flags[o]}</T>
      <T bold size={10} color={C.muted}>
        {o === "GH" ? "Ghana" : "UK"}
      </T>
    </View>
  );
}
export function Empty({
  icon = "package",
  title,
  body,
  button,
  onPress,
}: {
  icon?: IconName;
  title: string;
  body: string;
  button?: string;
  onPress?: () => void;
}) {
  const { C } = useShop();
  return (
    <View
      style={{
        alignItems: "center",
        justifyContent: "center",
        padding: 32,
        gap: 12,
        minHeight: 220,
      }}
    >
      <View style={{ backgroundColor: C.tint, padding: 18, borderRadius: 40 }}>
        <Icon name={icon} size={28} color={C.brand} />
      </View>
      <T heading size={22}>
        {title}
      </T>
      <T color={C.muted} style={{ textAlign: "center", maxWidth: 430 }}>
        {body}
      </T>
      {button && onPress && <Btn label={button} onPress={onPress} />}
    </View>
  );
}
export function Heading({
  title,
  subtitle,
  action,
  onPress,
}: {
  title: string;
  subtitle?: string;
  action?: string;
  onPress?: () => void;
}) {
  const { C } = useShop();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        marginBottom: 17,
      }}
    >
      <View style={{ flex: 1 }}>
        <T heading size={24}>
          {title}
        </T>
        {subtitle && (
          <T size={13} color={C.muted} style={{ marginTop: 3 }}>
            {subtitle}
          </T>
        )}
      </View>
      {action && onPress && (
        <Hit
          onPress={onPress}
          style={{
            flexDirection: "row",
            alignItems: "center",
            minHeight: 36,
            gap: 6,
          }}
        >
          <T bold size={12} color={C.brand}>
            {action}
          </T>
          <Icon name="arrow-right" size={15} color={C.brand} />
        </Hit>
      )}
    </View>
  );
}
export function Stepper({
  value,
  onChange,
  max,
}: {
  value: number;
  onChange: (n: number) => void;
  max: number;
}) {
  const { C } = useShop();
  return (
    <View
      style={{
        flexDirection: "row",
        borderWidth: 1,
        borderColor: C.border,
        borderRadius: 8,
        alignItems: "center",
      }}
    >
      {([-1, 0, 1] as const).map((n) =>
        n === 0 ? (
          <T key={n} bold style={{ minWidth: 25, textAlign: "center" }}>
            {value}
          </T>
        ) : (
          <Hit
            key={n}
            disabled={n < 0 ? value <= 1 : value >= max}
            label={n < 0 ? "Decrease quantity" : "Increase quantity"}
            onPress={() => onChange(value + n)}
            style={{
              width: 36,
              height: 40,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name={n < 0 ? "minus" : "plus"} size={15} />
          </Hit>
        ),
      )}
    </View>
  );
}
export function Rule() {
  const { C } = useShop();
  return (
    <View style={{ height: 1, backgroundColor: C.border, marginVertical: 4 }} />
  );
}
export const row: ViewStyle = {
  flexDirection: "row",
  alignItems: "center",
  gap: 9,
};
export const wrap: ViewStyle = {
  flexDirection: "row",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 8,
};
export const locationText = (c: Country) =>
  c === "GH" ? "Accra, Ghana" : "London, UK";
export { countries, flags };
