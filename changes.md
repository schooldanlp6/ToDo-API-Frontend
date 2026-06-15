# Changes

A summary of the todo UI work, in the order it was built.

## 1. Floating "add todo" control

**New file: `components/add-todo-bar.tsx`**

A bar that floats over the bottom of a list. It has two modes:

- `mode="input"` — a rounded text field next to a round `+` button. Used in **Inbox** for quick capture.
- `mode="button"` — only the `+` button is rendered. Used in **ToDos**. The text field stays hidden until the button is tapped, which reveals it (so the field is not shown by default).

Submitting (the button, or the keyboard "done" key) calls `onAdd(title)` with the trimmed text and clears the field. Empty submits do nothing (in button mode an empty tap just opens the field).

## 2. Per-row behaviour (swipe / tap-to-edit / done)

**New file: `components/todo-row.tsx`** — exports `TodoRow` and the `Todo` type.

Each row uses `ReanimatedSwipeable` from `react-native-gesture-handler` (the current SDK 54 swipeable) and supports:

- **Swipe right → Edit** (`renderLeftActions`): opens inline editing.
- **Swipe left → Delete** (`renderRightActions`): calls `onDelete`.
- **Tap the row → edit inline**: the row becomes a `TextInput` with an **X** to cancel; "done"/submit saves via `onSave`. Saving is skipped if the title is empty or unchanged.
- **Checkbox** on the right toggles done via `onToggle`. Done items render with a strikethrough.
- Optional **`category`** label renders above the title (the "Date /Cat" hint from the sketch).

`SwipeableMethods.close()` is called via a ref so the row snaps shut after an action is pressed.

## 3. List screen wiring

**`components/todo-list-screen.tsx`**

- `status` now includes `'inbox'` (the unsorted todos).
- New optional `addMode` prop (`'input' | 'button'`) decides which floating control, if any, is rendered.
- The fetch logic was extracted into a reusable `load()` (still debounced 250ms, still abortable) so it can be re-run after mutations.
- Fetched items default `done` to `status === 'done'` when the API doesn't specify it.
- New handlers, all **optimistic** (update local state immediately, then fire the API call and ignore failures so the UI stays responsive without a live backend):
  - `handleAdd` — POST a new todo, then reload.
  - `handleToggle` — flip `done`, POST `…/{id}/toggle`.
  - `handleDelete` — remove the row, DELETE `…/{id}`.
  - `handleSave` — rename, PATCH `…/{id}`.
- `FlatList` now renders `<TodoRow>` instead of a plain text row.

## 4. Screen entry points

- **`app/(tabs)/index.tsx`** (Inbox): replaced the starter template with `TodoListScreen status="inbox" heading="Inbox" addMode="input"`.
- **`app/(tabs)/todo.tsx`** (ToDos): added `addMode="button"`.
- **`app/(tabs)/done.tsx`** (Done): unchanged — no `addMode`, so no add control (per the sketch).

## 5. Supporting changes

- **`app/_layout.tsx`**: wrapped the app in `GestureHandlerRootView`, required for the swipe gestures to work.
- **`components/ui/icon-symbol.tsx`**: added icon mappings — `plus`→`add`, `pencil`→`edit`, `trash`→`delete`, `xmark`→`close`, `square`→`check-box-outline-blank`, `checkmark.square.fill`→`check-box`.

## Note on the API

`API_URL` in `todo-list-screen.tsx` is still the `'TODO'` placeholder. All reads and mutations go through `fetch` against it (no hardcoded sample data), so pointing it at the real backend is the only thing needed to make the data live. The list uses `?status=…` (and `?q=…` for search); mutations use `…/{id}` paths.

## Not yet done (from the sketch)

- "Icons instead of text" for the bottom tab bar — the tabs already use icons but still show text labels.
- A dedicated "Settings" affordance shown in the later sketch panels.
