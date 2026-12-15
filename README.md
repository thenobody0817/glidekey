# GlideKey — GNOME Shell OSK Replacement Prototype

**GlideKey** is an interactive design and logic prototype for a modern **Fedora GNOME Shell 51.2** On-Screen Keyboard (OSK) replacement, featuring geometric swipe-to-type decoding, switchable desktop/mobile layouts, and live in-deck customization.

## Features Implemented in the Prototype

- **Three Switchable Layouts**:
  - **Compact** (`420 × 224 px` default, 10 columns + `?123` / `#+=` layers)
  - **Full** (`900 × 272 px` default, 14 columns with number row, `Tab`, `Caps`, `Super_L`, and cursor arrows)
  - **Split** (`820 × 224 px` default, dual 5-column ergonomic wings with `Narrow` / `Standard` / `Wide` bridge)
- **Geometric Swipe Typing & Tap Predictions**: Live SVG gesture ribbon, single-key hover glow, and `decodeSwipePath` ranking against live rendered key centers (including across the Split gap).
- **Live Top Strips**:
  - **Text Preview Bar**: Optional single-line auto-scrolling mirror above the Suggestion Bar with visible caret and tap-to-seek cursor positioning.
  - **Suggestion Bar**: 3-slot swipe replacement / prefix prediction bar with toggle visibility.
- **In-Deck Customization Modes**:
  - **Key Roundness (`0–24 px`)** + **1:1 Symmetrical Keys** toggle (squares at `0 px`, true circles at `24 px`, with proportional Space and modifier widths).
  - **Key Spacing (`2–16 px`)** with independent **Horizontal** and **Vertical** sliders saved per layout.
  - **Edge Resize** handles (`top`, `bottom`, `left`, `right`) with per-layout saved dimensions and reset.
  - **Theme Finish**: `Adwaita Light`, `GNOME Dark`, and `Transparent` (with `Light` / `Dark` glass polarity and `0–36 px` Blur Intensity slider mapping to GNOME 51.2 `Shell.BlurEffect`).
- **GNOME OSK Actions**: Inline Emoji category picker, Voice trigger placeholder, Settings wrench key, and Hide OSK trigger.

## Running the Web Reference Locally

```bash
npm install
npm run dev       # Starts Vite dev server on port 3000
npm run lint      # Runs tsc --noEmit
npm run build     # Builds static reference bundle to dist/
```

## Handing Off to OpenCode (GNOME Shell 51.2 Port)

This repository includes dedicated agent and porting specs for **OpenCode**:

1. **`AGENTS.md`**: Automatically loaded by OpenCode on startup with strict GNOME Shell 51.2 ESM rules, what to reuse vs. rewrite, and local Fedora verification commands.
2. **`GNOME_PORTING.md`**: Detailed module mapping from pure TypeScript (`src/data/keyboardLayouts.ts`, `src/utils/swipeDecoder.ts`, `src/data/dictionary.ts`) into GJS, `St`/`Clutter` widgets, `Main.keyboard`, and `GSettings`.

Example prompt for OpenCode after cloning locally:

> Read `AGENTS.md` and `GNOME_PORTING.md`, then scaffold and build the GNOME Shell 51.2 extension in `extension/` porting GlideKey's layouts, swipe decoder, Adwaita Light/Dark themes, and all live customization controls.
