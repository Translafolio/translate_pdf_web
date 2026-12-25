# Typed routes

Use the existing router and typed route APIs. Route parameters and URL search
parameters are the source of truth for shareable state such as filters, sorting,
pagination, tabs, and date ranges.

```tsx
const { serverAddress, sessionId } = useParams({
  from: "/server/$serverAddress/sessions/$sessionId",
});

return (
  <Link
    to="/server/$serverAddress/sessions/$sessionId/library"
    params={{ serverAddress, sessionId }}
  >
    Open library
  </Link>
);
```

Do not duplicate route state in a global store unless there is a concrete reason.
Keep route components thin and move feature UI into local components. Translate
this example to the target router rather than adding TanStack Router.
