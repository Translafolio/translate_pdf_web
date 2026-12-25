# Persistence helpers

Prefer a focused helper or class instead of scattering storage keys and JSON
parsing through components.

```ts
// src/shared/utils/storage/RecentServers.ts
const STORAGE_KEY = "recent-servers";

export class RecentServers {
  get(): string[] {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value ? (JSON.parse(value) as string[]) : [];
    } catch {
      return [];
    }
  }

  add(url: string): void {
    const next = [url, ...this.get().filter((item) => item !== url)].slice(0, 3);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
}
```

Document whether persisted data is authoritative, stale-tolerant, or only an
offline convenience. Do not persist secrets or tokens in browser storage unless
the product explicitly requires it and the security implications are understood.
