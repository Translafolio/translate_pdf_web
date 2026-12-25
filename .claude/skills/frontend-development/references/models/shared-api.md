# Shared API and domain models

Use `src/models/` for frontend-owned interfaces that describe API resources or
domain concepts reused by multiple features. Keep these files independent from
React, the router, and the visual design system.

```ts
// src/models/order.ts

export type OrderStatus =
  | "pending"
  | "processing"
  | "complete"
  | "failed";

export interface Order {
  id: string;
  customerName: string;
  status: OrderStatus;
}

export interface OrderListResponse {
  items: Order[];
  total: number;
}
```

Use one file per resource or contract when that matches the project. Prefer the
generated client types when the project already has an authoritative generated
API contract. Add a local model when the frontend needs an app-owned contract,
normalization, or a stable type across multiple API consumers.

Do not put Chakra props, React nodes, route objects, or component callbacks in a
shared API model. Keep UI-only props in the component or page-local model.
