export type LayoutMode = 'compact' | 'full' | 'split';
export type KeyboardLayer = 'letters' | 'numbers' | 'symbols' | 'emoji';
export type KeyboardFinish = 'ceramic' | 'obsidian' | 'transparent';
export type GlassTone = 'light' | 'dark';
export type SplitGapSize = 'narrow' | 'standard' | 'wide';
export interface KeySpacingConfig {
  x: number;
  y: number;
}

export const KEY_SPACING_BOUNDS = {
  min: 2,
  max: 16,
  defaultX: 7,
  defaultY: 7,
} as const;

export const KEY_RADIUS_BOUNDS = {
  min: 0,
  max: 24,
  default: 8,
} as const;

export const BLUR_INTENSITY_BOUNDS = {
  min: 0,
  max: 36,
  default: 18,
} as const;

export const DEFAULT_KEY_SPACING: Record<LayoutMode, KeySpacingConfig> = {
  compact: { x: KEY_SPACING_BOUNDS.defaultX, y: KEY_SPACING_BOUNDS.defaultY },
  full: { x: KEY_SPACING_BOUNDS.defaultX, y: KEY_SPACING_BOUNDS.defaultY },
  split: { x: KEY_SPACING_BOUNDS.defaultX, y: KEY_SPACING_BOUNDS.defaultY },
};

export interface KeyboardDimensions {
  width: number;
  height: number;
}

export interface DimensionBounds {
  minWidth: number;
  maxWidth: number;
  minHeight: number;
  maxHeight: number;
}

export const DEFAULT_DIMENSIONS: Record<LayoutMode, KeyboardDimensions> = {
  compact: { width: 420, height: 224 },
  full: { width: 900, height: 272 },
  split: { width: 820, height: 224 },
};

export const DIMENSION_BOUNDS: Record<LayoutMode, DimensionBounds> = {
  compact: { minWidth: 320, maxWidth: 620, minHeight: 168, maxHeight: 380 },
  full: { minWidth: 620, maxWidth: 1120, minHeight: 210, maxHeight: 440 },
  split: { minWidth: 540, maxWidth: 1080, minHeight: 168, maxHeight: 380 },
};

/**
 * GNOME Adwaita design tokens for replacing GNOME Shell's built-in OSK (ui/keyboard.js).
 */
export const ADWAITA_TOKENS = {
  light: {
    shellBg: '#ebebeb',
    shellBorder: '#d2d2d2',
    barBg: '#f6f5f4',
    keyBg: '#ffffff',
    keyHover: '#f6f5f4',
    keyBorder: '#cdc7c2',
    actionKeyBg: '#dad6d2',
    actionKeyHover: '#cfcac5',
    accentBg: '#3584e4',
    accentHover: '#1c71d8',
    textPrimary: '#241f31',
    textMuted: '#77767b',
  },
  dark: {
    shellBg: '#1e1e1e',
    shellBorder: '#333333',
    barBg: '#242424',
    keyBg: '#383838',
    keyHover: '#424242',
    keyBorder: '#242424',
    actionKeyBg: '#2b2b2b',
    actionKeyHover: '#343434',
    accentBg: '#3584e4',
    accentHover: '#62a0ea',
    textPrimary: '#ffffff',
    textMuted: '#9a9996',
  },
  transparentLight: {
    shellBg: 'rgba(248, 249, 252, 0.56)',
    shellBorder: 'rgba(255, 255, 255, 0.65)',
    barBg: 'rgba(255, 255, 255, 0.42)',
    keyBg: 'rgba(255, 255, 255, 0.62)',
    keyHover: 'rgba(255, 255, 255, 0.80)',
    keyBorder: 'rgba(255, 255, 255, 0.68)',
    actionKeyBg: 'rgba(224, 228, 238, 0.48)',
    actionKeyHover: 'rgba(224, 228, 238, 0.68)',
    accentBg: '#3584e4',
    accentHover: '#1c71d8',
    textPrimary: '#1e1b29',
    textMuted: '#4b4956',
  },
  transparentDark: {
    shellBg: 'rgba(22, 24, 32, 0.54)',
    shellBorder: 'rgba(255, 255, 255, 0.16)',
    barBg: 'rgba(14, 16, 22, 0.36)',
    keyBg: 'rgba(255, 255, 255, 0.16)',
    keyHover: 'rgba(255, 255, 255, 0.26)',
    keyBorder: 'rgba(255, 255, 255, 0.16)',
    actionKeyBg: 'rgba(12, 14, 20, 0.36)',
    actionKeyHover: 'rgba(12, 14, 20, 0.52)',
    accentBg: '#3584e4',
    accentHover: '#62a0ea',
    textPrimary: '#ffffff',
    textMuted: '#c0bfbc',
  },
} as const;

export type KeyActionType =
  | 'char'
  | 'shift'
  | 'caps'
  | 'backspace'
  | 'enter'
  | 'space'
  | 'tab'
  | 'super'
  | 'emoji'
  | 'voice'
  | 'settings'
  | 'hide'
  | 'layer-numbers'
  | 'layer-symbols'
  | 'layer-letters'
  | 'arrow-left'
  | 'arrow-right'
  | 'modifier-noop';

export interface KeyDef {
  id: string;
  label: string;
  shiftLabel?: string;
  subLabel?: string;
  value?: string;
  shiftValue?: string;
  type: KeyActionType;
  /** Relative flex weight (1 = standard key width) */
  width?: number;
  /** Whether this key participates as a swipeable letter node */
  swipeChar?: string;
  /** Linux / Wayland / XKB keysym name for GNOME Shell Clutter virtual device */
  xkbSym?: string;
  /** Semantic GNOME Shell OSK action hook */
  gnomeAction?: string;
}

export interface SplitRow {
  left: KeyDef[];
  right: KeyDef[];
}

export interface EmojiCategory {
  id: string;
  label: string;
  emojis: string[];
}

export const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    id: 'smileys',
    label: 'Smileys',
    emojis: [
      '😀', '😄', '😁', '😅', '😂', '🙂', '😉', '😊',
      '😍', '🤩', '🤔', '🤨', '😐', '🙄', '😬', '😮',
      '😴', '🥳', '😎', '🤓', '🧐', '😕', '😢', '😭',
    ],
  },
  {
    id: 'gestures',
    label: 'Hands',
    emojis: [
      '👍', '👎', '👏', '🙌', '🤝', '🙏', '👋', '✌️',
      '🤞', '🤟', '👌', '🤌', '👉', '👈', '👆', '👇',
      '💪', '✍️', '🫶', '🫡', '🎉', '🔥', '✨', '💯',
    ],
  },
  {
    id: 'objects',
    label: 'Tech',
    emojis: [
      '⌨️', '🖥️', '💻', '🖱️', '📱', '🎙️', '🔊', '🔇',
      '⚙️', '🔧', '🛠️', '📦', '📁', '📝', '📌', '🔒',
      '🔑', '🔍', '🚀', '⚡', '💡', '🐧', '🧪', '✅',
    ],
  },
  {
    id: 'symbols',
    label: 'Symbols',
    emojis: [
      '❤️', '💙', '💚', '⭐', '🌟', '⚠️', '❌', '⭕',
      '➕', '➖', '➗', '✖️', '➡️', '⬅️', '⬆️', '⬇️',
      '↩️', '🔄', '💬', '💭', '🔔', '📍', '🏁', '🕒',
    ],
  },
];

const CHAR_XKB_MAP: Record<string, string> = {
  '`': 'grave',
  '-': 'minus',
  '=': 'equal',
  '[': 'bracketleft',
  ']': 'bracketright',
  '\\': 'backslash',
  ';': 'semicolon',
  "'": 'apostrophe',
  ',': 'comma',
  '.': 'period',
  '/': 'slash',
  ':': 'colon',
  '(': 'parenleft',
  ')': 'parenright',
  '$': 'dollar',
  '&': 'ampersand',
  '@': 'at',
  '"': 'quotedbl',
  '?': 'question',
  '!': 'exclam',
  '{': 'braceleft',
  '}': 'braceright',
  '#': 'numbersign',
  '%': 'percent',
  '^': 'asciicircum',
  '*': 'asterisk',
  '+': 'plus',
  '_': 'underscore',
  '|': 'bar',
  '~': 'asciitilde',
  '<': 'less',
  '>': 'greater',
  '€': 'EuroSign',
  '£': 'sterling',
  '¥': 'yen',
  '•': 'bullet',
};

const k = (
  char: string,
  subLabel?: string,
  width = 1
): KeyDef => ({
  id: `key-${char}`,
  label: char,
  shiftLabel: char.toUpperCase(),
  subLabel,
  value: char,
  shiftValue: char.toUpperCase(),
  type: 'char',
  width,
  swipeChar: char,
  xkbSym: char,
});

const sym = (
  id: string,
  label: string,
  value: string,
  width = 1,
  shiftLabel?: string,
  shiftValue?: string
): KeyDef => ({
  id: `sym-${id}`,
  label,
  shiftLabel: shiftLabel ?? label,
  value,
  shiftValue: shiftValue ?? value,
  type: 'char',
  width,
  xkbSym: CHAR_XKB_MAP[value] ?? value,
});

const COMPACT_BOTTOM_ROW = (prefix: string, layerBtn: KeyDef): KeyDef[] => [
  layerBtn,
  { id: `${prefix}-emoji`, label: 'Emoji', type: 'emoji', width: 0.95, gnomeAction: 'toggle-emoji' },
  { id: `${prefix}-voice`, label: 'Voice', type: 'voice', width: 0.95, gnomeAction: 'voice-input-trigger' },
  sym(`${prefix}-comma`, ',', ',', 0.8),
  { id: `${prefix}-space`, label: 'space', type: 'space', width: 2.45, xkbSym: 'space' },
  sym(`${prefix}-period`, '.', '.', 0.8),
  { id: `${prefix}-enter`, label: 'Return', type: 'enter', width: 1.25, xkbSym: 'Return' },
  { id: `${prefix}-settings`, label: 'Settings', type: 'settings', width: 0.95, gnomeAction: 'open-osk-settings' },
  { id: `${prefix}-hide`, label: 'Hide', type: 'hide', width: 0.95, gnomeAction: 'hide-osk' },
];

// ---------------------------------------------------------------------------
// 1. COMPACT LAYOUT (Mobile / Floating GNOME Shell OSK)
// ---------------------------------------------------------------------------
export const COMPACT_ROWS: Record<'letters' | 'numbers' | 'symbols', KeyDef[][]> = {
  letters: [
    [
      k('q', '1'),
      k('w', '2'),
      k('e', '3'),
      k('r', '4'),
      k('t', '5'),
      k('y', '6'),
      k('u', '7'),
      k('i', '8'),
      k('o', '9'),
      k('p', '0'),
    ],
    [
      k('a'),
      k('s'),
      k('d'),
      k('f'),
      k('g'),
      k('h'),
      k('j'),
      k('k'),
      k('l'),
    ],
    [
      { id: 'c-shift', label: 'Shift', type: 'shift', width: 1.4, xkbSym: 'Shift_L' },
      k('z'),
      k('x'),
      k('c'),
      k('v'),
      k('b'),
      k('n'),
      k('m'),
      { id: 'c-bksp', label: 'Backspace', type: 'backspace', width: 1.4, xkbSym: 'BackSpace' },
    ],
    COMPACT_BOTTOM_ROW('c', { id: 'c-num', label: '?123', type: 'layer-numbers', width: 1.25 }),
  ],
  numbers: [
    [
      sym('1', '1', '1'),
      sym('2', '2', '2'),
      sym('3', '3', '3'),
      sym('4', '4', '4'),
      sym('5', '5', '5'),
      sym('6', '6', '6'),
      sym('7', '7', '7'),
      sym('8', '8', '8'),
      sym('9', '9', '9'),
      sym('0', '0', '0'),
    ],
    [
      sym('dash', '-', '-'),
      sym('slash', '/', '/'),
      sym('colon', ':', ':'),
      sym('semi', ';', ';'),
      sym('lparen', '(', '('),
      sym('rparen', ')', ')'),
      sym('dollar', '$', '$'),
      sym('amp', '&', '&'),
      sym('at', '@', '@'),
      sym('quote', '"', '"'),
    ],
    [
      { id: 'c-sym', label: '#+=', type: 'layer-symbols', width: 1.5 },
      sym('dot-n', '.', '.'),
      sym('comma-n', ',', ','),
      sym('qmark', '?', '?'),
      sym('bang', '!', '!'),
      sym('apos', "'", "'"),
      { id: 'c-bksp-n', label: 'Backspace', type: 'backspace', width: 1.5, xkbSym: 'BackSpace' },
    ],
    COMPACT_BOTTOM_ROW('cn', { id: 'c-abc-n', label: 'ABC', type: 'layer-letters', width: 1.25 }),
  ],
  symbols: [
    [
      sym('lbrack', '[', '['),
      sym('rbrack', ']', ']'),
      sym('lbrace', '{', '{'),
      sym('rbrace', '}', '}'),
      sym('hash', '#', '#'),
      sym('pct', '%', '%'),
      sym('caret', '^', '^'),
      sym('star', '*', '*'),
      sym('plus', '+', '+'),
      sym('eq', '=', '='),
    ],
    [
      sym('under', '_', '_'),
      sym('bslash', '\\', '\\'),
      sym('pipe', '|', '|'),
      sym('tilde', '~', '~'),
      sym('lt', '<', '<'),
      sym('gt', '>', '>'),
      sym('euro', '€', '€'),
      sym('pound', '£', '£'),
      sym('yen', '¥', '¥'),
      sym('bullet', '•', '•'),
    ],
    [
      { id: 'c-num-s', label: '123', type: 'layer-numbers', width: 1.5 },
      sym('dot-s', '.', '.'),
      sym('comma-s', ',', ','),
      sym('qmark-s', '?', '?'),
      sym('bang-s', '!', '!'),
      sym('apos-s', "'", "'"),
      { id: 'c-bksp-s', label: 'Backspace', type: 'backspace', width: 1.5, xkbSym: 'BackSpace' },
    ],
    COMPACT_BOTTOM_ROW('cs', { id: 'c-abc-s', label: 'ABC', type: 'layer-letters', width: 1.25 }),
  ],
};

// ---------------------------------------------------------------------------
// 2. FULL LAYOUT (Desktop / Tablet 5-Row Extended Keyboard for Fedora GNOME)
// ---------------------------------------------------------------------------
export const FULL_ROWS: KeyDef[][] = [
  [
    sym('f-grave', '`', '`', 1, '~', '~'),
    sym('f-1', '1', '1', 1, '!', '!'),
    sym('f-2', '2', '2', 1, '@', '@'),
    sym('f-3', '3', '3', 1, '#', '#'),
    sym('f-4', '4', '4', 1, '$', '$'),
    sym('f-5', '5', '5', 1, '%', '%'),
    sym('f-6', '6', '6', 1, '^', '^'),
    sym('f-7', '7', '7', 1, '&', '&'),
    sym('f-8', '8', '8', 1, '*', '*'),
    sym('f-9', '9', '9', 1, '(', '('),
    sym('f-0', '0', '0', 1, ')', ')'),
    sym('f-minus', '-', '-', 1, '_', '_'),
    sym('f-eq', '=', '=', 1, '+', '+'),
    { id: 'f-bksp', label: 'Backspace', type: 'backspace', width: 1.9, xkbSym: 'BackSpace' },
  ],
  [
    { id: 'f-tab', label: 'Tab', type: 'tab', width: 1.45, xkbSym: 'Tab' },
    k('q'),
    k('w'),
    k('e'),
    k('r'),
    k('t'),
    k('y'),
    k('u'),
    k('i'),
    k('o'),
    k('p'),
    sym('f-lbrack', '[', '[', 1, '{', '{'),
    sym('f-rbrack', ']', ']', 1, '}', '}'),
    sym('f-bslash', '\\', '\\', 1.35, '|', '|'),
  ],
  [
    { id: 'f-caps', label: 'Caps', type: 'caps', width: 1.75, xkbSym: 'Caps_Lock' },
    k('a'),
    k('s'),
    k('d'),
    k('f'),
    k('g'),
    k('h'),
    k('j'),
    k('k'),
    k('l'),
    sym('f-semi', ';', ';', 1, ':', ':'),
    sym('f-apos', "'", "'", 1, '"', '"'),
    { id: 'f-enter', label: 'Return', type: 'enter', width: 2.15, xkbSym: 'Return' },
  ],
  [
    { id: 'f-lshift', label: 'Shift', type: 'shift', width: 2.2, xkbSym: 'Shift_L' },
    k('z'),
    k('x'),
    k('c'),
    k('v'),
    k('b'),
    k('n'),
    k('m'),
    sym('f-comma', ',', ',', 1, '<', '<'),
    sym('f-period', '.', '.', 1, '>', '>'),
    sym('f-slash', '/', '/', 1, '?', '?'),
    { id: 'f-rshift', label: 'Shift', type: 'shift', width: 2.2, xkbSym: 'Shift_R' },
  ],
  [
    { id: 'f-ctrl', label: 'Ctrl', type: 'modifier-noop', width: 1.2, xkbSym: 'Control_L' },
    { id: 'f-super', label: 'Super', type: 'super', width: 1.2, xkbSym: 'Super_L' },
    { id: 'f-opt', label: 'Alt', type: 'modifier-noop', width: 1.1, xkbSym: 'Alt_L' },
    { id: 'f-emoji', label: 'Emoji', type: 'emoji', width: 1.05, gnomeAction: 'toggle-emoji' },
    { id: 'f-space', label: 'space', type: 'space', width: 4.8, xkbSym: 'space' },
    { id: 'f-voice', label: 'Voice', type: 'voice', width: 1.05, gnomeAction: 'voice-input-trigger' },
    { id: 'f-left', label: 'Left', type: 'arrow-left', width: 1.05, xkbSym: 'Left' },
    { id: 'f-right', label: 'Right', type: 'arrow-right', width: 1.05, xkbSym: 'Right' },
    { id: 'f-settings', label: 'Settings', type: 'settings', width: 1.05, gnomeAction: 'open-osk-settings' },
    { id: 'f-hide', label: 'Hide', type: 'hide', width: 1.15, gnomeAction: 'hide-osk' },
  ],
];

const SPLIT_BOTTOM_ROW = (prefix: string, layerBtn: KeyDef): SplitRow => ({
  left: [
    layerBtn,
    { id: `${prefix}-emoji`, label: 'Emoji', type: 'emoji', width: 0.95, gnomeAction: 'toggle-emoji' },
    { id: `${prefix}-voice`, label: 'Voice', type: 'voice', width: 0.95, gnomeAction: 'voice-input-trigger' },
    sym(`${prefix}-comma`, ',', ',', 0.85),
    { id: `${prefix}-space-l`, label: 'space', type: 'space', width: 2.0, xkbSym: 'space' },
  ],
  right: [
    { id: `${prefix}-space-r`, label: 'space', type: 'space', width: 1.55, xkbSym: 'space' },
    sym(`${prefix}-period`, '.', '.', 0.85),
    { id: `${prefix}-enter`, label: 'Return', type: 'enter', width: 1.25, xkbSym: 'Return' },
    { id: `${prefix}-settings`, label: 'Settings', type: 'settings', width: 0.95, gnomeAction: 'open-osk-settings' },
    { id: `${prefix}-hide`, label: 'Hide', type: 'hide', width: 0.95, gnomeAction: 'hide-osk' },
  ],
});

// ---------------------------------------------------------------------------
// 3. SPLIT LAYOUT (Ergonomic Dual-Thumb Split Keyboard)
// ---------------------------------------------------------------------------
export const SPLIT_ROWS: Record<'letters' | 'numbers' | 'symbols', SplitRow[]> = {
  letters: [
    {
      left: [k('q', '1'), k('w', '2'), k('e', '3'), k('r', '4'), k('t', '5')],
      right: [k('y', '6'), k('u', '7'), k('i', '8'), k('o', '9'), k('p', '0')],
    },
    {
      left: [k('a'), k('s'), k('d'), k('f'), k('g')],
      right: [k('h'), k('j'), k('k'), k('l'), sym('s-apos', "'", "'")],
    },
    {
      left: [
        { id: 's-lshift', label: 'Shift', type: 'shift', width: 1.25, xkbSym: 'Shift_L' },
        k('z'),
        k('x'),
        k('c'),
        k('v'),
      ],
      right: [
        k('b'),
        k('n'),
        k('m'),
        { id: 's-bksp', label: 'Backspace', type: 'backspace', width: 1.5, xkbSym: 'BackSpace' },
      ],
    },
    SPLIT_BOTTOM_ROW('s', { id: 's-num-l', label: '?123', type: 'layer-numbers', width: 1.15 }),
  ],
  numbers: [
    {
      left: [sym('s1', '1', '1'), sym('s2', '2', '2'), sym('s3', '3', '3'), sym('s4', '4', '4'), sym('s5', '5', '5')],
      right: [sym('s6', '6', '6'), sym('s7', '7', '7'), sym('s8', '8', '8'), sym('s9', '9', '9'), sym('s0', '0', '0')],
    },
    {
      left: [sym('s-dash', '-', '-'), sym('s-slash', '/', '/'), sym('s-colon', ':', ':'), sym('s-semi', ';', ';'), sym('s-lparen', '(', '(')],
      right: [sym('s-rparen', ')', ')'), sym('s-dollar', '$', '$'), sym('s-amp', '&', '&'), sym('s-at', '@', '@'), sym('s-quote', '"', '"')],
    },
    {
      left: [
        { id: 's-sym-l', label: '#+=', type: 'layer-symbols', width: 1.35 },
        sym('s-dot-n', '.', '.'),
        sym('s-comma-n', ',', ','),
        sym('s-qmark-n', '?', '?'),
      ],
      right: [
        sym('s-bang-n', '!', '!'),
        sym('s-apos-n', "'", "'"),
        sym('s-hash-n', '#', '#'),
        { id: 's-bksp-n', label: 'Backspace', type: 'backspace', width: 1.5, xkbSym: 'BackSpace' },
      ],
    },
    SPLIT_BOTTOM_ROW('sn', { id: 's-abc-n', label: 'ABC', type: 'layer-letters', width: 1.15 }),
  ],
  symbols: [
    {
      left: [sym('ss-lbr', '[', '['), sym('ss-rbr', ']', ']'), sym('ss-lbc', '{', '{'), sym('ss-rbc', '}', '}'), sym('ss-hash', '#', '#')],
      right: [sym('ss-pct', '%', '%'), sym('ss-car', '^', '^'), sym('ss-star', '*', '*'), sym('ss-plus', '+', '+'), sym('ss-eq', '=', '=')],
    },
    {
      left: [sym('ss-und', '_', '_'), sym('ss-bsl', '\\', '\\'), sym('ss-pip', '|', '|'), sym('ss-til', '~', '~'), sym('ss-lt', '<', '<')],
      right: [sym('ss-gt', '>', '>'), sym('ss-eur', '€', '€'), sym('ss-pnd', '£', '£'), sym('ss-yen', '¥', '¥'), sym('ss-bul', '•', '•')],
    },
    {
      left: [
        { id: 's-num-s', label: '123', type: 'layer-numbers', width: 1.35 },
        sym('ss-dot', '.', '.'),
        sym('ss-com', ',', ','),
        sym('ss-qmk', '?', '?'),
      ],
      right: [
        sym('ss-bng', '!', '!'),
        sym('ss-aps', "'", "'"),
        sym('ss-at2', '@', '@'),
        { id: 's-bksp-s', label: 'Backspace', type: 'backspace', width: 1.5, xkbSym: 'BackSpace' },
      ],
    },
    SPLIT_BOTTOM_ROW('ss', { id: 's-abc-s', label: 'ABC', type: 'layer-letters', width: 1.15 }),
  ],
};
