# Fedora GNOME Shell 51.2 OSK Replacement — Porting Guide

This mockup is structured to translate directly into a **GNOME Shell 51.2 Extension** (ESM GJS) that replaces or overrides GNOME Shell's built-in On-Screen Keyboard (`resource:///org/gnome/shell/ui/keyboard.js` / `Main.keyboard`).

---

## 1. Pure TypeScript Modules (Zero DOM Dependencies)

Convert or compile these modules directly to GJS-compatible ESM `.js` files with zero DOM rewrites:

- **`src/data/keyboardLayouts.ts`**
  - `COMPACT_ROWS`, `FULL_ROWS`, and `SPLIT_ROWS`: Row matrices, relative flex weights (`width`), XKB keysym names (`xkbSym`), and semantic `gnomeAction` hooks.
  - `DEFAULT_DIMENSIONS` (`compact`: `420×224`, `full`: `900×272`, `split`: `820×224`) and `DIMENSION_BOUNDS`.
  - `KEY_RADIUS_BOUNDS` (`0–24 px`, default `8`), `KEY_SPACING_BOUNDS` (`2–16 px`, default `7×7`), and `BLUR_INTENSITY_BOUNDS` (`0–36 px`, default `18`).
  - `ADWAITA_TOKENS`: Exact hex/RGBA palettes for `light` (`Adwaita Light`), `dark` (`GNOME Dark`), `transparentLight`, and `transparentDark`.
  - `EMOJI_CATEGORIES`: Categorized emoji groups for the inline picker.
- **`src/utils/swipeDecoder.ts` & `src/data/dictionary.ts`**
  - `decodeSwipePath(rawPoints, keyCenters, limit)` and `getTapSuggestions(prefix, limit)`.
  - Depends only on `{ x, y }` key centers in the keyboard deck's local coordinate space, so it works identically across Compact, Full, Split, resized dimensions, custom spacing, and `1:1` symmetrical key modes.

---

## 2. GNOME Shell 51.2 ESM Extension Architecture

Target **GNOME Shell 51.2** using modern ESM conventions (no legacy `imports.ui.*` or `imports.gi.*`):

- **`metadata.json`**:
  ```json
  {
    "uuid": "glidekey@example.org",
    "name": "GlideKey OSK",
    "description": "Swipe-enabled Adwaita On-Screen Keyboard with Compact, Full, and Split layouts.",
    "shell-version": ["51"],
    "settings-schema": "org.gnome.shell.extensions.glidekey"
  }
  ```
- **`extension.js`**:
  - Export default class extending `Extension` from `resource:///org/gnome/shell/extensions/extension.js`.
  - In `enable()`: Initialize `Gio.Settings` via `this.getSettings()`, mount or hook the replacement OSK deck into `Main.keyboard` / `Main.layoutManager.keyboardBox`.
  - In `disable()`: Restore the original `Main.keyboard` behavior, disconnect all signals, remove timers/timeouts, and destroy all `St` / `Clutter` actors cleanly.

---

## 3. UI & Interaction Mapping (`React` → `St` / `Clutter` / `Cairo`)

| Prototype Feature | GNOME Shell 51.2 Equivalent | Notes |
| --- | --- | --- |
| **Keyboard Deck & Rows** | `St.Widget` + `St.BoxLayout` (`vertical` / `horizontal`) | Apply per-layout `keySpacing.x` (`spacing` on row boxes) and `keySpacing.y` (`spacing` on deck column). |
| **Transparent Frosted Glass** | `Shell.BlurEffect` (`gi://Shell`) | When `theme-finish === 'transparent'`, attach `new Shell.BlurEffect({ mode: Shell.BlurMode.BACKGROUND, sigma: blurIntensity, brightness: glassTone === 'dark' ? 0.65 : 1.0 })` to the OSK container and style the shell + keycaps using `ADWAITA_TOKENS.transparentLight` / `transparentDark`. |
| **KeyCap** (`KeyCap.tsx`) | `St.Button` / custom `St.Widget` | Use `border-radius` from `key-radius` (`24 px` maps to `9999px` pill/circle). When `symmetrical-keys` is `true`, compute `symmetricalUnitSize` from deck content box (`Math.floor(Math.min(maxUnitW, maxUnitH))`), setting `1:1` pixel size on standard `1×` keys and `width = round(weight * unit)` on wider keys. |
| **Swipe Trail** (`SwipeTrailOverlay.tsx`) | `St.DrawingArea` (`Clutter.Canvas`) | Track pointer/touch motion on the deck (`Clutter.EventType.TOUCH_BEGIN/UPDATE/END` & pointer events), draw tapered Adwaita Blue path (`#3584E4` / `#62A0EA`), highlight hovered key, and decode on release. |
| **XKB Key Dispatch** | `Clutter.VirtualInputDevice` | Dispatch `notify_keyval(timestamp, Gdk.keyval_from_name(keyDef.xkbSym), Clutter.KeyState.PRESSED \| RELEASED)` or `Main.inputMethod.commit_text()` for swipe words & emojis. |
| **Text Preview Bar** (`showTextPreviewBar`) | `St.ScrollView` + `St.Label` + caret actor | Bind to `Main.inputMethod` surrounding-text signals (`get_surrounding` / `SurroundingText`) so typed text mirrors above the Suggestion Bar with auto-scroll to caret and tap-to-seek offset updates. |
| **Suggestion Bar** (`showSuggestionBar`) | 3-column `St.BoxLayout` buttons | Displays tap prefix suggestions or top 3 swipe candidates; tapping swaps the most recent committed range. |
| **Live Adjustment Top Bars** | Conditional `St.BoxLayout` header strips | Mutually exclusive bars for **Resize** (4 edge drag handles + live `W × H px` readout + `Done`), **Key Roundness** (`0–24 px` slider + `1:1` toggle + `Done`), and **Key Spacing** (per-layout `Horizontal` & `Vertical` `2–16 px` sliders + `Done`). `Escape` or `Done` exits back to typing. |
| **In-Deck Settings** (`KeyboardSettingsView.tsx`) | In-deck `St.ScrollView` panel | Toggled via the Wrench key (`open-osk-settings`). Houses Layout, contextual Split Gap, Theme Finish, Text Preview Bar, Suggestion Bar, Swipe Typing, Key Audio, Key Roundness (with `Adjust` + reset-on-off), Key Spacing (with `Adjust` + reset-on-off), Resize, and Dimensions Reset. |
| **Emoji Grid & Hide Key** | `EMOJI_CATEGORIES` in `St.ScrollView` / `Main.keyboard.close()` | Inline emoji category tabs & grid without closing OSK; Hide key (`hide-osk`) closes the OSK cleanly. |
| **Key Audio & Voice** (`sound.ts` / `voice-input-trigger`) | GStreamer / `libcanberra` (`global.display.get_sound_player()`) & D-Bus | Replace Web Audio synth with subtle system/custom sound playback; bind Voice key to local STT D-Bus or `Gio.Subprocess`. |

---

## 4. `GSettings` Schema Keys (`schemas/org.gnome.shell.extensions.glidekey.gschema.xml`)

Persist all user settings cleanly in `GSettings`:

- `layout-mode`: `'compact' | 'full' | 'split'` (default `'compact'`)
- `split-gap`: `'narrow' | 'standard' | 'wide'` (default `'standard'`)
- `theme-finish`: `'ceramic' | 'obsidian' | 'transparent'` (default `'ceramic'`)
- `glass-tone`: `'light' | 'dark'` (default `'dark'`)
- `blur-intensity`: `i` (`0–36`, default `18`, maps to `Shell.BlurEffect.sigma`)
- `dimensions-compact` / `dimensions-full` / `dimensions-split`: `(ii)` tuples (`[420, 224]`, `[900, 272]`, `[820, 224]`)
- `key-spacing-compact` / `key-spacing-full` / `key-spacing-split`: `(ii)` tuples (`[7, 7]` default, clamped `2–16`)
- `key-radius`: `i` (`0–24`, default `8`)
- `symmetrical-keys`: `b` (default `false`)
- `show-text-preview-bar`: `b` (default `false`)
- `show-suggestion-bar`: `b` (default `true`)
- `swipe-enabled`: `b` (default `true`)
- `sound-enabled`: `b` (default `false`)

---

## 5. Local Fedora Build & Debug Workflow

```bash
# 1. Compile GSettings schema
glib-compile-schemas extension/schemas/

# 2. Link extension into GNOME Shell's user directory
ln -s "$(pwd)/extension" ~/.local/share/gnome-shell/extensions/glidekey@example.org

# 3. Test in a nested Wayland session (Fedora)
dbus-run-session -- gnome-shell --devkit   # or --nested on older mutter builds

# 4. Watch live Shell logs while testing
journalctl -f -o cat /usr/bin/gnome-shell
```
