import { useEffect, useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Filters } from "../types";
import { api } from "../services/api";
export function useCatalog(filters: Filters) {
  return useInfiniteQuery({
    queryKey: ["catalog", filters],
    queryFn: ({ pageParam }) => api.list(filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (r) => r.next ?? undefined,
    retry: 0,
  });
}
export function useSuggestions(text: string, active: boolean) {
  const [term, setTerm] = useState("");
  useEffect(() => {
    const id = setTimeout(() => setTerm(text.trim()), 280);
    return () => clearTimeout(id);
  }, [text]);
  return useQuery({
    queryKey: ["suggestions", term],
    queryFn: async () =>
      (await api.list({ q: term, stock: true }, 0)).products.slice(0, 4),
    enabled: active && term.length > 1,
    staleTime: 30000,
    retry: 0,
  });
}
