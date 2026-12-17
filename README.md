# Slate — release tracker

A small, local-first tracker for a studio's releases. Every release — a single, an EP, a short film, a music video — sits in one list with its type, status, release date and how much of its deliverable checklist is done. Open a release to move it through the pipeline, tick off deliverables, add links, credits and notes.

Built for the TheMoonDevs "Studio Tool" challenge (option 3: release tracker).

## Run it

No build step, no dependencies.

```bash
# from this folder
python3 -m http.server 8080
# open http://localhost:8080
```

Or just open `index.html` in a browser. It works from `file://` too.

## What's in it

- **One list, filtered fast.** Type (music / film), status, free-text search across titles, credits and notes, and three sort orders.
- **Detail panel per release.** Five-step status pipeline, editable release date, deliverable checklist with progress, credits, listen/watch links, notes, delete with undo.
- **Schedule view.** Upcoming and released grouped by month, so you can see what's landing next.
- **Command palette (⌘K / Ctrl+K).** Jump to any release or run an action without touching the mouse.
- **Add a release** in a modal; everything persists in `localStorage`, with CSV/JSON export and a reset to the sample data.
- **Keyboard:** `/` search, `n` new release, `↑`/`↓` move through the list, `Enter` open, `Esc` close.

## UI/UX decisions

- **Status reads as progress, not a colour.** Five small segments fill as a release moves from Idea to Released, so the row answers "how far along is this" at a glance without a legend.
- **The list is the product.** Rows are dense but scannable (index, artwork, title, type, status, date), and the detail panel is a slide-over so you never lose your place in the list.
- **Motion with a job.** Rows fade in with a short stagger, the hover accent marks the row you're on, and every state change confirms itself with a toast you can undo. All of it respects `prefers-reduced-motion`.
- **Mobile first-class.** The list becomes stacked cards, filters scroll horizontally, and the detail panel becomes a bottom sheet with safe-area padding.
- **Empty, loading and error states are designed.** Empty filters get a way out, the palette says when nothing matches, and destructive actions are undoable.
- **One palette, one accent.** Near-black `#08090B`, off-white `#F5F3EF`, yellow `#FFC900` only on primary actions, progress and focus.

## Notes

- The release data is sample data for a fictional studio slate. Credits use neutral demo names; nothing here is a real client or release.
- No backend, no tracking, no network calls except the Google Fonts stylesheet.
- Cover artwork is generated per release as SVG from a seeded pattern, so the list has real imagery without shipping image files.
