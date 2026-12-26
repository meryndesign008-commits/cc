import React from "react";
import { View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Address, Country } from "../types";
import { addressSchema, sampleAddress } from "../utils/commerce";
import { Field, Btn, T, Hit } from "./ui";
import { useShop } from "../hooks/shop";
export default function AddressForm({
  country,
  initial,
  onSave,
  label = "Save address",
}: {
  country: Country;
  initial?: Address;
  onSave: (a: Address) => Promise<void> | void;
  label?: string;
}) {
  const { C, data } = useShop();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Address>({
    resolver: zodResolver(addressSchema),
    defaultValues: initial || {
      country,
      name: data?.account.profile?.name || "",
      phone: country === "GH" ? "+233" : "+44",
      city: "",
      region: "",
      line: "",
      code: "",
      landmark: "",
    },
  });
  const gh = country === "GH";
  const fields: [keyof Address, string, string][] = [
    ["name", "Full name", "Recipient name"],
    ["phone", "Phone number", gh ? "+233241234567" : "+447700900123"],
    ["line", gh ? "Street / area" : "Address line", "Street and house number"],
    ["city", gh ? "City" : "Town / city", gh ? "Accra" : "London"],
    [
      "region",
      gh ? "Region" : "County (optional)",
      gh ? "Greater Accra" : "Greater London",
    ],
    ["code", gh ? "GhanaPost GPS" : "Postcode", gh ? "GA-184-2917" : "NW3 1TJ"],
    [
      "landmark",
      gh ? "Landmark (optional)" : "Address line 2 (optional)",
      gh ? "Nearby landmark" : "Apartment or building",
    ],
  ];
  return (
    <View style={{ gap: 12 }}>
      <Hit onPress={() => reset(sampleAddress(country))}>
        <T bold color={C.brand} size={12}>
          Use a sample {gh ? "Ghana" : "UK"} address
        </T>
      </Hit>
      {fields.map(([k, l, p]) => (
        <Controller
          key={k}
          control={control}
          name={k}
          render={({ field }) => (
            <Field
              label={l}
              placeholder={p}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors[k]?.message}
              keyboardType={k === "phone" ? "phone-pad" : "default"}
              autoCapitalize={k === "code" ? "characters" : "words"}
              returnKeyType="next"
            />
          )}
        />
      ))}
      <Btn
        label={label}
        loading={isSubmitting}
        icon="arrow-right"
        onPress={handleSubmit(onSave)}
      />
    </View>
  );
}
