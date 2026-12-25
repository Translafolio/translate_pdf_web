# Domain and API hooks

Keep endpoint construction, authentication headers, response normalization, and
domain operations out of presentational components.

```tsx
// src/pages/orders/hooks/useOrdersApi.ts
import { useCallback } from "react";
import { apiClient } from "@/shared/utils/api/apiClient";
import type { Order } from "@/models/order";

export const useOrdersApi = () => {
  const getOrders = useCallback(async (customerId?: string): Promise<Order[]> => {
    const response = await apiClient.get<Order[]>("/orders", {
      params: { customerId },
    });
    return response.data;
  }, []);

  const cancelOrder = useCallback(async (orderId: string): Promise<void> => {
    await apiClient.post(`/orders/${orderId}/cancel`);
  }, []);

  return { getOrders, cancelOrder };
};
```

Use the project's existing client, error handling, and authentication approach.
Do not create a new client abstraction for one endpoint. If the project uses
plain functions rather than hooks for API operations, preserve that convention.
