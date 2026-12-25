# Static literals and declarative composition

Hoist static user-facing strings, labels, headings, and aria labels outside the
component. This keeps component bodies focused on behavior and makes strings
easier to reuse, review, and localize.

```tsx
const ADD_TASK_LABEL = "Add task";
const TASK_TITLE_LABEL = "Task title";

const TaskToolbar = () => (
  <div>
    <label htmlFor="task-title">{TASK_TITLE_LABEL}</label>
    <button type="button">{ADD_TASK_LABEL}</button>
  </div>
);
```

If the project has internationalization, use its message resources or keys as
the source of truth. Dynamic API values and intentional interpolation remain
dynamic; do not force those into unrelated constants.

Keep JSX declarative and compose named components or existing design-system
primitives. Do not render an anonymous function that returns JSX:

```tsx
// Avoid: a function value is being rendered as a child.
const DummyComponent = () => (
  <div>{() => <p>Another component</p>}</div>
);
```

```tsx
const AnotherComponent = () => <p>Another component</p>;

const DummyComponent = () => (
  <div>
    <AnotherComponent />
  </div>
);
```

Do not declare `AnotherComponent` inside `DummyComponent`. Move complex branches
into named components or focused functions. Ordinary `map` callbacks used to
transform data into elements are valid; the violation is passing a bare function
as JSX content or hiding a component definition inside render logic.
