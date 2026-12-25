# Page-specific models

Create `src/pages/<page>/models/` when a request, form, filter, route, or view
model belongs only to that page. Page-local models should not leak into shared
components or unrelated features.

```ts
// src/pages/orders/models/orderFilters.ts

export interface OrderFilters {
  search: string;
  status: "all" | "pending" | "processing" | "complete" | "failed";
  page: number;
}
```

```ts
// src/pages/orders/models/orderRow.ts
import type { Order } from "@/models/order";

export interface OrderRowModel {
  order: Order;
  formattedCustomerName: string;
  formattedStatus: string;
  canCancel: boolean;
}
```

Use a page-local model when the type is specific to the screen's presentation
or interaction. If the same API or domain model becomes useful to another
feature, promote the reusable part to `src/models/` rather than importing from
one page into another.

Keep mapping logic in a page hook or utility, not inside the model definition:

```ts
// src/pages/orders/utils/toOrderRowModel.ts
import type { Order } from "@/models/order";
import type { OrderRowModel } from "../models/orderRow";

export const toOrderRowModel = (order: Order): OrderRowModel => ({
  order,
  formattedCustomerName: order.customerName.trim(),
  formattedStatus: order.status[0].toUpperCase() + order.status.slice(1),
  canCancel: order.status === "pending" || order.status === "processing",
});
```
