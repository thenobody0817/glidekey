# Fedora GNOME Shell OSK Replacement — Porting Guide

This mockup is structured to translate directly into a **GNOME Shell Extension** (`extension.js` in GJS) that replaces or overrides GNOME Shell's built-in On-Screen Keyboard (`ui/keyboard.js` / `Main.keyboard`).

## 1. Pure TypeScript Modules (Zero DOM Dependencies)
- `src/data/keyboardLayouts.ts`
  - `COMPACT_ROWS`, `FULL_ROWS`, and `SPLIT_ROWS` define row matrices, relative key flex weights (`width`), `xkbSym` keysym identifiers, and semantic `gnomeAction` hooks.
  - `DEFAULT_DIMENSIONS`, `DIMENSION_BOUNDS`, and `ADWAITA_TOKENS` provide exact sizing constraints and Adwaita Light / GNOME Dark hex palettes.
- `src/utils/swipeDecoder.ts` & `src/data/dictionary.ts`
  - Pure geometric shape-writing decoder (`decodeSwipePath(rawPoints, keyCenters)`).
  - Depends only on `{ x, y }` centers in the keyboard container's coordinate space—directly usable in GJS (`gjs`).

## 2. Mapping Keys & Actions to GNOME Shell (`ui/keyboard.js`)
- **Character & Modifier Keys (`xkbSym`)**:
  - Dispatch via `Clutter.VirtualInputDevice.notify_keyval(timestamp, Gdk.keyval_from_name(keyDef.xkbSym), Clutter.KeyState.PRESSED | RELEASED)` or `Main.inputMethod.commit_text()` for decoded swipe words / emojis.
- **Hide Key (`gnomeAction: 'hide-osk'`)**:
  - Calls `Main.keyboard.close()` (or `this._keyboard.close(true)`).
- **Emoji Key (`gnomeAction: 'toggle-emoji'`)**:
  - Toggles the inline emoji grid view (`EMOJI_CATEGORIES` in `keyboardLayouts.ts`) inside the same resizable keyboard container without closing the OSK.
- **Settings Wrench Key (`gnomeAction: 'open-osk-settings'`)**:
  - Swaps the key deck in-place for the OSK settings panel (layout mode, split gap, key spacing, finish, preview/suggestion bars, swipe, audio, resize, and size reset).
- **Text Preview Bar (`showTextPreviewBar`)**:
  - Optional top mirror strip bound to `Main.inputMethod` surrounding-text signals (`SurroundingText` / `get_surrounding`) so typed text and cursor position stay visible inside the OSK bezel.
- **Voice Input Key (`gnomeAction: 'voice-input-trigger'`)**:
  - Placeholder trigger reserved for external voice-to-text software. In the GNOME Shell extension, wire this button handler to:
    - D-Bus method call (e.g. `Gio.DBus.session.call(...)`) to toggle your local STT daemon, or
    - `GLib.spawn_async()` / socket trigger that streams dictated text back via `IBus` / `Main.inputMethod`.

## 3. Resizing & Layout Persistence (`Gio.Settings`)
- Store `layoutMode` (`compact` | `full` | `split`), `splitGap` (`narrow` | `standard` | `wide`), global `keyRadius` (`0–24 px`) and `symmetricalKeys` (`1:1`), per-layout `{ width, height }`, and per-layout key spacing (`keyGapX`, `keyGapY`) in a `GSettings` schema (`org.gnome.shell.extensions.<your-osk-id>.gschema.xml`).
- Because each key row flexes equally inside the deck height, resizing the OSK panel vertically scales all keycaps proportionally without breaking swipe hit-testing.
