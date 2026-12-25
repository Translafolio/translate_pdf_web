# Frontend folder organization

Use the target project's established root and naming conventions. The following
layout expresses ownership rather than requiring a particular framework:

```text
src/
├── pages/
│   └── purchases/
│       ├── components/
│       ├── hooks/
│       ├── models/
│       ├── utils/
│       └── PurchasesPage.tsx
└── shared/
    ├── hooks/
    └── utils/
```

## Page-local code

Put a hook in `pages/<page>/hooks/` when it depends on that page's route
parameters, page models, feature API, UI state, or feature-specific behavior.
Put a utility in `pages/<page>/utils/` when it formats, maps, validates, or
otherwise serves only that page or feature.

Examples:

```text
src/pages/purchases/hooks/usePurchaseRefresh.ts
src/pages/purchases/hooks/usePurchases.ts
src/pages/purchases/utils/toPurchaseRowModel.ts
src/pages/purchases/utils/formatPurchaseStatus.ts
```

Keep page-specific hooks and utilities inside the page directory even when they
are imported by several components in that page. Do not place them directly next
to `PurchasesPage.tsx` or in a global directory.

## Shared code

Put a hook in `shared/hooks/` only when it is reused, or clearly designed to be
reused, across independent pages/features without importing page-specific route,
model, or UI state. Put a utility in `shared/utils/` under the same rule.

Examples:

```text
src/shared/hooks/useDebouncedValue.ts
src/shared/hooks/useMediaQuery.ts
src/shared/utils/api/apiClient.ts
src/shared/utils/date/formatDate.ts
```

Do not promote code merely because it is short. Do not make shared code depend on
one page's models or silently encode one feature's assumptions. If the project
already uses an authoritative `src/hooks/`, `src/utils/`, or equivalent layout,
preserve it rather than creating a second convention; apply the ownership rule
within that layout.
