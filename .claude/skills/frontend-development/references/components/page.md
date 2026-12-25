# Page components

Pages compose a feature and coordinate route parameters, queries, and major UI
states. They should not contain every visual detail or endpoint implementation.

```tsx
// src/pages/orders/OrdersPage.tsx
import { Flex, Heading, Text } from "@chakra-ui/react";
import { useOrders } from "./hooks/useOrders";
import OrderList from "./components/OrderList";
import OrderListSkeleton from "./components/OrderListSkeleton";

const OrdersPage = () => {
  const { data: orders = [], isLoading, error, refetch } = useOrders();

  if (isLoading) return <OrderListSkeleton />;

  if (error) {
    return (
      <Flex direction="column" gap="3" align="center">
        <Text role="alert">Unable to load orders.</Text>
        <button type="button" onClick={() => refetch()}>
          Try again
        </button>
      </Flex>
    );
  }

  return (
    <Flex direction="column" gap="5">
      <Heading size="lg">Orders</Heading>
      {orders.length === 0 ? (
        <Text color="fg.muted">No orders have been created yet.</Text>
      ) : (
        <OrderList orders={orders} />
      )}
    </Flex>
  );
};

export default OrdersPage;
```

The exact primitives depend on the project. The boundary is the important part:
the page owns composition and state transitions while focused components own
visual details.
