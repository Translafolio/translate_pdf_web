# PLAN — translate_pdf_web

The build plan and design system for the web app. Work through the phases in
order and tick the checkboxes as each item lands. When a decision changes,
update this file in the same change.

**Status on 2026-12-25:** every feature is built and runs against the real API
(phases 0 to 8 and 10, and feedback rounds 1 to 4). The app has tests at 100%
coverage and a CI/CD release flow. The only unchecked items are the dark theme
(not chosen, §9.7) and the first release (Phase 9: the pull request from
`develop` into `main` is open).

- Design references: `references/UI_REFERENCE.MD` and its images are **not in
  this repository** (the folder is not tracked), so the links were removed. The
  tokens in §3 were sampled from them and are the source of truth now. "Image N"
  below means the N-th reference screenshot, and "image 0" the dark
  quick-actions grid.
- Backend contract: `../translate_pdf_api/openapi/openapi.yaml`
  (base path `/v1`, session cookie or bearer token, errors as RFC 9457 `Problem`).
- Implementation rules: [AGENTS.md](AGENTS.md) (checks, tests, coverage, git flow)
  and [.agents/skills/frontend-development/SKILL.md](.agents/skills/frontend-development/SKILL.md).
- Release flow, rulesets and Actions policy: [docs/github-setup.md](docs/github-setup.md).
  Running it: [README.md](README.md).

---

## 1. Scope

| Feature | Backend | Plan |
| --- | --- | --- |
| Register, sign in, sign out, delete account | Real | Build against the API |
| "Remember me" (90-day session) | Built, not deployed (§6.4.2) | Build against the API |
| Upload PDF, list and delete files, download | Real | Build against the API |
| Translate a document (all pages or chosen pages) | Real | Build against the API, with live progress |
| Live run progress (SSE) and run history | Real | Build against the API |
| LLM credentials and per-step model settings | Real | Build against the API |
| Glossary: series and terms | Removed on 2026-12-22: it was shared, so any user could change everyone's | Removed |
| OCR only (text extraction) | Real | Build against the API, with live progress |
| Images to PDF | Real | Build against the API |
| PDF tools (merge, split, compress…) | Real | Build against the API |
| Folders | Real | Build against the API |
| Notion-style editing of the translated text | Built, not deployed (§6.4.1) | Build against the contract. A mock adapter covers servers without the endpoints |
| Token usage | Real | Build against the API |

**No mocks:** every surface uses the API since round 4. A failing request says so
and never falls back to sample data.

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
- **App shell:** white rail plus `--surface-canvas` main area, full-bleed at every
  width. The glass frame and the backdrop around it were removed after round 3;
  the backdrop only shows outside the shell, such as on the auth pages.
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
| `/documents/:fileId/runs/:runId` | One run: steps, options, models, times and history | — |
| `/translate` | Translate form, for a new PDF or for `?file=` | — |
| `/storage` | Quota, totals and the size of each document | — |
| `/activity` | Runs and tasks, charts, usage (advanced view) | 10 |
| `/tools/ocr` | Extract text: form (`?file=`) and recent extractions | 0 |
| `/tools/ocr/:extractionId` | One text extraction: progress, then its text | — |
| `/tools/images-to-pdf` | Images to PDF | 9 |
| `/tools/pdf` | PDF tools hub | 0 |
| `/models` | LLM credentials and per-step models (`/settings/models` redirects here) | — |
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
  Storage, Activity, Models, Tools, then a **✦ Translate** link with the soft
  AI gradient icon that opens the translate page. At the bottom: Settings and the
  avatar. The active item is a `--brand-500` rounded-square pill with a white
  icon.
- **Context panel:** on Home and Documents it holds the account's folders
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
  They open Translate, Images to PDF, OCR and PDF Tools.
- **Recent documents:** a horizontal row of cards. Each card shows a
  first-page thumbnail (rendered client-side with pdf.js, lazily, and cached),
  a status chip in the corner (like the "Product" tags), the name, and a relative
  time.
- **All documents table:** columns are Name, Pages, Size, Uploaded, Last run,
  Translated pages ("3 of 40") and a row menu (Open, Translate, Download original, Download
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

### 5.2 Translate page and the upload toaster (the core flow)

The user must be able to submit a file and move on. Upload and translation
progress live in **bottom-right toasts** that persist across routes.

1. **Entry points:** the ✦ rail button, "New translation", the Translate quick
   action, dropping a PDF anywhere on the dashboard or documents page, and the
   row menu of an existing file (which skips the upload).
2. **Page** (`/translate`, one card):
   - Dropzone or chosen-file summary.
   - **Language pair:** `[Source ▾] ⇄ [Target ▾]`, from `GET /languages`,
     cached for a long time. The last pair used is remembered.
   - **Document type:** a segmented control, Manga or Document.
   - **Pages:** All, or a range input such as `1-5, 8`.
   - **Advanced** (a disclosure): OCR engine, OCR quality (a 5-step slider),
     "Don't reuse cached results" (`no_cache`), and a per-run model override.
   - If no LLM settings are saved, show an inline callout that links to
     `/models` before submitting (`llm_settings_required`).
3. **Submit:** the page gives way to the document, or to the documents list for
   an upload, and a toast appears:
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
- **Translated text editor** (the endpoints in §6.4.1). The document reads
  like a Notion page:
  - Text appears page by page under a small "Page 3" divider. Each text block
    from the latest completed run is an editable paragraph that grows with its
    content.
  - Hovering a block shows its source text in a muted line above it, so the
    user can compare.
  - Each page's blocks load when its divider scrolls into view
    (`listPageBlocks` reads one page at a time).
  - Edited blocks get a small `--peach-300` dot. A block being edited gets the
    `--highlight` wash from image 3.
  - Selecting a block shows the floating pill toolbar from image 4: "Revert to
    machine translation", "Copy source" and a "…" menu. The AI-gradient
    "Retranslate this block" button stays hidden: the API doesn't offer it
    (§6.4.1).
  - Edits are plain text with line breaks. The renderer can't apply bold,
    italic or alignment (§9).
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
  (`pages: [n]`), and a "More options…" link that opens the translate page.
- **Thumbnails:** white rounded thumbnails; the selected one gets a 2px
  `--brand-500` ring and a page-number pill. Virtualize the list. When the run
  shown translated only some pages, those get a green ring and a check, and the
  others are dimmed.
- **Runs of some pages:** the canvas shows only the translated pages, under a
  "Translated pages 3 of 40" bar whose switch brings the others back (`?all`).
  Choosing a hidden page turns it on. The Original view always shows every page.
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
- **Token usage:** the last 30 days by step and model, from
  `GET /users/me/token-usage`. A run's page shows its own.
- Charts are hand-made SVG. Their scope is too small to justify a chart library.

### 5.6 Models and settings

- **Models** (`/models`, its own step in the rail):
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
- **Account:** username, email, created date, and sign out. Security changes the
  password and signs out everywhere. The danger zone
  deletes the account after the password is confirmed.

### 5.7 Tools

- **OCR** reads the text of a PDF, a picture or a stored document.
  - The form takes the language, document type, engine, quality and pages. A
    dropped file is stored in the documents first; a picture becomes a PDF.
  - An extraction runs on the server and has its own URL, with live progress,
    cancel and failure like a run. Its text is shown by page, and can be copied
    or downloaded as `.txt`. It is kept until the document is deleted.
- **Images to PDF** (image 9, restyled bubbly):
  - Left: an image list with thumbnails.
  - Center: a canvas with reorder and rotate.
  - Right: page size, orientation and margin. Margins are 5 % or 10 % of the
    page's width, as on the server.
  - Two stacked CTAs: brand "Create PDF" and gradient "Create & translate".
- **PDF tools hub:** a card grid (Merge, Split, Compress, Rotate, Reorder,
  Extract pages). Each card opens a dialog that takes dropped files or stored
  documents.
- Images to PDF and the PDF tools store nothing on the server. The result can be
  downloaded, saved to the documents or translated. Discarding an unused result
  asks first, and so does leaving the page with one.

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
  - The token is in an HttpOnly cookie, which no script can read. Every request
    sends `Session-Transport: cookie`, without which the API ignores the cookie,
    so another site can't use it. Other API clients keep using bearer tokens.
  - A storage helper keeps only `{ expiresAt }` in `localStorage`, so that the
    page knows at once whether it is signed in.
  - On load, an expired session is discarded and the user is sent to sign-in.
    A timer also signs the user out at `expires_at` while the app is open.
  - The server's `expires_at` is the source of truth. The client never extends
    it.
  - A script on the page could still act as the user while it is open, so the
    build has a strict Content-Security-Policy (`vite.config.ts`: no inline and
    no third-party scripts). Never render untrusted HTML.
  - Sign out calls `DELETE /sessions/current` and then clears storage. Other
    open tabs follow through the `storage` event. If the server can't be
    reached the cookie stays, and the login page says so.
- **Password and other devices:** Settings › Account changes the password, which
  ends every other session, and signs out everywhere (`DELETE /sessions`).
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
| `queued` or `running` with `rendering: true` | Translated · Updating PDF 40% | Success, with a mini progress bar from the `rendering` step |
| `failed` | Failed | Danger |
| `canceled` | Canceled | Neutral |

`Run.rendering` is `true` while edited pages are rendered again (§6.4.1). The
run's result is still there, so the chip stays "Translated" and Download stays
enabled. Check `rendering` before `status`.

### 6.2 Messages

`RunError` and `ProblemCode` values map to human-readable messages in a
constants file. Each message has a recovery action: "Check your model settings"
for `credential_unavailable`, "Delete some files" for `storage_full`, and so on.
`Problem.errors[].field` maps onto form fields.

### 6.3 Gaps between the design and the API

| Designed | API reality | Decision |
| --- | --- | --- |
| Folders | Flat folders | Built against the API |
| Owners, collaborators, comments | Single-user | Dropped; the feed uses own runs |
| Storage quota % | No quota endpoint | §9 |
| Token usage | By step and model | Built against the API |
| Text editing | Block endpoints, plain text only | Build against §6.4.1 |
| Remember me | `remember_me` on sign-in | Built against §6.4.2 |
| Pause/resume | Cancel only | Cancel only |
| Server-side search | None | Client-side filter over loaded pages |
| Rename a file | None | Read-only name |

### 6.4 Backend requests (for `translate_pdf_api`)

All five are answered, built in the API and used by the frontend. They are in
the released API (0.3.1 is the latest stable, 2026-12-23), together with the SDK
it needs (1.4.1). The contract is the source of truth:
`../translate_pdf_api/openapi/openapi.yaml` (the "Editing" tag and
`POST /sessions`). Regenerate the types with `gen:api` before building against
it.

#### 6.4.1 Editing the translated text

**Status:** built and released in the API and the SDK, and used by the editor
since Phase 4. Types are generated
(`TextBlock`, `BoundingBox`, `BlockEdit`, `RenderRequest` in
[src/shared/models/api.ts](src/shared/models/api.ts)).

**Endpoints.** All need the bearer token, and answer 404 for another user's
run.

| Operation | Request | Answer |
| --- | --- | --- |
| `listPageBlocks` | `GET /runs/{run_id}/pages/{page}/blocks` | 200 `TextBlock[]` in reading order. A page without text gives `[]` |
| `saveBlockEdit` | `PUT /runs/{run_id}/pages/{page}/blocks/{block_id}/edit` with `{ translated_text }` | 200 `TextBlock` |
| `deleteBlockEdit` | `DELETE /runs/{run_id}/pages/{page}/blocks/{block_id}/edit` | 200 `TextBlock` with the machine translation |
| `renderRun` | `POST /runs/{run_id}/render` with `{ pages?: number[] \| null }` | 202 `Run`, with `rendering: true` |

- `page` is the page number in the uploaded PDF, from 1 to 1500. Edits are
  nested under their page, so the API reads only that page.
- `TextBlock`: `id`, `page`, `order` (from 1), `source_text`,
  `translated_text`, `edited`, and `bbox` (`x`, `y`, `width`, `height` in PDF
  points from the page's top-left corner).
- `BlockEdit.translated_text`: 1–10,000 characters with at least one that isn't
  whitespace. Line breaks are allowed; other control characters are not.
- Saving the same text again changes nothing. Saving the machine translation
  removes the edit (`edited: false`). Revert does nothing for a block without an
  edit, so a retry is harmless.
- `RenderRequest.pages`: omit it or send `null` for every page, or send 1–1500
  unique page numbers.

**Errors to map** (§6.2):

| Code | Status | When | UI |
| --- | --- | --- | --- |
| `result_not_ready` | 409 | The run hasn't completed | Hide the editor until it completes |
| `result_unavailable` | 404 | What the run read is gone | "Run the file again" |
| `not_found` | 404 | A page the run didn't translate, a block not on that page, or an impossible page number | Reload the page's blocks |
| `run_active` | 409 | Render while the run is queued or running | Disable "Update PDF" while `rendering` |
| `page_out_of_range` | 422 | Render pages the run didn't translate (named in `errors[].field = "pages"`) | Only offer translated pages |
| `too_many_active_runs` | 409 | Render with too many unfinished runs | Same message as for a new run |
| `storage_full` | 409 | Render when storage is full | "Delete some files" |

**Rendering again.**

- Only the `rendering` step runs, with the run's own models. Pages that weren't
  chosen keep their current look.
- The run's events continue on the same run: `run_queued`, then
  `step_started`, `page_completed` and `step_completed` for `rendering`, then
  `run_completed`. There is no `run_started`, so OCR and translation keep their
  step state, and the rendering step counts only the pages rendered again.
- **Failure:** `step_failed` for `rendering` with its `error`, then
  `run_completed`. The run stays completed with its previous result. Show the
  error in the toast, not on the status chip.
- **Cancel** (`POST /runs/{run_id}/cancel`) also ends with `run_completed`. The
  rendering step then shows `stopped`, and the previous result stays.
- While it renders, `GET /runs/{run_id}/result` returns the previous PDF.
  Afterwards it returns the edited PDF.
- **Streaming:** a re-render adds events after the run's `run_completed`. Open
  the stream again with `Last-Event-ID` set to the last sequence you saw, and it
  sends only the new events. A stream that is open when the new events arrive
  delivers them too, because the server only ends a stream when nothing follows
  an ending event.

**Decisions** (the answers to the earlier questions):

- **Edits belong to the run**, not to the account's translation cache. Other
  runs of the same PDF don't see them, and later runs start from the machine
  translation. Deleting the run, its file or the account deletes them.
- **A `no_cache` rerun** with the same settings replaces the machine translation
  that all of the user's runs of that PDF show, as it already does for their
  result. Block IDs depend on the page, the position and the source text, so
  blocks read the same way keep their edits. Blocks read differently get new
  IDs: their old edits no longer apply, and they show the new machine
  translation.
- **No inline formatting.** An edit is plain text. Bold, italic, alignment, font
  and size come from the block's original lettering (§9).
- **Storage:** the edited PDF counts toward the user's storage, like files, and
  is deleted after 90 days without use (rendering or downloading counts as use).
  The edits stay, so rendering again recreates it.
- **Retranslate one block is not built.** It would need a new SDK operation and
  an LLM call from the API's sandboxed worker. Hide the AI button in the
  floating toolbar.

#### 6.4.2 Remember me

- Add `remember_me: boolean` (default `false`) to the `Login` schema.
- When it is `true`, the session lifetime is 90 days instead of the current
  `SESSION_LIFETIME` of 7 days.
- `Session.expires_at` already reports the result, so the frontend needs
  nothing else.
- **Status:** built and released in the API; verified: 90 days with
  `remember_me`, 7 without. The frontend uses it (Phase 2).

#### 6.4.3 Search, status and latest run on the file list

**Why:** the API has no search, and nothing ties a file to its latest run. To
show a status chip per file and to filter, the frontend reads the whole
library (at most 5,000 files, 25 requests of 200) and an index of recent runs
(at most 1,000, 5 requests of 200), and joins them in the browser. Past those
caps, older files show no status and searches miss them.

- `GET /files` gains query parameters:
  - `q`: case-insensitive substring of `name`.
  - `status`: `original` (no run), `running` (latest run `queued` or
    `running`), `translated` (latest run `completed`, including while it
    re-renders), `failed` (latest run `failed`). Canceled runs count as
    `original` unless an earlier run completed; the backend may pick a simpler
    rule as long as it is documented, and the chip (§6.1) will follow it.
  - Both combine with `limit` and `cursor`, newest first, as today.
- Each `PdfFile` gains `latest_run: Run | null`, the file's newest run, with
  the same shape as `GET /runs/{id}`.
- **Status:** built as described: `status` takes the run statuses plus
  `none`, repeated for several. The documents page sends `q` and `status`, and
  chips read `latest_run`; the library read, the run index and both caps are
  gone.
- **Added in round 3:** `translated_pages`, how many pages of the file at least
  one completed run translated.

#### 6.4.4 Storage usage and quota

**Why:** the storage gauge (§5.1, §9 Q4) should show used space against a
limit. The API has a per-file limit (`file_too_large`) but no per-user quota,
and the frontend adds up file sizes itself, which misses result PDFs and
edited PDFs (§6.4.1 counts them toward storage).

- `GET /users/me/usage` returns:
  - `used_bytes`: everything that counts toward the quota (uploads, results,
    edited PDFs).
  - `quota_bytes`: the user's limit, or `null` for none.
  - `file_count` and `page_count`.
  - Optionally `by_status`: bytes of uploads whose latest run is `translated`,
    `running` or `original`, so the gauge's split stays server-side.
- Uploads, runs and renders that would exceed the quota fail with a Problem
  of type `storage_quota_exceeded` (status 413 or 422, with `used_bytes` and
  `quota_bytes` in the body), before any work starts.
- **Status:** built as `GET /users/me/usage`, returning `file_count`,
  `max_files`, `page_count`, `used_bytes`, `max_bytes`, `translated_bytes`,
  `in_progress_bytes` and `edited_bytes`. The API already enforced the quota
  as `storage_full` (413), so no new error was needed. The gauge shows used of
  quota and warns at 90% of either limit.

#### 6.4.5 Range requests on file content (nice to have)

- `GET /files/{id}/content` answers a `Range: bytes=0-99` request with the
  whole file (200); `GET /runs/{id}/result` likely does too (untested).
  Supporting `Range` and `Accept-Ranges: bytes` (206 Partial Content) would
  let pdf.js fetch only the first page for thumbnails, and stream large PDFs
  in the Phase 4 viewer.
- **Status:** built for `GET /files/{id}/content`: one range gets 206 with
  `Content-Range`; several ranges, or one outside the file, get the whole PDF.
  Not for `/runs/{id}/result`, which builds the PDF through the SDK on every
  request.

---

## 7. Technical foundation

### 7.1 Stack

- React 19, Vite 8, TypeScript 7, React Compiler, oxlint, react-doctor and bun
  (1.5, pinned in `.bun-version`).
- Tests: Vitest 5 with Testing Library and jsdom, at 100% coverage (§8, AGENTS.md).
- The app has no server of its own: the built page is static, and the API is
  reached on the same origin (§7.3).

### 7.2 Dependencies (approved, §9.1)

Each dependency below meets a concrete requirement of this plan. The skill's
reference patterns already assume TanStack Query, React Hook Form + Zod, and
Zustand. Radix also has a slider.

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

- **Dev proxy:** `server.proxy` forwards `/v1` to `http://127.0.0.1:8000` in
  [vite.config.ts](vite.config.ts), the API's docker-compose default. When the
  API is published elsewhere (for example `SERVER_PORT=3000`), set
  `VITE_API_PROXY_TARGET=http://127.0.0.1:3000` in a gitignored `.env.local`
  (read through `loadEnv`) or in the shell for one run. The
  API sets no CORS headers, so production needs the same-origin reverse proxy
  too.
- **Type generation:** the `gen:api` script runs `openapi-typescript`
  against `../translate_pdf_api/openapi/openapi.yaml` and writes
  `src/shared/models/api.gen.ts`. CI doesn't check that the file matches the
  contract, because the API is a separate repository (Phase 9).
- **Image:** the `Dockerfile` builds the page with bun and serves `dist` with
  `serve` on port 3000. It has no `/v1` proxy: a reverse proxy in front must send
  `/v1` to the API (with `flush_interval -1` for the event stream) and add
  `Content-Security-Policy: frame-ancestors 'none'`, which a meta tag can't do.
  The README has a Caddy sample.
- **Authenticated downloads:** downloads need the `Session-Transport` header, so fetch a blob,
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
└── pages/
    ├── auth/ dashboard/ documents/ document/ workspace/ run/
    ├── translate/ models/ storage/ activity/ settings/ tools/
    │   └── <page>/{components,hooks,models,utils}/<Page>.tsx
tests/                   # mirrors src/, one test file per source file
├── support/             # setup, renderPage, mockGet, spyApi, factories
└── github/              # tests of .github/scripts
```

---

## 8. Phases

Each phase ended with lint, build, React Doctor and a manual check at widths
375, 768, 1280 and 1440, of keyboard use, and of loading, empty, error and
success states. Tests came after the features (Phase 9), so phases 0 to 10
were built without them.

**Now,** every change runs the four checks of AGENTS.md, and CI runs them again
on every pull request:

- `bun run doctor`
- `bun run lint`
- `bun run coverage` (Vitest, fails below 100% of statements, branches,
  functions and lines over all of `src/`)
- `bun run build`

New code ships with its tests in the same commit, mirrored under `tests/`.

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

### Phase 2: auth and shell ✅

- [x] Login and register pages, and a session store persisted in
      `localStorage`, with an expiry check on load, a timer that signs out at
      `expires_at`, and sign-out shared across tabs
      ([src/app/SessionSync.tsx](src/app/SessionSync.tsx)). Signing in, up or
      out clears the query cache.
- [x] "Remember me" checkbox. `remember_me` is sent only when ticked, so
      sign-in keeps working against servers built before §6.4.2. Such a server
      rejects the ticked box, and the form says so.
- [x] AppShell ([src/shared/components/layout/](src/shared/components/layout/)):
      glass frame, rail, context panel per section, top bar with ⌘K / Ctrl K
      search, an inline panel at ≥1280px (its state is remembered), a drawer
      below that, and a bottom tab bar below 768px.
- [x] Route guards with a validated `?redirect=` (only same-site paths), the
      401 → sign-in redirect with an "ended session" notice, and the avatar
      menu with sign out.
- [x] Placeholder pages for every route that later phases fill.
- Deferred to Phase 3: the rail's ✦ Translate button, which needs the
  translate dialog, and real notifications behind the bell.

### Phase 3: documents and the core flow ✅

- [x] Documents list ([src/pages/documents/](src/pages/documents/)) with cursor
      pagination ("Load more"), status filters, `?q` search bound to the top
      bar, drag-and-drop onto the page, and a status chip per file (§6.1).
      The API filters by name and status (§6.4.3).
- [x] Translate dialog
      ([src/shared/components/translate/](src/shared/components/translate/)):
      upload with XHR progress, then create the run, then the toast. It
      remembers the language pair and options, validates page ranges, and
      blocks submit with a link to model settings when `GET /llm-settings` is
      404.
- [x] Jobs store ([src/shared/stores/useJobs.ts](src/shared/stores/useJobs.ts))
      and the run follower
      ([src/shared/utils/runs/followRun.ts](src/shared/utils/runs/followRun.ts)):
      SSE with `Last-Event-ID`, reconnect with backoff from 1 s to 30 s, a
      45 s idle watchdog (the API sends a keep-alive every 15 s, so a silent
      connection is dead), polling every 3 s on 429 `too_many_streams`, and
      resume of active runs on load. Toasts: at most 3 visible, collapse to a
      pill, auto-dismiss after 8 s once finished, and a live-region
      announcement.
- [x] Row actions: open, translate, download original and translation, delete
      with confirmation (`run_active` blocks deletion and the dialog says so).
- [x] Dashboard: greeting, `?period` (week or month), quick actions, recent
      documents with pdf.js thumbnails, a compact table, the activity feed and
      the storage gauge.
- [x] The rail's ✦ Translate button, a ✦ tab in the bottom bar, and real
      notifications behind the bell (finished runs since the bell was last
      opened, kept per user).
- Deviations:
  - The Tools tab left the bottom bar, as §4.3 lists it (Home, Documents, ✦,
    Activity, Settings).
  - The dashboard has no separate "Upload" button: "New translation" and
    drag-and-drop cover it.
  - The per-run model override in "Advanced options" moves to Phase 5, with
    the model settings.
  - `/documents/$fileId` is a placeholder until Phase 4.
- Notes:
  - pdf.js loads its CMaps, standard fonts and wasm from the bundle
    ([src/shared/utils/pdf/pdfBinaryData.ts](src/shared/utils/pdf/pdfBinaryData.ts)).
    Without the CMaps, Japanese, Chinese and Korean thumbnails render blank.
  - Thumbnails download the whole PDF, because the API has no Range support,
    so they render only when visible and skip files over 15 MB (§6.4.5).
  - After Phase 3, §6.4.3 and §6.4.4 replaced the run index and the library
    read, so no cap is left.
  - Checked in Chrome and Firefox 162: table and card layouts switch at the
    same widths, and thumbnails render. Safari is untested.
  - Verified against the local API with a mock LLM in front of it. No real
    model run was streamed through the UI.

### Phase 4: workspace and overview ✅

- [x] PDF viewer: lazy pages, zoom, page navigation, thumbnails, keyboard.
- [x] Translate popover: whole document or current page.
- [x] Run side panel, Original/Translated/Split views with synced scrolling,
      and the status bar.
- [x] Notion-style overview page: properties, runs list, preview card.
- [x] Send the §6.4 requests to the backend, and agree on the contract before
      building the editor.
- [x] Translated text editor against §6.4.1: autosave, the floating toolbar
      without Retranslate, and the "Update PDF" re-render through the toast.

Notes:

- **Deviation:** no block-model mock adapter in `src/mocks/`. The backend now
  has the §6.4.1 endpoints, so the editor talks to them directly.
- The workspace is `/documents/$fileId/view?view&page&zoom&run`. 100% zoom fits
  the canvas, up to 820 px per sheet. Split view puts each original page and
  its translation in one row, so they scroll together. Pages that a run of
  chosen pages skipped show "Not translated in this run".
- Sheets that haven't drawn yet take the shape of page 1, so opening at
  `?page=50` lands on page 50. The thumbnail rail is windowed; only about 13
  rows are mounted for a 207-page PDF. Canvases far from the screen free their
  bitmaps.
- Edited pages are remembered per run in `localStorage` until "Update PDF"
  renders them. While pages render again, the viewer keeps the previous result
  and opens the new one when the render finishes.
- Verified in Chrome against the API with a local fake LLM:
  - The overview loads, editing a block autosaves, and "Update PDF" re-renders
    the page with the edit.
  - In the workspace: views, zoom with Ctrl+, keys, thumbnails, typed page
    numbers, and translating the current page from the popover.
  - The run panel shows live steps and history.
  - The narrow layout works.

### Phase 5: settings ✅

- [x] Credentials CRUD with provider-specific validation and the TLS warning.
- [x] Model routing form (`PUT /llm-settings`) and the "no settings yet"
      callouts.
- [x] Account page: delete the account after confirming the password.

Notes:

- **Credentials:**
  - The API needs a key for every provider except Ollama, and Ollama needs a
    base URL. When editing, an empty key keeps the stored one.
  - "Verify TLS" only works with a base URL. Turning it off shows the
    interception warning, and the card then says "TLS not verified".
  - API errors land on their fields: `credential_name_taken` on the name,
    `api_key_required` on the key, `endpoint_not_allowed` on the base URL.
  - If a delete is refused with `credential_in_use`, the dialog explains why
    and disables the button.
- **Routing:**
  - Rows for Default, Translation, OCR, Layout and Font selection. The optional
    rows have a "Use the default model" toggle; when it is on, the step goes to
    the API as null.
  - Token limits are folded away. The max output must be less than the context
    window.
  - The page warns when no settings are saved yet, and the first credential is
    preselected.
- **Account:**
  - A wrong password answers 401 `invalid_login`, which the API client used to
    treat as an ended session. That one code no longer signs you out.
  - After a deletion, sign-in says "Your account and everything in it were
    deleted."
- **Per-run model:** the translate dialog's Advanced options can use another
  credential and model for one run (`RunOptions.llm.default`). The Phase 3 notes
  had moved this here.
- Verified in Chrome against the API: add, duplicate name, TLS warning, an
  in-use delete and a delete; routing validation and save, checked through
  `GET /llm-settings`; a wrong password; and deleting a throwaway account.

### Phase 6: activity (advanced) ✅

- [x] Tasks table with live progress and cancel.
- [x] Pages per day and completed runs charts from `GET /runs`.
- [x] Token usage mock with a `Preview` chip (real since round 4).

Notes:

- `GET /runs` has no status or date filter, so the page reads the last 30 days
  in pages of 200, up to 2,000 runs, and filters in the browser. A note appears
  when the period had more runs than that.
- The status filter (All, In progress, Failed) is `?status=` and matches the
  shell's panel links.
- **Tasks:**
  - Duration counts up while a run is active.
  - Pages show the step in progress, then the rendered total.
  - Tracking shows a progress ring and the round dark stop button.
- **Charts:**
  - Pages per day covers the last 14 days, by finish time, with today
    highlighted.
  - Completed runs covers 30 days.
  - The area chart's plot is now kept inside its column, and it labels about
    seven dates.
- Verified in Chrome: a 207-page run shows its ring and is canceled from the
  stop button (the API then reports it canceled). The filters, both charts, the
  preview card and the narrow card layout work.

### Phase 7: mocks and extras ✅

- [x] Folders, local-only: tree, create, rename, delete, move a document, counts.
- [x] OCR, Images to PDF and PDF tools mock flows.
- [x] Glossary forms. **Removed on 2026-12-22** (see below).

Notes:

- Folders and the tool flows were mocks here. Round 4 replaced them.
- **Glossary** used the real API (`POST /series`, `POST /glossary-terms`). The
  API's glossary was shared by every user, who could change everyone's entries
  and could not remove them, so the API and the web app dropped it in the
  security fixes of 2026-12-22. Phase 10's glossary work went with it.
- **Fix:** with the React Compiler, react-hook-form's `reset()` dropped the
  memoized input refs. The field then kept its text but submitted empty, and
  the next save failed. Resets now pass `keepFieldsRef: true`. This also
  affected the model routing form after a save.
- Verified in Chrome: every mock flow, including revoked object URLs, merge
  needing two files and a duplicate page in a reorder. Glossary validation,
  duplicate target languages, saving a series and a term against the API, the
  saved list and the suggestions, two routing saves in a row, and no
  horizontal overflow at 390 px. The test series was deleted from the
  database afterwards.

### Phase 8: polish ✅

- [x] Accessibility pass: contrast (§3.1), focus order, a skip link, live
      regions, reduced motion.
- [x] Animation tuning, empty-state illustrations, error copy review.
- [ ] Dark theme, if chosen in §9. **Not chosen:** §9.7 is still "light only",
      so it is not built (2026-12-25). Tokens are semantic, so dark is a second token set
      when wanted.
- [x] Bundle size: every route page is lazy now.

Notes:

- **Accessibility:** axe-core 4.14 (run by hand, not a dependency) finds no
  violations on any page, signed in or out, or with the translate, credential
  or PDF tool dialogs open.
  - An open actions menu is reported because Radix hides the rest of the page
    while the menu holds focus. That is the intended modal-menu pattern.
  - Contrast: axe checks plain text. White text on the AI gradient was set in
    Phase 1 (`--gradient-ai-strong`, every stop at least 4.6:1).
  - Keyboard: "Skip to content" is the first Tab stop, is visible when
    focused, and moves focus into `main`. Radix keeps focus in a dialog when
    its step changes.
  - Live regions: `InlineAlert` uses `role="alert"` for errors and
    `role="status"` for other tones, and job toasts have a status region.
  - Motion: a global reduced-motion rule shortens every animation and
    transition, and no motion is driven from JavaScript.
- **New states:**
  - A "Page not found" page replaces the router's bare text.
  - A "This page could not open" state, with Reload and Home, appears inside
    the shell when a page chunk fails to load (checked by blocking a chunk).
- **Layout:** no page scrolls sideways at 390 px. The dashboard's recent row
  is a snap scroller on purpose.
- **Bundle:** the entry chunk is 588 kB (192 kB gzipped), down from 845 kB
  (274 kB). It is now React, TanStack Router and Query, and the Radix
  primitives the shell uses. zod is a shared 130 kB chunk loaded with the
  first form. pdf.js (`pdf`, 444 kB) loads only with a PDF view. Vite's 500 kB
  warning remains for these two framework chunks.

### After v1: feedback round 1 ✅

- [x] **Failed runs say why.** The API adds `Run.error_cause`, the provider's
      answer (refused key, unknown model, rate limit…), mapped from LiteLLM's
      errors in the SDK adapter. The document's runs, the Activity table, the
      workspace and the toasts show it, with a link to model settings when the
      fix is there.
- [x] **Doubled provider prefix.** A model saved as `deepseek/…` was sent as
      `deepseek/deepseek/…`. The API now drops a leading provider prefix.
- [x] **Model autocomplete.** New `GET /llm-models?provider=` lists LiteLLM's
      known chat models (`known_models` in the SDK). Routing rows and the
      per-run model field suggest them, say whether each reads images, and
      warn when an OCR model can't. Free text still works.
- [x] **Searchable selects.** Lists over 8 options, and any `searchable`
      select, open with a search field.
- [x] **Translate form.**
  - The OCR engine is out of Advanced. It defaults to "Your model (LLM)", and
    each engine says what it suits.
  - Pages: all, a range (from and to), or specific pages (a comma list),
    checked against the document's page count.
  - The document is either a new drop (default) or one of yours, picked from
    a searchable list. Picking one creates the run without uploading.
- [x] **Storage page** (`/storage`, linked from the library nav, the home
      shortcuts and the dashboard's storage panel): the quota as a bar, the
      totals, and every document with its size and share. It can be sorted by
      size, date, name or pages, and searched by name, with both kept in the
      URL; rows can be deleted. Sizes are the original PDFs. The API has no
      per-document size for edited PDFs, so those show only in the totals.
- [x] **Previewer.** Pages draw through one queue (3 at a time), with the
      reading canvas ahead of the thumbnails.
- [x] **PDF loading, round 2.** Byte ranges made scans slow. Before page 1,
      pdf.js checks the last page, which walks the page tree one object at a
      time, and scans keep each page object next to its image. That cost one
      round trip per page: 202 requests and 50 MB to open a 200-page scan.
  - The viewer now streams the PDF in one request (8 s → 1.5 s to the first
    page, locally).
  - Lists and the document page use `GET /files/{file_id}/thumbnail`, a JPEG
    of page 1. The API draws it in a sandboxed process on the first request
    and keeps it in `file_contents.thumbnail` (7.5 s → 0.3 s, no PDF
    download).
  - Run events no longer refresh the file and run lists on every replayed
    event, only when the status changes.

### After v1: round 2, tests and live checks ✅

- [x] **Tests.** All API tests pass (660, 100% coverage) and the SDK is back at
      100% (1,432). Every failure was an outdated test, but the new tests and a
      live run found the bugs below.
- [x] **Failure cause live.** Events carry no `error_cause`, so the reason
      showed only after a reload. `followRun` now reads the finished run once.
- [x] **Update PDF.** Edited pages stay pending until a PDF with them exists, so
      a canceled or failed update can be tried again, also after a reload.
- [x] **Replayed history.** A run rendered again replayed its past into the UI:
      up to 13 requests per list, and the editor was rebuilt. An end now counts
      only once the server closes the stream.
- [x] **API and SDK.**
  - The rendering step no longer shows the previous render's state while a new
    one waits.
  - Failures while rendering keep the provider's cause, and HTTP 402 counts as
    `rate_limited`.
  - `openrouter/auto` and `groq/compound` keep their prefix.
  - A control character in `GET /files?q=` answers 422, not 500.
  - The OpenAI model list no longer has `container`, which is a price entry.
- **Known:** the viewer paints only when the whole PDF has arrived. A 47 MB
  scan takes 1 s locally, 20 s at 20 Mbit/s and 80 s at 5 Mbit/s. Phase 10
  shows page 1's picture and the progress meanwhile.
- **Known:** after an update of some pages, Activity counts only those pages,
  and the run's duration includes the time until the update.

### After v1: feedback round 3 ✅

- [x] **Retry with the same settings.** A failed or canceled run can be retried
      from the document, the workspace, Activity and its own page, with the
      options and models it had. When the models were the cause, "Retry with my
      current models" uses the saved ones instead.
- [x] **Run details** (`/documents/:fileId/runs/:runId`): steps with pages, cache
      and time, options, models, times, failure and history, linked from every
      list of runs.
- [x] **Models in the main navigation**, out of Settings.
- [x] **Translate form as a page** (`/translate`), in place of the dialog.
- [x] **Runs of some pages** show only those pages, with a switch for the rest,
      and stand out in the thumbnails (§5.4).
- [x] **Storage in the rail**, and "Translated pages" in place of the status in
      the documents table. The API adds `File.translated_pages`.

### Feedback round 4 ✅

Every feature with a `Preview` chip is real, across the SDK, API and web app.

- [x] **Folders** belong to the account. They are flat; "Unsorted" lists the
      documents in none. The folders a browser still had are imported once
      (`shared/hooks/useImportLocalFolders.ts`, which can be deleted later).
- [x] **Token usage** by step and model, in Activity and on a run's page. Counting
      starts with this version, and outlives deleted runs and documents.
- [x] **OCR** as text extractions (§5.7), also from a document's menu.
- [x] **Images to PDF** and **PDF tools** (§5.7).
- [x] `src/mocks/` and all `Preview` chips are gone.

### Phase 9: ship it (in progress)

The repositories are on GitHub under `Translafolio`. The SDK (1.4.1) and the API
(0.3.1) are released; the web app's first release is the open item.

**Security fixes (2026-12-22)**, built across the API and the web app:

- [x] The session token lives in an HttpOnly cookie with `Session-Transport:
      cookie` (§5.8), and the page keeps only `{ expiresAt }`.
- [x] Change the password, which ends every other session, and sign out
      everywhere (§5.6).
- [x] A strict Content-Security-Policy in the built page (§5.8), and a
      redirect with hidden characters can't leave the site.
- [x] The shared glossary is removed (§1).
- The new web app needs the new API: against an older one, sign-in doesn't hold.

**Repository, tests and CI (2026-12-23 to 2026-12-24):**

- [x] A GitHub repository, a README in place of Vite's, and the release flow
      of the API ported to bun: work branch → `develop` → `main`, a beta image
      on every merge into `develop`, a stable image and GitHub release on every
      merge into `main` (`.github/`, described in
      [docs/github-setup.md](docs/github-setup.md)).
- [x] Tests: 375 test files in `tests/`, mirroring `src/`, at 100% coverage.
- [x] CI: the four checks and a secret scan on every pull request, and the image
      built without being pushed.
- [x] The five rulesets and the Actions policy (selected actions, SHA pinning,
      read-only token) applied; the secret `VERSION_BUMP_TOKEN` is set.
- [x] The web image: `ghcr.io/translafolio/translate_pdf_web`, serving the page
      only (§7.3). **Deviation:** the plan had the image proxy `/v1` and join
      the API's Compose file. It stays a static server, and the README shows a
      Caddy proxy that also sends `frame-ancestors 'none'`.
- [x] SDK and API released; the API no longer vendors the SDK.

**Open:**

- [ ] **First release.** Pull request #3 (`develop` into `main`) is open and its
      checks were running on 2026-12-25. Merging it runs `release.yml`: the
      stable version commit, the image, the GitHub release, `release/vX.Y.Z`
      and the merge of `main` back into `develop`. `package.json` is still
      `0.0.0` on `main` and `develop`.
- [ X ] **GHCR package.** It is created private on the first publish: set its
      visibility, link it to the repository, and give the repository write
      access under the package's Actions access
      ([docs/github-setup.md](docs/github-setup.md)).
- [ ] **Existing databases** need the API's upgrade statements (round 4's
      folders, token usage and text extractions, `runs.error_cause`,
      `files.thumbnail`, and the security fixes). Those belong to the API's
      release notes.
- [ ] **Cleanup.** `shared/hooks/useImportLocalFolders.ts` imported the folders
      that browsers kept before round 4, and can be deleted once nobody has any
      left. Safari is still untested.

### Phase 10: more ✅ (glossary removed)

- [x] **Large scans.** Until the PDF is in, the viewer shows the server's picture
      of page 1, on the canvas and in the thumbnails, and "Opening the PDF…
      5.2 MB of 16.6 MB". The picture stays until pdf.js has drawn the page, and
      its shape sizes the other sheets, so nothing jumps.
- [x] **Glossary.** Searchable lists and series suggestions. **Removed on
      2026-12-22** because the glossary was shared between users (§1).
- [x] **Unused results.** Leaving a tool page by a link or Back asks first, and
      closing the tab asks through the browser. Signing out doesn't ask.

Verified in Chrome: a 17 MB scan at 3 MB/s and both ways of leaving a tool page.
The glossary checks no longer apply.

---

## 9. Open questions

1. ~~**Dependencies**~~ **Decided:** the list in §7.2, as proposed.
2. ~~**Token storage**~~ **Decided:** an HttpOnly cookie since
   2026-12-22, `localStorage` before. It lasts 7 days, or 90 days with "Remember me" (§5.8, §6.4.2).
3. ~~**Notion-style editing**~~ **Decided:** real editing of the translated text
   through new backend endpoints (§5.3, §6.4.1).
   - ~~Inline formatting~~ **Decided:** plain text only. Bold, italic and
     alignment come from the source lettering, and the renderer can't apply
     them per edit (§6.4.1).
4. ~~**Storage gauge**~~ **Decided:** ask the backend for a per-user quota and
   usage endpoint (§6.4.4). Until it exists, the gauge shows used space only,
   split into translated, in progress and not translated (Phase 3).
5. **Product name and logo:** "Translafolio" (as in the API's repo URL)? The
   name is needed for the shell, auth and `<title>`. *Until decided:*
   "Translafolio" in `APP_NAME`
   ([src/shared/constants/app.ts](src/shared/constants/app.ts)), and a simple
   periwinkle document mark (`public/favicon.svg`, `Logo`).
6. **UI language:** English only for now? All copy goes in constants either
   way, so i18n can be added later. *Until decided:* English.
7. **Dark mode:** light only for v1, with dark in Phase 8? *Recommendation:*
   yes. *Until decided:* light only.
