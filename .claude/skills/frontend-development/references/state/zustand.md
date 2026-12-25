# Small client stores

Use local component state for temporary interaction state. Use a small store only
for state that genuinely needs to cross component or route boundaries.

```tsx
// src/stores/useSessionStore.ts
import { create } from "zustand";

type SessionStore = {
  currentSessionId: string | null;
  setCurrentSessionId: (id: string) => void;
  clearSession: () => void;
};

export const useSessionStore = create<SessionStore>((set) => ({
  currentSessionId: null,
  setCurrentSessionId: (currentSessionId) => set({ currentSessionId }),
  clearSession: () => set({ currentSessionId: null }),
}));
```

Do not use a global store as a replacement for server-state caching or typed URL
state. Keep actions explicit and keep the store's domain narrow.
