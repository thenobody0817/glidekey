export type LayoutMode = 'compact' | 'full' | 'split';
export type KeyboardLayer = 'letters' | 'numbers' | 'symbols';
export type KeyboardFinish = 'ceramic' | 'obsidian';
export type CompactAlign = 'left' | 'center' | 'right';
export type SplitGapSize = 'narrow' | 'standard' | 'wide';

export type KeyActionType =
  | 'char'
  | 'shift'
  | 'caps'
  | 'backspace'
  | 'enter'
  | 'space'
  | 'tab'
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
  /** Subtle horizontal offset spacer before key (in flex units) */
  spacerBefore?: number;
}

export interface SplitRow {
  left: KeyDef[];
  right: KeyDef[];
}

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
});

// ---------------------------------------------------------------------------
// 1. COMPACT LAYOUT (Mobile / One-Handed Ergonomic Deck)
// ---------------------------------------------------------------------------
export const COMPACT_ROWS: Record<KeyboardLayer, KeyDef[][]> = {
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
      { id: 'c-shift', label: 'Shift', type: 'shift', width: 1.4 },
      k('z'),
      k('x'),
      k('c'),
      k('v'),
      k('b'),
      k('n'),
      k('m'),
      { id: 'c-bksp', label: 'Backspace', type: 'backspace', width: 1.4 },
    ],
    [
      { id: 'c-num', label: '?123', type: 'layer-numbers', width: 1.5 },
      sym('c-comma', ',', ',', 1),
      { id: 'c-space', label: 'space', type: 'space', width: 4.5 },
      sym('c-period', '.', '.', 1),
      { id: 'c-enter', label: 'Return', type: 'enter', width: 1.6 },
    ],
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
      { id: 'c-bksp-n', label: 'Backspace', type: 'backspace', width: 1.5 },
    ],
    [
      { id: 'c-abc-n', label: 'ABC', type: 'layer-letters', width: 1.5 },
      sym('c-comma-n2', ',', ',', 1),
      { id: 'c-space-n', label: 'space', type: 'space', width: 4.5 },
      sym('c-period-n2', '.', '.', 1),
      { id: 'c-enter-n', label: 'Return', type: 'enter', width: 1.6 },
    ],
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
      { id: 'c-bksp-s', label: 'Backspace', type: 'backspace', width: 1.5 },
    ],
    [
      { id: 'c-abc-s', label: 'ABC', type: 'layer-letters', width: 1.5 },
      sym('c-comma-s2', ',', ',', 1),
      { id: 'c-space-s', label: 'space', type: 'space', width: 4.5 },
      sym('c-period-s2', '.', '.', 1),
      { id: 'c-enter-s', label: 'Return', type: 'enter', width: 1.6 },
    ],
  ],
};

// ---------------------------------------------------------------------------
// 2. FULL LAYOUT (Desktop / Tablet 5-Row Extended Keyboard)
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
    { id: 'f-bksp', label: 'Backspace', type: 'backspace', width: 1.9 },
  ],
  [
    { id: 'f-tab', label: 'Tab', type: 'tab', width: 1.45 },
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
    { id: 'f-caps', label: 'Caps', type: 'caps', width: 1.75 },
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
    { id: 'f-enter', label: 'Return', type: 'enter', width: 2.15 },
  ],
  [
    { id: 'f-lshift', label: 'Shift', type: 'shift', width: 2.2 },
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
    { id: 'f-rshift', label: 'Shift', type: 'shift', width: 2.2 },
  ],
  [
    { id: 'f-ctrl', label: 'Ctrl', type: 'modifier-noop', width: 1.3 },
    { id: 'f-opt', label: 'Alt', type: 'modifier-noop', width: 1.2 },
    sym('f-at', '@', '@', 1.1),
    { id: 'f-space', label: 'space', type: 'space', width: 7.7 },
    sym('f-dotcom', '.com', '.com', 1.3),
    { id: 'f-left', label: 'Left', type: 'arrow-left', width: 1.1 },
    { id: 'f-right', label: 'Right', type: 'arrow-right', width: 1.1 },
  ],
];

// ---------------------------------------------------------------------------
// 3. SPLIT LAYOUT (Ergonomic Dual-Thumb Split Keyboard)
// ---------------------------------------------------------------------------
export const SPLIT_ROWS: Record<KeyboardLayer, SplitRow[]> = {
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
        { id: 's-lshift', label: 'Shift', type: 'shift', width: 1.25 },
        k('z'),
        k('x'),
        k('c'),
        k('v'),
      ],
      right: [
        k('b'),
        k('n'),
        k('m'),
        { id: 's-bksp', label: 'Backspace', type: 'backspace', width: 1.5 },
      ],
    },
    {
      left: [
        { id: 's-num-l', label: '?123', type: 'layer-numbers', width: 1.25 },
        sym('s-comma', ',', ',', 1),
        { id: 's-space-l', label: 'space', type: 'space', width: 2.75 },
      ],
      right: [
        { id: 's-space-r', label: 'space', type: 'space', width: 2.75 },
        sym('s-period', '.', '.', 1),
        { id: 's-enter', label: 'Return', type: 'enter', width: 1.35 },
      ],
    },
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
        { id: 's-bksp-n', label: 'Backspace', type: 'backspace', width: 1.5 },
      ],
    },
    {
      left: [
        { id: 's-abc-n', label: 'ABC', type: 'layer-letters', width: 1.25 },
        sym('s-comma-n2', ',', ',', 1),
        { id: 's-space-nl', label: 'space', type: 'space', width: 2.75 },
      ],
      right: [
        { id: 's-space-nr', label: 'space', type: 'space', width: 2.75 },
        sym('s-period-n2', '.', '.', 1),
        { id: 's-enter-n', label: 'Return', type: 'enter', width: 1.35 },
      ],
    },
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
        { id: 's-bksp-s', label: 'Backspace', type: 'backspace', width: 1.5 },
      ],
    },
    {
      left: [
        { id: 's-abc-s', label: 'ABC', type: 'layer-letters', width: 1.25 },
        sym('s-comma-s2', ',', ',', 1),
        { id: 's-space-sl', label: 'space', type: 'space', width: 2.75 },
      ],
      right: [
        { id: 's-space-sr', label: 'space', type: 'space', width: 2.75 },
        sym('s-period-s2', '.', '.', 1),
        { id: 's-enter-s', label: 'Return', type: 'enter', width: 1.35 },
      ],
    },
  ],
};
