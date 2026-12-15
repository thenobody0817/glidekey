# AGENTS.md

## Project Goal
This repository contains **GlideKey**, an interactive React + TypeScript prototype of a replacement On-Screen Keyboard (OSK) for **Fedora GNOME Shell 51.2**.

When asked to build or port this project locally, your primary objective is to **build a native GNOME Shell 51.2 extension** (in an isolated extension directory such as `extension/` or a user-specified path) using the prototype's pure logic modules and exact UI/UX specifications—while keeping the root React web app runnable as a visual reference.

Read `GNOME_PORTING.md` for full widget, gesture, and `GSettings` specifications before scaffolding the extension.

## Web Prototype Commands
- Install dependencies: `npm install`
- Run interactive reference preview: `npm run dev`
- Type-check: `npm run lint` (`tsc --noEmit`)
- Production web build: `npm run build` (`vite build`)

## Hard Rules for GNOME Shell 51.2 Porting
1. **ESM Only (GNOME 45–51.2)**:
   - Use modern ECMAScript Modules exclusively (`import * as Main from 'resource:///org/gnome/shell/ui/main.js'`, `import St from 'gi://St'`, `import Clutter from 'gi://Clutter'`, `import Gio from 'gi://Gio'`, `import GLib from 'gi://GLib'`, `import Gdk from 'gi://Gdk'`).
   - NEVER use legacy `imports.ui.*` or `imports.gi.*` syntax.
   - Subclass `Extension` from `resource:///org/gnome/shell/extensions/extension.js` in `extension.js`.
   - Set `"shell-version": ["51"]` in the extension's `metadata.json`.
   - Restore all `Main.keyboard` hooks, disconnect every signal, destroy all created actors, and clear `GLib.Source` timeouts inside `disable()`.
2. **Do Not Bundle React/Vite into GNOME Shell**:
   - GNOME Shell runs on **GJS**, not a browser DOM or Node.js.
   - Rebuild visual components (`KeyboardMockup`, `KeyCap`, `TextPreviewBar`, `KeyboardSettingsView`, `SwipeTrailOverlay`) natively using `St.Widget`, `St.BoxLayout`, `St.Button`, `St.Slider` (or custom slider actors), Cairo on `St.DrawingArea` / `Clutter.Canvas`, and `Shell.BlurEffect` (`gi://Shell`, `Shell.BlurMode.BACKGROUND`) for the **Transparent** Light/Dark frosted-glass theme.
3. **Reuse Pure TypeScript Modules Directly**:
   - Port `src/data/keyboardLayouts.ts`, `src/data/dictionary.ts`, and `src/utils/swipeDecoder.ts` verbatim (strip/compile TypeScript types to clean ESM `.js` for GJS—zero DOM APIs exist in these files).
   - Keep `decodeSwipePath(rawPoints, keyCenters)` operating on live allocated `{ x, y }` centers of rendered key actors so swipe accuracy holds across Compact, Full, Split, Resize, Key Spacing, and `1:1` Symmetrical modes.
4. **Input & Wayland Dispatch**:
   - Use `Clutter.VirtualInputDevice` (`KEYBOARD_DEVICE`) for `xkbSym` key events (`notify_keyval`) and `Main.inputMethod.commit_text()` for swipe-decoded words and emoji insertion.
   - Wire `TextPreviewBar` to `Main.inputMethod` surrounding-text signals (`SurroundingText` / `set_surrounding` / cursor seek) where supported by the active toolkit/IM.
   - Leave `voice-input-trigger` as a clean D-Bus / `Gio.Subprocess` hook without adding fake cloud APIs.

## Local Fedora Testing & Verification
- Compile GSettings schemas before running: `glib-compile-schemas schemas/`
- Validate JS syntax on GJS modules (where applicable) and package with `gnome-extensions pack`.
- Install/link for local testing at `~/.local/share/gnome-shell/extensions/<uuid>/` and test in a nested Wayland session before enabling globally.
- Inspect runtime Shell errors with: `journalctl -f -o cat /usr/bin/gnome-shell`
- Always run `npm run lint` and `npm run build` if any root TypeScript reference files are modified.
