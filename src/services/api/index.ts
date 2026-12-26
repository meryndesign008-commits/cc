import { mockApi } from "../../mocks/api";
import { MarketplaceAPI } from "./contract";
// Replace this adapter with a conforming HTTP client; screens and hooks remain unchanged.
export const api: MarketplaceAPI = mockApi;
