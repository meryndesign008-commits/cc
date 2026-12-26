import {
  Checkout,
  Command,
  Filters,
  Order,
  Product,
  Session,
  Snapshot,
} from "../../types";
export class ApiError extends Error {
  constructor(
    public code: "OFFLINE" | "NETWORK" | "INVALID" | "AUTH" | "PAYMENT",
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
export interface MarketplaceAPI {
  snapshot(): Promise<Snapshot>;
  list(
    filters: Filters,
    page: number,
  ): Promise<{ products: Product[]; total: number; next: number | null }>;
  command(c: Command): Promise<Snapshot>;
  auth(
    mode: "login" | "signup" | "Google" | "Apple",
    email: string,
    password: string,
    name: string,
  ): Promise<Session>;
  resetPassword(email: string, otp: string, password: string): Promise<void>;
  logout(remove?: boolean): Promise<void>;
  placeOrder(input: Checkout): Promise<Order>;
  dev(action: string): Promise<void>;
}
