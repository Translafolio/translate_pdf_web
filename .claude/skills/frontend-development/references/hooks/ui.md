# UI behavior hooks

UI hooks should be focused and predictable. Extract a hook when it encapsulates
reusable behavior, side effects, or a domain boundary—not merely to hide a few
lines of JSX.

```tsx
// src/shared/hooks/useDebouncedValue.ts
import { useEffect, useState } from "react";

export const useDebouncedValue = <T,>(value: T, delayMs: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedValue(value), delayMs);
    return () => window.clearTimeout(timeoutId);
  }, [delayMs, value]);

  return debouncedValue;
};
```

Keep cleanup, dependencies, and browser-only behavior explicit. Prefer the
project's existing utility or hook when one already expresses the behavior.
