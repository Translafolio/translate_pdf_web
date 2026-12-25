# Query and server-state hooks

Use the established server-state library for caching, retries, loading, and
invalidation. Query keys must include every value that changes the result.

```tsx
// src/pages/orders/hooks/useOrders.ts
import { useQuery } from "@tanstack/react-query";
import { useOrdersApi } from "./useOrdersApi";

export const useOrders = (customerId?: string) => {
  const { getOrders } = useOrdersApi();

  return useQuery({
    queryKey: ["orders", { customerId }],
    queryFn: () => getOrders(customerId),
  });
};
```

If the request requires an identifier, read it from the typed route or parent
context and use the query library's `enabled` option until it is available.
Invalidate only affected queries after mutations. Do not duplicate server state
in Zustand or component state without a clear offline, optimistic-update, or
cross-page requirement.
