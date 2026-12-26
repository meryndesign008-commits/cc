import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import AddressForm from "../src/components/AddressForm";
import { light } from "../src/theme";
jest.mock("../src/hooks/shop", () => ({
  useShop: () => ({
    C: require("../src/theme").light,
    data: { account: { profile: null } },
  }),
}));
test("Shopper corrects invalid fields, selects a demo address and continues", async () => {
  const save = jest.fn();
  const screen = render(<AddressForm country="GH" onSave={save} />);
  fireEvent.press(screen.getByRole("button", { name: "Save address" }));
  await waitFor(() =>
    expect(screen.getByText("Enter a full name.")).toBeTruthy(),
  );
  expect(save).not.toHaveBeenCalled();
  fireEvent.press(screen.getByText("Use a sample Ghana address"));
  fireEvent.press(screen.getByRole("button", { name: "Save address" }));
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        country: "GH",
        city: "Accra",
        code: "GA-184-2917",
      }),
      undefined,
    ),
  );
});
