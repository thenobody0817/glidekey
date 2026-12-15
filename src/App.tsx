/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eraser,
  Keyboard,
} from 'lucide-react';
import { KeyboardMockup } from './components/KeyboardMockup';
import {
  BLUR_INTENSITY_BOUNDS,
  DEFAULT_DIMENSIONS,
  DEFAULT_KEY_SPACING,
  GlassTone,
  KEY_RADIUS_BOUNDS,
  KEY_SPACING_BOUNDS,
  KeyboardDimensions,
  KeyboardFinish,
  KeySpacingConfig,
  LayoutMode,
  SplitGapSize,
} from './data/keyboardLayouts';

const PRACTICE_PHRASES = [
  'hello world',
  'quick brown fox',
  'smooth swipe typing',
  'compact full split',
  'fedora gnome desktop',
];

const LAYOUT_SPECS: {
  mode: LayoutMode;
  title: string;
  footprint: string;
  rows: string;
  summary: string;
}[] = [
  {
    mode: 'compact',
    title: 'Compact',
    footprint: '420px default · 10 columns',
    rows: '4 rows with ?123 & #+= layers',
    summary:
      'Sized for single-handed thumb reach and centered floating GNOME Shell overlay placement.',
  },
  {
    mode: 'full',
    title: 'Full',
    footprint: '900px default · 14 columns',
    rows: '5 rows with dedicated number row',
    summary:
      'Desktop and tablet landscape deck featuring direct number keys, Super_L, Tab, Caps Lock, bracket punctuation, and cursor arrows.',
  },
  {
    mode: 'split',
    title: 'Split',
    footprint: '820px default · dual 5-column wings',
    rows: '4 rows with mirrored thumb spacebars',
    summary:
      'Separates letter blocks into left and right ergonomic wings with an adjustable center bridge while preserving cross-gap swipe decoding.',
  },
];

export default function App() {
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('compact');
  const [finish, setFinish] = useState<KeyboardFinish>('ceramic');
  const [glassTone, setGlassTone] = useState<GlassTone>('dark');
  const [blurIntensity, setBlurIntensity] = useState<number>(BLUR_INTENSITY_BOUNDS.default);
  const [swipeEnabled, setSwipeEnabled] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [splitGap, setSplitGap] = useState<SplitGapSize>('standard');
  const [dimensionsByLayout, setDimensionsByLayout] = useState<
    Record<LayoutMode, KeyboardDimensions>
  >(DEFAULT_DIMENSIONS);
  const [keySpacingByLayout, setKeySpacingByLayout] = useState<
    Record<LayoutMode, KeySpacingConfig>
  >(DEFAULT_KEY_SPACING);

  const [text, setText] = useState<string>('Try swiping across keys or drag the edge handles to resize.');
  const [selection, setSelection] = useState<{ start: number; end: number }>({
    start: 60,
    end: 60,
  });
  const selectionRef = useRef<{ start: number; end: number }>({ start: 60, end: 60 });
  const [copied, setCopied] = useState<boolean>(false);
  const [targetPhrase, setTargetPhrase] = useState<string | null>(null);
  const [lastSwipedWord, setLastSwipedWord] = useState<string | null>(null);
  const [lastSystemKey, setLastSystemKey] = useState<string | null>(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState<boolean>(true);
  const [showTextPreviewBar, setShowTextPreviewBar] = useState<boolean>(false);
  const [showSuggestionBar, setShowSuggestionBar] = useState<boolean>(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isResizeMode, setIsResizeMode] = useState<boolean>(false);
  const [isRoundnessMode, setIsRoundnessMode] = useState<boolean>(false);
  const [isSpacingMode, setIsSpacingMode] = useState<boolean>(false);
  const [keyRadius, setKeyRadius] = useState<number>(KEY_RADIUS_BOUNDS.default);
  const [symmetricalKeys, setSymmetricalKeys] = useState<boolean>(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isSettingsOpen && !isResizeMode && !isRoundnessMode && !isSpacingMode) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isSettingsOpen) {
          setIsSettingsOpen(false);
        } else if (isResizeMode) {
          setIsResizeMode(false);
        } else if (isRoundnessMode) {
          setIsRoundnessMode(false);
        } else if (isSpacingMode) {
          setIsSpacingMode(false);
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
    };
  }, [isSettingsOpen, isResizeMode, isRoundnessMode, isSpacingMode]);

  const activeDimensions = dimensionsByLayout[layoutMode];
  const activeKeySpacing = keySpacingByLayout[layoutMode];
  const defaultDimensions = DEFAULT_DIMENSIONS[layoutMode];
  const isCustomSized =
    activeDimensions.width !== defaultDimensions.width ||
    activeDimensions.height !== defaultDimensions.height;
  const isCustomRadius = keyRadius !== KEY_RADIUS_BOUNDS.default || symmetricalKeys;
  const isCustomSpacing =
    activeKeySpacing.x !== KEY_SPACING_BOUNDS.defaultX ||
    activeKeySpacing.y !== KEY_SPACING_BOUNDS.defaultY;

  const handleResizeChange = useCallback(
    (next: KeyboardDimensions) => {
      setDimensionsByLayout((prev) => ({
        ...prev,
        [layoutMode]: next,
      }));
    },
    [layoutMode]
  );

  const handleResetSize = () => {
    setDimensionsByLayout((prev) => ({
      ...prev,
      [layoutMode]: DEFAULT_DIMENSIONS[layoutMode],
    }));
  };

  const handleStartResize = () => {
    setIsRoundnessMode(false);
    setIsSpacingMode(false);
    setIsResizeMode(true);
    setIsSettingsOpen(false);
  };

  const handleToggleResizeMode = () => {
    if (isResizeMode || isCustomSized) {
      setIsResizeMode(false);
      handleResetSize();
    } else {
      handleStartResize();
    }
  };

  const handleStartRoundness = () => {
    setIsResizeMode(false);
    setIsSpacingMode(false);
    setIsRoundnessMode(true);
    setIsSettingsOpen(false);
  };

  const handleToggleRoundnessMode = () => {
    if (isRoundnessMode || isCustomRadius) {
      setIsRoundnessMode(false);
      setKeyRadius(KEY_RADIUS_BOUNDS.default);
      setSymmetricalKeys(false);
    } else {
      handleStartRoundness();
    }
  };

  const handleStartSpacing = () => {
    setIsResizeMode(false);
    setIsRoundnessMode(false);
    setIsSpacingMode(true);
    setIsSettingsOpen(false);
  };

  const handleToggleSpacingMode = () => {
    if (isSpacingMode || isCustomSpacing) {
      setIsSpacingMode(false);
      setKeySpacingByLayout((prev) => ({
        ...prev,
        [layoutMode]: DEFAULT_KEY_SPACING[layoutMode],
      }));
    } else {
      handleStartSpacing();
    }
  };

  const handleChangeKeySpacing = (x: number, y: number) => {
    setKeySpacingByLayout((prev) => ({
      ...prev,
      [layoutMode]: { x, y },
    }));
  };

  const syncSelectionFromEl = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    const nextSel = {
      start: el.selectionStart ?? text.length,
      end: el.selectionEnd ?? text.length,
    };
    selectionRef.current = nextSel;
    setSelection(nextSel);
  }, [text.length]);

  const applyCursorAfterRender = useCallback((pos: number) => {
    const nextSel = { start: pos, end: pos };
    selectionRef.current = nextSel;
    setSelection(nextSel);
    window.requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });
  }, []);

  const handleInsertText = useCallback(
    (snippet: string) => {
      setLastSystemKey(null);
      setText((prev) => {
        const cur = selectionRef.current;
        const start = Math.min(cur.start, prev.length);
        const end = Math.min(cur.end, prev.length);
        const next = prev.slice(0, start) + snippet + prev.slice(end);
        const nextPos = start + snippet.length;
        applyCursorAfterRender(nextPos);
        return next;
      });
    },
    [applyCursorAfterRender]
  );

  const handleBackspace = useCallback(() => {
    setLastSystemKey(null);
    setText((prev) => {
      const cur = selectionRef.current;
      const start = Math.min(cur.start, prev.length);
      const end = Math.min(cur.end, prev.length);

      if (start !== end) {
        const next = prev.slice(0, start) + prev.slice(end);
        applyCursorAfterRender(start);
        return next;
      }
      if (start === 0) return prev;

      const next = prev.slice(0, start - 1) + prev.slice(start);
      applyCursorAfterRender(start - 1);
      return next;
    });
  }, [applyCursorAfterRender]);

  const handleReplaceWordRange = useCallback(
    (rangeStart: number, rangeEnd: number, replacement: string) => {
      setText((prev) => {
        const s = Math.max(0, Math.min(rangeStart, prev.length));
        const e = Math.max(s, Math.min(rangeEnd, prev.length));
        const next = prev.slice(0, s) + replacement + prev.slice(e);
        applyCursorAfterRender(s + replacement.length);
        return next;
      });
    },
    [applyCursorAfterRender]
  );

  const handleMoveCursor = useCallback(
    (delta: number) => {
      const nextPos = Math.max(0, Math.min(text.length, selectionRef.current.start + delta));
      applyCursorAfterRender(nextPos);
    },
    [text.length, applyCursorAfterRender]
  );

  const handleClearText = () => {
    setText('');
    setLastSwipedWord(null);
    setLastSystemKey(null);
    applyCursorAfterRender(0);
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  const handleSelectPhrase = (phrase: string) => {
    setTargetPhrase(phrase);
    setText('');
    setLastSwipedWord(null);
    setLastSystemKey(null);
    applyCursorAfterRender(0);
  };

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    return { chars: text.length, words };
  }, [text]);

  const phraseMatched = useMemo(() => {
    if (!targetPhrase) return false;
    return text.trim().toLowerCase() === targetPhrase.toLowerCase();
  }, [targetPhrase, text]);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#241F31]">
      {/* Top Bar Contract: Brand wordmark — Concise single-line nav links — 1 primary action */}
      <header className="border-b border-slate-200/90 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#workbench"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            GlideKey
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#workbench"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Workbench
            </a>
            <a
              href="#try-phrases"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Sample Phrases
            </a>
            <a
              href="#layout-guide"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Layout Specs
            </a>
          </nav>

          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex items-center gap-2 rounded-lg bg-[#241F31] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#352E47] whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Text
              </>
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Workbench Section */}
        <section id="workbench" className="space-y-5">
          {/* Header & Compose Viewport */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#241F31] sm:text-[28px] text-balance">
                GNOME On-Screen Keyboard Mockup
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Swipe across keys, switch Compact, Full, and Split layouts, and resize width and height from Settings.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap shrink-0">
              <span>{activeDimensions.width} × {activeDimensions.height} px</span>
              <span aria-hidden="true">·</span>
              <span>{stats.words} words</span>
              <span aria-hidden="true">·</span>
              <span>{stats.chars} chars</span>
              {lastSwipedWord && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1C71D8] font-medium">
                    swiped "{lastSwipedWord}"
                  </span>
                </>
              )}
              {lastSystemKey && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1C71D8] font-medium">
                    XKB: {lastSystemKey}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Live Target Compose Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            {targetPhrase && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <span>Target phrase:</span>
                  <span className="font-mono font-medium text-slate-900">
                    "{targetPhrase}"
                  </span>
                  {phraseMatched && (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
                      <Check className="h-3.5 w-3.5" /> Matched
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setTargetPhrase(null)}
                  className="text-slate-400 hover:text-slate-700 transition-colors"
                >
                  Dismiss
                </button>
              </div>
            )}

            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                const nextSel = {
                  start: e.target.selectionStart ?? e.target.value.length,
                  end: e.target.selectionEnd ?? e.target.value.length,
                };
                selectionRef.current = nextSel;
                setSelection(nextSel);
              }}
              onSelect={syncSelectionFromEl}
              onClick={() => {
                syncSelectionFromEl();
                setIsKeyboardVisible(true);
              }}
              onKeyUp={syncSelectionFromEl}
              rows={3}
              placeholder="Tap keys or drag a continuous swipe path across the keyboard below..."
              className="w-full resize-none bg-transparent text-base leading-relaxed text-[#241F31] placeholder:text-slate-400 focus:outline-none sm:text-lg"
            />

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>
                  {swipeEnabled
                    ? 'Gesture swipe active — drag across letters without lifting'
                    : 'Tap-only mode — drag gestures disabled'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleClearText}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          {/* Active Keyboard Deck Stage */}
          <div
            className={`relative overflow-hidden rounded-2xl border p-4 transition-colors duration-200 sm:p-6 ${
              finish === 'transparent'
                ? 'border-slate-300/80 bg-[#274060]'
                : 'border-slate-200 bg-[#E6E8EC]'
            }`}
          >
            {finish === 'transparent' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{
                  background:
                    'linear-gradient(135deg, #1E3A5F 0%, #35608D 42%, #4E84A6 76%, #7FA8BE 100%)',
                }}
              >
                <div
                  className="absolute -top-24 -left-16 h-72 w-72 rounded-full opacity-55"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(153,193,241,0.75) 0%, rgba(53,132,228,0) 72%)',
                  }}
                />
                <div
                  className="absolute -right-12 -bottom-24 h-80 w-80 rounded-full opacity-50"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(246,211,45,0.45) 0%, rgba(246,211,45,0) 70%)',
                  }}
                />
                <div className="absolute inset-x-10 top-6 h-24 rounded-2xl border border-white/20 bg-white/12" />
                <div className="absolute right-14 bottom-5 h-20 w-56 rounded-xl border border-white/15 bg-[#1C2433]/25" />
              </div>
            )}
            <div className="relative z-10 py-2 sm:py-3">
              {isKeyboardVisible ? (
                <KeyboardMockup
                  layoutMode={layoutMode}
                  finish={finish}
                  glassTone={glassTone}
                  blurIntensity={blurIntensity}
                  swipeEnabled={swipeEnabled}
                  soundEnabled={soundEnabled}
                  showTextPreviewBar={showTextPreviewBar}
                  showSuggestionBar={showSuggestionBar}
                  isSettingsOpen={isSettingsOpen}
                  isResizeMode={isResizeMode}
                  isRoundnessMode={isRoundnessMode}
                  isSpacingMode={isSpacingMode}
                  keyRadius={keyRadius}
                  symmetricalKeys={symmetricalKeys}
                  splitGap={splitGap}
                  keySpacing={activeKeySpacing}
                  dimensions={activeDimensions}
                  isCustomSized={isCustomSized}
                  onResizeChange={handleResizeChange}
                  onChangeLayoutMode={setLayoutMode}
                  onChangeSplitGap={setSplitGap}
                  onChangeFinish={setFinish}
                  onChangeGlassTone={setGlassTone}
                  onChangeBlurIntensity={setBlurIntensity}
                  onChangeKeyRadius={setKeyRadius}
                  onToggleSymmetricalKeys={() => setSymmetricalKeys((v) => !v)}
                  onChangeKeySpacing={handleChangeKeySpacing}
                  onToggleTextPreviewBar={() => setShowTextPreviewBar((v) => !v)}
                  onToggleSuggestionBar={() => setShowSuggestionBar((v) => !v)}
                  onToggleSwipe={() => setSwipeEnabled((v) => !v)}
                  onToggleSound={() => setSoundEnabled((v) => !v)}
                  onToggleRoundnessMode={handleToggleRoundnessMode}
                  onStartRoundness={handleStartRoundness}
                  onExitRoundnessMode={() => setIsRoundnessMode(false)}
                  onToggleSpacingMode={handleToggleSpacingMode}
                  onStartSpacing={handleStartSpacing}
                  onExitSpacingMode={() => setIsSpacingMode(false)}
                  onToggleResizeMode={handleToggleResizeMode}
                  onStartResize={handleStartResize}
                  onExitResizeMode={() => setIsResizeMode(false)}
                  onResetSize={handleResetSize}
                  onOpenSettings={() => setIsSettingsOpen(true)}
                  onCloseSettings={() => setIsSettingsOpen(false)}
                  text={text}
                  selectionStart={selection.start}
                  selectionEnd={selection.end}
                  onInsertText={handleInsertText}
                  onBackspace={handleBackspace}
                  onReplaceWordRange={handleReplaceWordRange}
                  onMoveCursor={handleMoveCursor}
                  onSetCursorPosition={applyCursorAfterRender}
                  onSwipeWordCommitted={setLastSwipedWord}
                  onSystemKey={setLastSystemKey}
                  onHideKeyboard={() => {
                    setIsSettingsOpen(false);
                    setIsResizeMode(false);
                    setIsRoundnessMode(false);
                    setIsSpacingMode(false);
                    setIsKeyboardVisible(false);
                  }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white/60 py-10 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    On-screen keyboard hidden (simulates GNOME Shell <code className="font-mono text-xs">Main.keyboard.close()</code>)
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsKeyboardVisible(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#241F31] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#352E47]"
                  >
                    <Keyboard className="h-4 w-4" />
                    Show Keyboard
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Sample Swipe Phrases */}
        <section id="try-phrases" className="mt-10 border-t border-slate-200 pt-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#241F31]">
                Sample Swipe Phrases
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Select a prompt to clear the editor and test swipe accuracy across layouts.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {PRACTICE_PHRASES.map((phrase) => {
                const isActive = targetPhrase === phrase;
                return (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => handleSelectPhrase(phrase)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'border-[#3584E4] bg-[#3584E4] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {phrase}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Layout Specifications */}
        <section id="layout-guide" className="mt-10 border-t border-slate-200 pt-8 pb-6">
          <h2 className="text-base font-semibold text-[#241F31]">
            Layout Specifications
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {LAYOUT_SPECS.map((spec) => {
              const active = layoutMode === spec.mode;
              return (
                <div
                  key={spec.mode}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                    active
                      ? 'border-[#3584E4]/50 bg-white'
                      : 'border-slate-200 bg-white/70'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-base font-semibold text-[#241F31]">
                        {spec.title}
                      </h3>
                      <span className="font-mono text-[11px] text-slate-500">
                        {active ? 'Active' : 'Available'}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-slate-500">
                      {spec.footprint}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {spec.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-500">{spec.rows}</span>
                    <button
                      type="button"
                      onClick={() => setLayoutMode(spec.mode)}
                      className={`text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'text-[#1C71D8]'
                          : 'text-[#241F31] hover:text-[#1C71D8]'
                      }`}
                    >
                      {active ? 'Selected' : `Use ${spec.title}`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
