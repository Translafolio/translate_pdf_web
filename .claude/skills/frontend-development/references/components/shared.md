# Shared components

Put a component in the shared component directory only when it represents a
genuinely reusable application concept. Give it a narrow, typed API and make
state visible through props.

```tsx
// src/components/StatusBadge.tsx
import { Badge } from "@chakra-ui/react";

// Local typing is appropriate here because this is the component's public API.
type StatusBadgeProps = {
  status: "pending" | "processing" | "complete" | "failed";
};

const statusLabel: Record<StatusBadgeProps["status"], string> = {
  pending: "Pending",
  processing: "Processing",
  complete: "Complete",
  failed: "Failed",
};

const StatusBadge = ({ status }: StatusBadgeProps) => (
  <Badge colorPalette={status === "failed" ? "red" : "blue"}>
    {statusLabel[status]}
  </Badge>
);

export default StatusBadge;
```

Do not extract a component merely to make a file shorter. Extract when it
improves reuse, readability, testing, or a clear visual boundary.
