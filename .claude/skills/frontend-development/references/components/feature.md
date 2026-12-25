# Feature-local components

Feature components should receive data and callbacks rather than reaching into
unrelated stores or making their own API calls.

```tsx
// src/pages/orders/components/OrderList.tsx
import { Stack, Text } from "@chakra-ui/react";
import StatusBadge from "@/components/StatusBadge";
import type { Order } from "@/models/order";

// Component prop contracts belong beside the component.
type OrderListProps = {
  orders: Order[];
  onSelect?: (order: Order) => void;
};

const OrderList = ({ orders, onSelect }: OrderListProps) => (
  <Stack as="ul" gap="3" listStyleType="none" m="0" p="0">
    {orders.map((order) => (
      <li key={order.id}>
        <button type="button" onClick={() => onSelect?.(order)}>
          <Text fontWeight="semibold">{order.customerName}</Text>
          <StatusBadge status={order.status} />
        </button>
      </li>
    ))}
  </Stack>
);

export default OrderList;
```

`OrderListProps` is local because it describes this component's public API.
`Order` is imported because it is an API/domain model. Do not define `Order`, an
API response, or a reusable data shape inside this component file. Put those in
`src/models/` or, when they belong only to this page, in
`src/pages/orders/models/`.

For non-button rows, use a semantic element and provide an explicit interactive
control. Do not make a plain `div` clickable without keyboard and focus behavior.
