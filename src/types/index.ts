export type Country = "GH" | "UK";
export type Currency = "GHS" | "GBP";
export type Method = "Local delivery" | "Pickup" | "Air" | "Sea";
export type Product = {
  id: string;
  name: string;
  origin: Country;
  category: string;
  image: string;
  secondImage: string;
  imageUrls?: string[];
  price: number;
  discount: number;
  rating: number;
  reviews: number;
  stock: number;
  weight: number;
  seller: string;
  city: string;
  restricted: boolean;
  description: string;
  variants: string[];
  specs: Record<string, string>;
};
export type Line = {
  id: string;
  variant: number;
  qty: number;
  selected: boolean;
  unitPrice?: number;
  productName?: string;
  variantName?: string;
};
export type Address = {
  country: Country;
  name: string;
  phone: string;
  city: string;
  region: string;
  line: string;
  code: string;
  landmark: string;
};
export type Profile = { name: string; email: string };
export type Shipment = {
  origin: Country;
  method: Method;
  fee: number;
  duty: number;
  estimate: string;
  weight: number;
  lines: Line[];
  step: number;
};
export type Quote = {
  subtotal: number;
  discount: number;
  shipping: number;
  duties: number;
  total: number;
  shipments: Shipment[];
  blocked: string[];
  couponError: string;
};
export type Order = Quote & {
  id: string;
  key: string;
  date: number;
  updated: number;
  currency: Currency;
  fx: number;
  address: Address;
  payment: string;
  status: "active" | "completed" | "cancelled" | "returns";
  reason?: string;
  returnPhoto?: string;
};
export type Notice = {
  id: string;
  title: string;
  body: string;
  read: boolean;
  order?: string;
  product?: string;
  date: number;
};
export type Review = {
  product: string;
  stars: number;
  body: string;
  name: string;
  date: number;
  photo?: string;
};
export type Message = { who: "shopper" | "shop"; text: string };
export type Account = {
  profile: Profile | null;
  cart: Line[];
  wishes: string[];
  addresses: Address[];
  orders: Order[];
  notifications: Notice[];
  reviews: Review[];
  follows: string[];
  chats: Record<string, Message[]>;
  recent: string[];
  searches: string[];
  payments: string[];
};
export type Snapshot = { account: Account; products: Product[] };
export type Filters = {
  q?: string;
  origin?: Country;
  category?: string;
  seller?: string;
  discount?: boolean;
  stock?: boolean;
  local?: boolean;
  eligible?: boolean;
  rating?: boolean;
  maxPrice?: number;
  sort?: string;
  country?: Country;
  currency?: Currency;
  ids?: string[];
};
export type Command =
  | { type: "cart"; lines: Line[] }
  | { type: "wish"; id: string }
  | { type: "address"; address: Address; index?: number }
  | { type: "removeAddress"; index: number }
  | { type: "seen"; id?: string }
  | { type: "profile"; name: string }
  | { type: "view" | "search" | "follow" | "payment"; value: string }
  | { type: "message"; shop: string; text: string }
  | { type: "cancel" | "return"; id: string; reason: string; photo?: string }
  | { type: "review"; review: Review };
export type Checkout = {
  key: string;
  country: Country;
  currency: Currency;
  methods: Partial<Record<Country, Method>>;
  coupon: string;
  address: Address;
  payment: string;
  terms: boolean;
};
export type Session = { token: string; email: string };
export type Sheet = { kind: string; value?: string };
