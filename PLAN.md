# PLAN — translate_pdf_web

The build plan and design system for the web app. Work through the phases in
order and tick the checkboxes as each item lands. When a decision changes,
update this file in the same change.

- Design references: [references/UI_REFERENCE.MD](references/UI_REFERENCE.MD)
  and its images. "Image N" below means `references/image-N.png`, and "image 0"
  means `references/image.png` (the dark quick-actions grid).
- Backend contract: `../translate_pdf_api/openapi/openapi.yaml`
  (base path `/v1`, bearer token, errors as RFC 9457 `Problem`).
- Implementation rules: [AGENTS.md](AGENTS.md) and
  [.claude/skills/frontend-development/SKILL.md](.claude/skills/frontend-development/SKILL.md).

---

## 1. Scope

| Feature | Backend | Plan |
| --- | --- | --- |
| Register, sign in, sign out, delete account | Real | Build against the API |
| "Remember me" (90-day session) | Not yet | **Backend request** (§6.4); the checkbox ships once the API accepts it |
| Upload PDF, list and delete files, download | Real | Build against the API |
| Translate a document (all pages or chosen pages) | Real | Build against the API, with live progress |
| Live run progress (SSE) and run history | Real | Build against the API |
| LLM credentials and per-step model settings | Real | Build against the API |
| Glossary: series and terms (write-only) | Real | Build later (Phase 7), forms only |
| OCR only | Not yet | **Mock**, design complete |
| Images to PDF | Not yet | **Mock**, design complete |
| PDF tools (merge, split, compress…) | Not yet | **Mock**, design complete |
| Folders | Not in API | **Local-only** (browser storage) until the API has them |
| Notion-style editing of the translated text | Not yet | **Backend request** (§6.4). Build against the proposed contract with a mock adapter, and switch to the real API when it lands |
| Token usage | Not in API | **Mock**, clearly labeled |

**Mock rule:** every mocked surface shows a visible `Preview` chip. Mock
adapters live only in `src/mocks/`. A failing real request never falls back to
mock data silently.

---

## 2. Design direction: "soft periwinkle, bubbly"

The look comes from images 1, 2, 5 and 10: a periwinkle backdrop, a large
rounded white app shell floating on it, light-gray canvas, and white "bubble"
cards. Saturated color is reserved for the primary action, the active nav item
and data. A warm peach-to-pink gradient appears **only** on AI/translate magic
moments.

The bubbly feel comes from these principles:

1. **Layered surfaces, not borders.** Depth comes from four stacked layers:
   backdrop → glass frame → shell → canvas → card. Hairline borders are rare,
   and when present they are white highlights, not gray lines.
2. **Big, consistent radii.** Nothing is sharp. Corners nest so that each inner
   radius equals the outer radius minus the padding.
3. **Pills everywhere small.** Chips, tags, segmented controls, the search
   field, toolbar groups and toasts are pills.
4. **Soft, blue-tinted shadows.** Shadows are diffuse and tinted with the brand
   hue, never black.
5. **Pastel letter avatars.** Folders and providers get a round tinted circle
   with one letter (image 5).
6. **Springy, small motion.** Buttons press in, cards lift on hover, popovers
   pop in with a slight overshoot. All of it is disabled under
   `prefers-reduced-motion`.
7. **Calm data.** Charts use brand periwinkle, peach and mint (the storage gauge
   in image 5). Status chips are pastel backgrounds with darkened text.

The dark screenshots (images 0 and 7) are used for **layout only**, not color.
Their content is restyled in the light, bubbly language.

---

## 3. Design tokens

The colors below were **sampled from the reference images**. Some sampled values
were too light for readable text; those are darkened to reach WCAG AA, and the
sampled value is kept for fills, charts and decoration. Ratios were measured.

### 3.1 Color

#### Brand (periwinkle)

| Token | Hex | Source / use |
| --- | --- | --- |
| `--brand-50` | `#F3F5FE` | Hover wash on white |
| `--brand-100` | `#E7ECFD` | Info chip bg, selected row, active tab bg |
| `--brand-200` | `#CBD5FA` | Backdrop gradient end, focus halo |
| `--brand-300` | `#ADBFF6` | **Sampled** page backdrop (image 1) |
| `--brand-400` | `#9CB4F6` | **Sampled** chart bars/area (image 10) |
| `--brand-500` | `#7389ED` | **Sampled** brand: active nav pill, logo, gauge, focus ring, icons |
| `--brand-600` | `#5468D8` | Primary button fill (white text 4.83:1 ✅) |
| `--brand-700` | `#4A5DCB` | Links, brand text on white/brand-100 (4.79:1 ✅) |
| `--brand-800` | `#3F51B5` | Pressed primary |

> `#7389ED` with white text is only 3.22:1. That is fine for icons and large
> shapes (≥3:1) but **not** for button labels, so the primary button uses
> `--brand-600`.

#### Warm accent (AI / magic)

| Token | Hex | Use |
| --- | --- | --- |
| `--peach-400` | `#F0A866` | **Sampled** gradient start; storage "attachments" segment |
| `--peach-300` | `#E4A872` | **Sampled** gauge orange, collaborator cursor label |
| `--coral-400` | `#DE8A96` | **Sampled** gradient middle |
| `--pink-400` | `#D87EAE` | **Sampled** gradient end |
| `--highlight` | `#F6DCC6` | Text highlight (image 3); ink on it 10.7:1 |
| `--gradient-ai-soft` | `linear-gradient(135deg, #F0A866, #DE8A96 55%, #D87EAE)` | Decoration only (nav sparkle, empty-state art) |
| `--gradient-ai` | `linear-gradient(135deg, #E8914F, #D46A7C 50%, #C45E98)` | Icon-only AI button. Keep the white glyph centered over the middle stop (3.41:1 ✅) |
| `--gradient-ai-strong` | `linear-gradient(135deg, #C2513F, #B94A5C 50%, #A8447F)` | AI buttons with a white text label: every stop is ≥4.6:1 ✅ |

#### Neutrals and surfaces

| Token | Hex | Source / use |
| --- | --- | --- |
| `--ink-900` | `#282C2C` | **Sampled** headings (12.6:1 on canvas) |
| `--ink-700` | `#3B3F40` | Strong body, table primary cell |
| `--ink-600` | `#585C5C` | **Sampled** body text (6.8:1) |
| `--ink-500` | `#666973` | Muted text: timestamps, table headers (≥4.9:1 on every surface). The sampled `#A0A0A6` was 2.6:1, too light |
| `--ink-300` | `#C9CBD2` | Disabled text, strong dividers |
| `--line` | `#E9EBF0` | Hairlines inside panels, dotted table separators |
| `--surface-backdrop` | `#B2C2F8` | **Sampled** page backdrop |
| `--surface-canvas` | `#F1F2F6` | **Sampled** main canvas behind panels |
| `--surface-panel` | `#F6F8FA` | **Sampled** panel bg (Recent Documents, Activity) |
| `--surface-card` | `#FFFFFF` | Cards, inputs, sidebar, toolbar pills |
| `--surface-glass` | `rgb(255 255 255 / 0.35)` | Frame around the shell, blurred |
| `--surface-inverse` | `#3C3C40` | **Sampled** dark pill (image 10 "Set up", tooltips, pause button) |

#### Status

| Status | Text | Background | Dot/chart | Ratio |
| --- | --- | --- | --- | --- |
| Info / in progress | `#4A5DCB` | `#E7ECFD` | `#7389ED` | 4.79 |
| Success / completed | `#34732A` | `#E6F6E1` | `#9CD88A` (sampled) | 5.13 |
| Warning / queued | `#9A5B22` | `#FDF1E6` | `#E4A872` (sampled) | 4.85 |
| Neutral / original | `#5E616B` | `#EFF0F4` | `#C9CBD2` | 5.43 |
| Danger / failed | `#B42339` | `#FDECEE` | `#DE3048` (sampled notification dot) | 5.68 |

#### Pastel tints (folders, tags, providers)

| Name | Bg | Text | Ratio |
| --- | --- | --- | --- |
| Sage | `#DCE8E4` | `#46574F` | 6.1 |
| Mint | `#E8F8E4` | `#3E6B34` | 5.65 |
| Sand | `#ECE4DE` | `#6B5646` | 5.49 |
| Lavender | `#E7ECFD` | `#4A5DCB` | 4.79 |
| Blush | `#FBE8EC` | `#9C3A55` | 5.67 |

Assign a tint by hashing the folder or provider name, so the same name always
gets the same tint.

### 3.2 Shape, elevation, spacing, type, motion

```css
/* src/styles/tokens.css — starting point, not final */
:root {
  /* radius: nest inner = outer − padding */
  --radius-xs: 8px;    /* kbd hints, small thumbnails */
  --radius-sm: 12px;   /* buttons, inputs, icon buttons, menu items */
  --radius-md: 16px;   /* cards, list rows, thumbnails */
  --radius-lg: 24px;   /* panels */
  --radius-xl: 32px;   /* app shell */
  --radius-pill: 999px;

  /* elevation: brand-tinted, diffuse */
  --shadow-xs: 0 1px 2px rgb(40 52 110 / 0.06);
  --shadow-sm: 0 2px 8px -2px rgb(60 80 170 / 0.10);
  --shadow-md: 0 8px 24px -8px rgb(60 80 170 / 0.18);
  --shadow-lg: 0 24px 56px -16px rgb(60 80 170 / 0.28);
  --highlight-inset: inset 0 1px 0 rgb(255 255 255 / 0.8);
  --focus-ring: 0 0 0 2px #fff, 0 0 0 4px var(--brand-500);

  /* spacing: 4px base */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-10: 40px;

  /* type: Outfit (geometric, round, matches the mockups) */
  --font-sans: "Outfit Variable", "Outfit", system-ui, sans-serif;
  --text-xs: 0.75rem;   /* 12 — chips, meta */
  --text-sm: 0.8125rem; /* 13 — table, secondary */
  --text-base: 0.875rem;/* 14 — body, buttons */
  --text-md: 1rem;      /* 16 — panel titles */
  --text-lg: 1.25rem;   /* 20 — section titles */
  --text-xl: 1.75rem;   /* 28 — page titles */
  --text-2xl: 2.25rem;  /* 36 — greeting, document title */

  /* motion */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-bubble: cubic-bezier(0.34, 1.56, 0.64, 1); /* slight overshoot */
  --dur-fast: 120ms; --dur-base: 180ms; --dur-slow: 280ms;
}
```

- **Font weights:** 400 body, 500 labels and panel titles, 600 headings.
- **Numbers:** use `font-variant-numeric: tabular-nums` in tables, counters and
  progress. Check that Outfit supports it; if not, use a system fallback for
  numerals.
- **Interaction recipes:**
  - Button press: `scale(0.97)` over `--dur-fast`.
  - Card hover: `translateY(-2px)` with `--shadow-md`.
  - Popover and menu enter: `scale(0.96 → 1)` and fade, with `--ease-bubble`.
  - Toast enter: slide up 12px and fade.
- **Reduced motion:** remove transforms and keep opacity fades.

### 3.3 The shell recipe

- **Body:** `--surface-backdrop`, plus two large, fixed, blurred radial blobs:
  `--brand-200` top-left and `--peach-400` at 12% opacity bottom-right.
- **Glass frame:** a 12px `--surface-glass` frame with `backdrop-filter: blur(20px)`,
  radius `calc(var(--radius-xl) + 12px)`.
- **App shell:** white rail plus `--surface-canvas` main area, radius
  `--radius-xl`, `--shadow-lg`. The shell is inset 16px from the viewport at
  ≥1024px and full-bleed with no radius below 768px.
- **Panels:** `--surface-panel`, radius `--radius-lg`. Cards inside panels are
  white, radius `--radius-md`, `--shadow-xs` plus `--highlight-inset`.

---

## 4. Information architecture

### 4.1 Routes

| Route | Screen | Reference |
| --- | --- | --- |
| `/login`, `/register` | Auth (centered bubble card on the backdrop) | — |
| `/` | Dashboard | 0, 1, 5 |
| `/documents` | All documents, filterable by `?folder=&status=&q=` | 1, 2 |
| `/documents/:fileId` | Document overview (Notion-style page) | 3, 4 |
| `/documents/:fileId/view` | PDF workspace: viewer, translate bar, run panel | 6, 7, 8 |
| `/activity` | Runs and tasks, charts, usage (advanced view) | 10 |
| `/tools/ocr` | OCR (**mock**) | 0 |
| `/tools/images-to-pdf` | Images to PDF (**mock**) | 9 |
| `/tools/pdf` | PDF tools hub (**mock**) | 0 |
| `/settings/models` | LLM credentials and per-step models | — |
| `/settings/glossary` | Add series and terms | — |
| `/settings/account` | Profile, sign out, delete account | — |

Filters, the view mode, the current page and zoom live in **search params**, so
a URL always reproduces the same view.

### 4.2 Shell layout (image 2)

```text
┌──────┬────────────────┬───────────────────────────────────────────┐
│ Rail │ Context panel  │ Top bar: [Search ⌘K]          [🔔] [avatar]│
│ 72px │ 280px          ├───────────────────────────────────────────┤
│ logo │ account menu   │                                           │
│ ⟨⟩   │ Home       ··· │              Page content                 │
│ ⌂    │ ▾ Folders  (3) │                                           │
│ 📄   │   P Product (4)│                                           │
│ ⏱    │   M Market (6) │                                           │
│ ⊞    │   …docs        │                                           │
│ ✦    │                │                                           │
│ ⚙ 👤 │                │                                           │
└──────┴────────────────┴───────────────────────────────────────────┘
```

- **Rail**, top to bottom: logo, collapse-panel toggle, Home, Documents,
  Activity, Tools, then a **✦ Translate** button with the soft AI gradient icon
  that opens the translate dialog from anywhere. At the bottom: Settings and the
  avatar. The active item is a `--brand-500` rounded-square pill with a white
  icon.
- **Context panel:** on Home and Documents it holds the folder tree (local-only)
  with pastel letter avatars, counts and an "Unsorted" group. On Settings it
  holds the settings sub-nav. It can be collapsed, and the choice is persisted.
- **Top bar:** a pill search field with a `⌘K` / `Ctrl K` hint that filters
  documents client-side, a notifications bell (a red dot for failed or finished
  runs since the last visit), and the avatar menu.

### 4.3 Responsive behavior

| Width | Behavior |
| --- | --- |
| ≥1280 | Rail, context panel, main content. Dashboard is 2/3 main + 1/3 aside |
| 1024–1279 | Context panel becomes an overlay drawer. Dashboard aside wraps below |
| 768–1023 | Single column. Workspace side panels become drawers. Thumbnails hidden by default |
| <768 | Rail becomes a bottom tab bar (Home, Documents, ✦, Activity, Settings). Shell is full-bleed. Tables become card lists. Toasts are full-width at the bottom |

---

## 5. Screens

### 5.1 Dashboard (images 1, 0, 5)

- **Header:** "Good morning, {username}!", chosen by local time. On the right:
  a period select (This week / This month), a secondary "Upload" button and a
  primary "New translation" button.
- **Quick actions** (image 0, restyled light): a 2×2 grid of white bubble cards.
  Each card has a tinted icon circle, a title and a one-line description.
  Translate is real. OCR, Images to PDF and PDF Tools carry a `Preview` chip.
- **Recent documents:** a horizontal row of cards. Each card shows a
  first-page thumbnail (rendered client-side with pdf.js, lazily, and cached),
  a status chip in the corner (like the "Product" tags), the name, and a relative
  time.
- **All documents table:** columns are Name, Pages, Size, Uploaded, Last run,
  Status and a row menu (Open, Translate, Download original, Download
  translation, Delete). The mockup's Owner and Collaborators columns are dropped
  because the API is single-user.
- **Aside:**
  - **Activity feed:** recent run transitions ("Translation of *X* completed",
    "*Y* failed: OCR engine unavailable"), derived from `GET /runs`.
  - **Storage overview gauge** (image 5): a semicircle with rounded segment
    caps. Real data: the total of `size_bytes` and the number of files and pages.
    The API exposes no quota, so the percentage needs a decision (§9).
- **States:**
  - Loading: skeletons that match the card shapes.
  - Empty: a friendly illustration, "Drop a PDF here to translate it", and a
    dropzone.
  - Error: an inline alert with a "Try again" button.

### 5.2 Translate dialog and the upload toaster (the core flow)

The user must be able to submit a file and move on. Upload and translation
progress live in **bottom-right toasts** that persist across routes.

1. **Entry points:** the ✦ rail button, "New translation", the Translate quick
   action, dropping a PDF anywhere on the dashboard or documents page, and the
   row menu of an existing file (which skips the upload).
2. **Dialog** (radius `--radius-lg`, pops in):
   - Dropzone or chosen-file summary.
   - **Language pair:** `[Source ▾] ⇄ [Target ▾]`, from `GET /languages`,
     cached for a long time. The last pair used is remembered.
   - **Document type:** a segmented control, Manga or Document.
   - **Pages:** All, or a range input such as `1-5, 8`.
   - **Advanced** (a disclosure): OCR engine, OCR quality (a 5-step slider),
     series (for the glossary), "Don't reuse cached results" (`no_cache`), and a
     per-run model override.
   - If no LLM settings are saved, show an inline callout that links to
     `/settings/models` before submitting (`llm_settings_required`).
3. **Submit:** the dialog closes immediately and a toast appears:
   - Uploading `n%` (XHR, for upload progress).
   - Queued.
   - **OCR** `12/40` → **Translating** `12/40` → **Rendering** `12/40`, as a
     three-segment step bar with cached pages shown in a lighter shade.
   - Completed: "Open" and "Download" buttons, then auto-dismiss after 8s
     unless hovered or focused.
   - Failed: a human-readable reason (from `RunError`) and "Retry" or "Settings".
   - "Cancel" (`POST /runs/{id}/cancel`) is available while queued or running.
4. **Toast stack:** at most 3 visible plus a "+n more" pill, and each toast can
   collapse to a slim pill. The region uses `aria-live="polite"` and announces
   only step changes and the end state, not every page.
5. **Live updates:** read `GET /runs/{id}/events/stream` with `fetch` plus a
   small SSE parser, because `EventSource` can't send `Authorization`.
   - On disconnect, reconnect with `Last-Event-ID` and backoff.
   - On `429 too_many_streams`, poll `GET /runs/{id}` every 3s instead.
6. **Resume after reload:** on app start, read `GET /runs` and restore toasts
   for queued and running runs.

### 5.3 Document overview, Notion-style (images 3, 4)

- Breadcrumb: `Home / Folder / Document`.
- A large title (`--text-2xl`, weight 600) with a status chip at the top right.
- A property list, like Notion properties: Pages, Size, Uploaded, Languages,
  Last run, Folder.
- A preview card with the first page and an "Open viewer" button.
- **Runs:** a list of this file's runs (`GET /runs?file_id=`), each with a
  status chip, languages, duration, and Download/Cancel actions.
- **Translated text editor** (needs the endpoints in §6.4.1; mock adapter
  until then). The document reads like a Notion page:
  - Text appears page by page under a small "Page 3" divider. Each text block
    from the latest completed run is an editable paragraph that grows with its
    content.
  - Hovering a block shows its source text in a muted line above it, so the
    user can compare.
  - Edited blocks get a small `--peach-300` dot. A block being edited gets the
    `--highlight` wash from image 3.
  - Selecting a block shows the floating pill toolbar from image 4: "Revert to
    machine translation", "Copy source", a "…" menu, and on the right the
    AI-gradient button "Retranslate this block".
  - v1 edits plain text only. Bold, italic and alignment appear only if the
    renderer can apply them (§9).
  - Saving is automatic, debounced 800ms per block, with a "Saved" / "Saving…" /
    "Couldn't save · Retry" indicator in the header. Unsaved text is never
    discarded on error.
  - A sticky bar shows "3 pages edited · [Update PDF]". Clicking it re-renders
    those pages. Progress appears in the usual bottom-right toast, and the
    workspace's Translated view then shows the new PDF.
- Footer: "Last updated 2h ago".

### 5.4 PDF workspace (images 6, 7, 8)

```text
┌───────────────────────────────────────────────────────────────────┐
│ ← Name.pdf   [– 150% +]  [ 1 / 40 ]  [Original|Translated|Split] │
│                                         [✦ Translate ▾] [⤓ ▾]    │  ← floating pill toolbar
├─────────┬───────────────────────────────────────┬─────────────────┤
│ Pages   │                                       │ Translation     │
│ ▢ 1     │          ┌──────────────┐             │ ● Running       │
│ ▣ 2 ◀── │          │  page sheet  │             │ OCR      40/40  │
│ ▢ 3     │          │ (white, r16, │             │ Translate 12/40 │
│         │          │  shadow-md)  │             │ Render    0/40  │
│         │          └──────────────┘             │ [Cancel]        │
│         │                                       │ History ▾       │
├─────────┴───────────────────────────────────────┴─────────────────┤
│ Page 2 of 40 · 150% · Translating 30%                             │  ← status bar
└───────────────────────────────────────────────────────────────────┘
```

- **Translate popover** (image 8): a `[English ▾] → [Korean ▾]` row, then two
  big menu rows: "Translate entire document" and "Translate current page"
  (`pages: [n]`), and a "More options…" link that opens the full dialog.
- **Thumbnails:** white rounded thumbnails; the selected one gets a 2px
  `--brand-500` ring and a page-number pill. Virtualize the list.
- **Canvas:** pages render lazily with pdf.js on `--surface-canvas`. Each page
  is a white sheet with `--radius-md` and `--shadow-md`.
  - **Split** view shows original and translation side by side with synced
    scrolling.
  - **Translated** is disabled until a completed run exists.
- **Right panel:** the live step progress of the latest run, its options, a
  history of runs, and the error with a recovery action. It can be collapsed.
- **Keyboard:** `PgUp`/`PgDn` and `←`/`→` change pages, `Ctrl +`/`Ctrl -` zoom,
  and the toolbars use roving focus.
- Image 6's editing tabs (Annotate, Edit, Form…) aren't supported by the API.
  They are deferred to the PDF Tools mock and not shown in the real workspace.

### 5.5 Activity (image 10, advanced view)

- **Tasks table:** File, Status chip, Started, Duration (instead of the
  mockup's Deadline), Pages (completed/total), and a Tracking column. Tracking shows a progress ring for
  running runs and a round dark `--surface-inverse` stop button that cancels.
  The API can't pause, so there is no play/pause.
- **Pages processed per day:** a bar chart in the style of image 10, with
  rounded caps, the current day highlighted with a `--brand-400` gradient fill,
  and the others as thin dark lines.
- **Completed runs over time:** a smooth area line with a dark pill tooltip
  (the "30" bubble).
- **Token usage** (**mock**, `Preview` chip): per-step tokens by model.
- Charts are hand-made SVG. Their scope is too small to justify a chart library.

### 5.6 Settings

- **Models:**
  - **Credential cards:** a provider letter avatar, name, base URL, and
    `•••• last4`, with Edit and Delete. Deleting is blocked by
    `credential_in_use`, which gets an explanation.
  - **Add/edit dialog:** provider select. An API key is required unless the
    provider is Ollama. A base URL is required for Ollama. A "Verify TLS" toggle
    shows a red warning when off.
  - **Model routing:** rows for Default, OCR, Translation, Layout and Font
    selection. Each row has a credential select and a model input, plus advanced
    token limits. The optional rows have a "Use default" toggle. Layout and OCR
    are hinted as needing image-capable models.
- **Glossary:** an "Add series" form (title and aliases) and an "Add term" form
  (series, source language, term, kind, and translations per target language).
  The API has no list endpoint, so these are forms only.
- **Account:** username, email, created date, and sign out. The danger zone
  deletes the account after the password is confirmed.

### 5.7 Mocked tools

- **OCR:** dropzone, then engine and quality, then a result panel with
  extracted text and copy/download.
- **Images to PDF** (image 9, restyled bubbly):
  - Left: an image list with thumbnails.
  - Center: a canvas with reorder and rotate.
  - Right: page size, orientation and margin.
  - Two stacked CTAs: brand "Create PDF" and gradient "Create & translate".
- **PDF tools hub:** a card grid (Merge, Split, Compress, Rotate, Reorder,
  Extract pages). Each card opens a mocked flow.

### 5.8 Auth

A centered white bubble card on the backdrop, with the logo above it.

- **Sign in:** username and password. `too_many_attempts` shows a countdown
  from `Retry-After`.
- **Register:** username, email and password, validated with the API's
  patterns: username `^[A-Za-z0-9][A-Za-z0-9._-]*$` (3–64 characters), password
  12–128 characters. `signup_disabled` shows a friendly message.
- **Remember me:** a checkbox on the sign-in form. Unchecked, the session lasts
  **7 days**, which is the API's current fixed lifetime. Checked, it lasts
  **90 days**, which needs the backend change in §6.4.2. Both lifetimes are
  fixed from sign-in, not extended by use.
- **Token persistence:** the session survives reloads and closing the tab or
  browser.
  - A storage helper keeps `{ token, expiresAt }` in `localStorage`.
  - On load, an expired session is discarded and the user is sent to sign-in.
    A timer also signs the user out at `expires_at` while the app is open.
  - The server's `expires_at` is the source of truth. The client never extends
    it.
  - `localStorage` can be read by any script running on the page, so ship a
    strict Content-Security-Policy (no inline scripts, no third-party scripts)
    and never render untrusted HTML.
  - Sign out calls `DELETE /sessions/current` and then clears storage. Other
    open tabs follow through the `storage` event.
- **401 handling:** any 401 clears the session and redirects to
  `/login?redirect=…`.

---

## 6. API ↔ UI mapping

### 6.1 Document status chip

A file has no status of its own, so the chip shows the latest run of that file.

| Latest run | Chip | Tone |
| --- | --- | --- |
| none | Original | Neutral |
| `queued` | Queued | Warning |
| `running` | Translating 30% | Info, with a mini progress bar |
| `completed` | Translated · EN→KO | Success |
| `failed` | Failed | Danger |
| `canceled` | Canceled | Neutral |

### 6.2 Messages

`RunError` and `ProblemCode` values map to human-readable messages in a
constants file. Each message has a recovery action: "Check your model settings"
for `credential_unavailable`, "Delete some files" for `storage_full`, and so on.
`Problem.errors[].field` maps onto form fields.

### 6.3 Gaps between the design and the API

| Designed | API reality | Decision |
| --- | --- | --- |
| Folders | None | Local-only, per user, in browser storage |
| Owners, collaborators, comments | Single-user | Dropped; the feed uses own runs |
| Storage quota % | No quota endpoint | §9 |
| Token usage | Not exposed | Mock |
| Text editing | PDFs only | Backend request, §6.4.1 |
| Remember me | Fixed 7-day sessions | Backend request, §6.4.2 |
| Pause/resume | Cancel only | Cancel only |
| Server-side search | None | Client-side filter over loaded pages |
| Glossary list | Write-only | Forms only |
| Rename a file | None | Read-only name |

### 6.4 Backend requests (for `translate_pdf_api`)

These requests describe what the frontend needs. Names and shapes are a
proposal; the backend owns the final contract in `openapi.yaml`. When the
contract lands, regenerate the types (`gen:api`) and update this section.

#### 6.4.1 Editing the translated text

1. **Read the text blocks of a run, page by page.**
   - Proposed: `GET /runs/{run_id}/pages/{page}/blocks`, or the same for a
     range of pages, with pagination.
   - Each block needs: a stable `id`, the `page`, a reading `order`, the
     `source_text`, the `translated_text`, an `edited` flag, and its box on the
     page (`bbox` in page units, so the viewer can highlight it).
   - Answers 409 `result_not_ready` until the run is completed.
2. **Save an edit.**
   - Proposed: `PATCH /runs/{run_id}/blocks/{block_id}` with
     `{ translated_text }`.
   - Returns the block. Saving the same text twice is harmless.
3. **Revert a block** to the machine translation.
   - Proposed: `DELETE /runs/{run_id}/blocks/{block_id}/edit`, or `PATCH` with
     `translated_text: null`.
4. **Re-render the edited pages.**
   - Proposed: `POST /runs/{run_id}/render` with an optional `pages` list.
   - It should reuse the existing run events, with a `rendering` step and
     `page_completed`, so the toast and the SSE reader need no new logic.
   - Afterwards, `GET /runs/{run_id}/result` returns the updated PDF.
5. **Optional: retranslate one block** with the configured translation model.
   - Proposed: `POST /runs/{run_id}/blocks/{block_id}/retranslate`.
   - Powers the AI button in the floating toolbar. Hide the button if the
     endpoint isn't built.

Questions for the backend:

- Do edits belong to the run, or to the account's translation cache? If they
  belong to the cache, a later run of the same PDF with the same settings
  would keep them.
- What happens to edits on a `no_cache` rerun?
- Can the renderer apply inline formatting (§9)?

#### 6.4.2 Remember me

- Add `remember_me: boolean` (default `false`) to the `Login` schema.
- When it is `true`, the session lifetime is 90 days instead of the current
  `SESSION_LIFETIME` of 7 days.
- `Session.expires_at` already reports the result, so the frontend needs
  nothing else.

---

## 7. Technical foundation

### 7.1 What exists today

- React 19, Vite 8, TypeScript 7, React Compiler, oxlint, and bun.
- No router, no styling system and no data library yet.
- The `src/` folder still holds the Vite template.

### 7.2 Proposed dependencies (decision needed, see §9)

Each dependency below meets a concrete requirement of this plan. The skill's
reference patterns already assume TanStack Query, React Hook Form + Zod, and
Zustand.

| Need | Proposal | Why |
| --- | --- | --- |
| Styling | **CSS Modules + `tokens.css`** (built into Vite) | No dependency; tokens as CSS variables |
| Routing | `@tanstack/react-router` | Typed params and validated search params (§4.1) |
| Server state | `@tanstack/react-query` | Caching, invalidation, pagination with `next_cursor` |
| API types | `openapi-typescript` (dev) + `openapi-fetch` | Types generated from the contract, so they never drift |
| Forms | `react-hook-form` + `zod` + `@hookform/resolvers` | Schema-validated forms; field errors from `Problem.errors` |
| Client state | `zustand` | Toast/run queue and session, shared across routes |
| Accessible primitives | `@radix-ui/react-*` (dialog, popover, dropdown-menu, select, tooltip, toggle-group) | Focus trapping and keyboard support; unstyled, so the look stays ours |
| PDF rendering | `pdfjs-dist` | Thumbnails, viewer, split view |
| Icons | `lucide-react` | Rounded outline icons that match the references |
| Font | `@fontsource-variable/outfit` | Self-hosted, so no requests go to Google Fonts |
| Rich text | *None for v1* | Blocks are plain text, so auto-growing textareas are enough. Revisit `@tiptap/react` only if the renderer gains inline formatting |

### 7.3 Infrastructure notes

- **Dev proxy:** add `server.proxy: { '/v1': 'http://127.0.0.1:8000' }` to
  [vite.config.ts](vite.config.ts). The API listens there in docker-compose and
  sets no CORS headers, so production needs the same-origin reverse proxy too.
- **Type generation:** add a `gen:api` script that runs `openapi-typescript`
  against `../translate_pdf_api/openapi/openapi.yaml` and writes
  `src/shared/models/api.gen.ts`.
- **Authenticated downloads:** downloads need the bearer token, so fetch a blob,
  create an object URL, and revoke it afterwards. Uploads use XHR to report
  progress.

### 7.4 Folder structure (per the frontend skill)

```text
src/
├── app/                 # router, providers, shell layout, route tree
├── styles/              # tokens.css, global.css (reset, fonts, body backdrop)
├── shared/
│   ├── components/ui/   # Button, Chip, Card, Panel, Dialog, Toast, Gauge, …
│   ├── components/layout/ # Rail, ContextPanel, TopBar, AppShell
│   ├── hooks/           # useMediaQuery, useHotkey, useRunStream, …
│   ├── models/          # api.gen.ts + domain types
│   ├── stores/          # session, jobs (toasts)
│   ├── utils/           # api client, sse parser, formatters, storage helper
│   └── constants/       # copy, aria labels, error messages
├── pages/
│   ├── auth/ dashboard/ documents/ document/ workspace/
│   ├── activity/ settings/ tools/
│   │   └── <page>/{components,hooks,models,utils}/<Page>.tsx
└── mocks/               # explicit mock adapters (tools, tokens, folders seed)
```

---

## 8. Phases

Each phase ends with these quality gates:

- `bun run lint`
- `bun run build`
- `bunx react-doctor@latest -y --verbose --no-score`
- A manual check at widths 375, 768, 1280 and 1440, of keyboard use, and of
  loading, empty, error and success states.

No tests are written unless they are requested (per AGENTS.md).

### Phase 0: decisions and foundation ✅

- [x] Answer the open questions in §9 and update this plan. Dependencies are
      approved; the remaining questions use the defaults noted in §9.
- [x] Install the approved dependencies. Each is added in the phase that first
      uses it: `react-hook-form`, `zod` and `zustand` in Phase 2, `pdfjs-dist`
      in Phase 3.
- [x] Remove the Vite template.
- [x] Add [src/styles/tokens.css](src/styles/tokens.css) and
      [src/styles/global.css](src/styles/global.css).
- [x] Set `<title>`, the favicon and `lang` in `index.html`.
- [x] Add the dev proxy and the `gen:api` script, and generate the API types.
      `openapi-typescript` needs TypeScript 5's JavaScript API, and the project
      runs TypeScript 7, so the script runs it through `npx` with pinned
      versions instead of adding a second TypeScript to the project.
- [x] Add the API client
      ([src/shared/utils/api/apiClient.ts](src/shared/utils/api/apiClient.ts)):
      base `/v1`, bearer header, `ApiError` carrying the `Problem`, and an
      `onUnauthorized` hook for a 401 on a request that carried a token.

### Phase 1: UI kit ✅

Components live in [src/shared/components/ui/](src/shared/components/ui/).

- [x] Add a dev-only `/_kit` route that shows every token and component, for
      visual review. Production builds leave it out entirely.
- [x] Buttons: primary, secondary (white), ghost, inverse (dark pill),
      AI-gradient, danger, and icon-only with a required `label`.
      `buttonClasses()` styles a router link as a button.
- [x] Display components: Chip (status tones and tag tints), LetterAvatar,
      Card, Panel, Kbd, Skeleton, EmptyState, InlineAlert.
- [x] Form controls: TextField, PasswordField, SearchField, Select,
      SegmentedControl, Switch, StepSlider, Dropzone. LanguagePairPicker moves
      to Phase 3, where the translate feature owns it with `GET /languages`.
- [x] Overlays and menus: Dialog, Drawer, Popover, Menu, Tooltip.
- [x] Toast plus ToastRegion (it announces only the `announcement` text, not
      every progress tick), StepProgress (cached work in a lighter shade),
      ProgressRing.
- [x] Gauge, BarChart and AreaChart, each with a visually hidden data table.
- [x] Table, which becomes cards when its container is narrower than 640px (a
      container query, so it also adapts inside narrow panels).

**Done when:** `/_kit` matches the references' feel and every interactive
component works by keyboard.

### Phase 2: auth and shell

- [ ] Login and register pages, and a session store persisted in
      `localStorage`, with an expiry check on load, a timer that signs out at
      `expires_at`, and sign-out shared across tabs.
- [ ] "Remember me" checkbox, sending `remember_me` once §6.4.2 is in the API.
      Hide it until then.
- [ ] AppShell: glass frame, rail, collapsible context panel, top bar, and the
      responsive variants (drawer, bottom tab bar).
- [ ] Route guards, the 401 redirect, and the avatar menu with sign out.

### Phase 3: documents and the core flow

- [ ] Documents list with cursor pagination, search, and a status chip per file.
- [ ] Translate dialog with upload (XHR progress), then create run, then the toast.
- [ ] Jobs store, SSE stream reader with reconnect, polling fallback, and
      resume on load.
- [ ] Row actions: download original and translation, delete with confirmation
      (`run_active` blocks deletion).
- [ ] Dashboard: greeting, quick actions, recent documents with pdf.js
      thumbnails, the table, the activity feed, and the storage gauge.

### Phase 4: workspace and overview

- [ ] PDF viewer: lazy pages, zoom, page navigation, thumbnails, keyboard.
- [ ] Translate popover: whole document or current page.
- [ ] Run side panel, Original/Translated/Split views with synced scrolling,
      and the status bar.
- [ ] Notion-style overview page: properties, runs list, preview card.
- [ ] Send the §6.4 requests to the backend, and agree on the contract before
      building the editor.
- [ ] Translated text editor against the agreed contract: a block-model mock
      adapter in `src/mocks/` until the endpoints exist, autosave, the floating
      toolbar, and the "Update PDF" re-render through the toast.

### Phase 5: settings

- [ ] Credentials CRUD with provider-specific validation and the TLS warning.
- [ ] Model routing form (`PUT /llm-settings`) and the "no settings yet"
      callouts.
- [ ] Account page: delete the account after confirming the password.

### Phase 6: activity (advanced)

- [ ] Tasks table with live progress and cancel.
- [ ] Pages per day and completed runs charts from `GET /runs`.
- [ ] Token usage mock with a `Preview` chip.

### Phase 7: mocks and extras

- [ ] Folders, local-only: tree, create, rename, delete, move a document, counts.
- [ ] OCR, Images to PDF and PDF tools mock flows.
- [ ] Glossary forms.

### Phase 8: polish

- [ ] Accessibility pass: contrast (§3.1), focus order, a skip link, live
      regions, reduced motion.
- [ ] Animation tuning, empty-state illustrations, error copy review.
- [ ] Dark theme, if chosen in §9. Tokens are semantic, so this is a second
      token set.

---

## 9. Open questions

1. ~~**Dependencies**~~ **Decided:** the list in §7.2, as proposed.
2. ~~**Token storage**~~ **Decided:** the session persists in `localStorage`. It
   lasts 7 days, or 90 days with "Remember me" (§5.8, §6.4.2).
3. ~~**Notion-style editing**~~ **Decided:** real editing of the translated text
   through new backend endpoints (§5.3, §6.4.1).
   - Still open: may blocks carry inline formatting (bold, italic, alignment)?
     That depends on whether the renderer can apply it. Until then, plain text.
4. **Storage gauge:** the API exposes no quota. Show used space only, ask the
   backend for a quota field, or use a configured constant?
5. **Product name and logo:** "Translafolio" (as in the API's repo URL)? The
   name is needed for the shell, auth and `<title>`. *Until decided:*
   "Translafolio" in `APP_NAME`
   ([src/shared/constants/app.ts](src/shared/constants/app.ts)), and a simple
   periwinkle document mark (`public/favicon.svg`, `Logo`).
6. **UI language:** English only for now? All copy goes in constants either
   way, so i18n can be added later. *Until decided:* English.
7. **Dark mode:** light only for v1, with dark in Phase 8? *Recommendation:*
   yes. *Until decided:* light only.
