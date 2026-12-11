/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Check,
  Columns2,
  Copy,
  Eraser,
  Keyboard,
  RectangleHorizontal,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { KeyboardMockup } from './components/KeyboardMockup';
import {
  CompactAlign,
  KeyboardFinish,
  LayoutMode,
  SplitGapSize,
} from './data/keyboardLayouts';

const PRACTICE_PHRASES = [
  'hello world',
  'quick brown fox',
  'smooth swipe typing',
  'compact full split',
  'design prototype test',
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
    footprint: '408px max width · 10 columns',
    rows: '4 rows with ?123 & #+= layers',
    summary:
      'Sized for single-handed thumb reach and floating overlay placement. Supports left, center, and right docking.',
  },
  {
    mode: 'full',
    title: 'Full',
    footprint: '920px max width · 14 columns',
    rows: '5 rows with dedicated number row',
    summary:
      'Desktop and tablet landscape deck featuring direct number keys, bracket punctuation, Tab, Caps Lock, and cursor arrows.',
  },
  {
    mode: 'split',
    title: 'Split',
    footprint: '860px max width · dual 5-column wings',
    rows: '4 rows with mirrored thumb spacebars',
    summary:
      'Separates letter blocks into left and right ergonomic wings with an adjustable center bridge while preserving cross-gap swipe decoding.',
  },
];

export default function App() {
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('compact');
  const [finish, setFinish] = useState<KeyboardFinish>('ceramic');
  const [swipeEnabled, setSwipeEnabled] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [compactAlign, setCompactAlign] = useState<CompactAlign>('center');
  const [splitGap, setSplitGap] = useState<SplitGapSize>('standard');

  const [text, setText] = useState<string>('Try swiping across keys or switch layouts below.');
  const [selection, setSelection] = useState<{ start: number; end: number }>({
    start: 49,
    end: 49,
  });
  const selectionRef = useRef<{ start: number; end: number }>({ start: 49, end: 49 });
  const [copied, setCopied] = useState<boolean>(false);
  const [targetPhrase, setTargetPhrase] = useState<string | null>(null);
  const [lastSwipedWord, setLastSwipedWord] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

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
    <div className="min-h-screen bg-[#F4F5F7] text-[#111318]">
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
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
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
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] text-balance">
                On-Screen Keyboard Mockup
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Click and drag across keys to swipe-type, tap keys individually, and switch form factors live.
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap shrink-0">
              <span>{stats.words} words</span>
              <span aria-hidden="true">·</span>
              <span>{stats.chars} chars</span>
              {lastSwipedWord && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-blue-600 font-medium">
                    swiped "{lastSwipedWord}"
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
              onClick={syncSelectionFromEl}
              onKeyUp={syncSelectionFromEl}
              rows={3}
              placeholder="Tap keys or drag a continuous swipe path across the keyboard below..."
              className="w-full resize-none bg-transparent text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-lg"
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

          {/* Interactive Toolbar & Keyboard Stage */}
          <div className="rounded-2xl border border-slate-200 bg-[#EAECEF] p-4 sm:p-6">
            {/* Toolbar Controls */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              {/* Primary 3-Layout Segmented Switcher */}
              <div
                role="tablist"
                aria-label="Keyboard layout mode"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/80 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={layoutMode === 'compact'}
                  onClick={() => setLayoutMode('compact')}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    layoutMode === 'compact'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  Compact
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={layoutMode === 'full'}
                  onClick={() => setLayoutMode('full')}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    layoutMode === 'full'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <RectangleHorizontal className="h-3.5 w-3.5" />
                  Full
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={layoutMode === 'split'}
                  onClick={() => setLayoutMode('split')}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    layoutMode === 'split'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  Split
                </button>
              </div>

              {/* Contextual Form-Factor Controls + Finish / Swipe / Audio */}
              <div className="flex flex-wrap items-center gap-2.5">
                {layoutMode === 'compact' && (
                  <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/80 p-1">
                    {(['left', 'center', 'right'] as CompactAlign[]).map((align) => (
                      <button
                        key={align}
                        type="button"
                        onClick={() => setCompactAlign(align)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                          compactAlign === align
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {align}
                      </button>
                    ))}
                  </div>
                )}

                {layoutMode === 'split' && (
                  <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/80 p-1">
                    {(['narrow', 'standard', 'wide'] as SplitGapSize[]).map((gap) => (
                      <button
                        key={gap}
                        type="button"
                        onClick={() => setSplitGap(gap)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                          splitGap === gap
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {gap} Gap
                      </button>
                    ))}
                  </div>
                )}

                {/* Swipe Toggle */}
                <button
                  type="button"
                  onClick={() => setSwipeEnabled((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    swipeEnabled
                      ? 'border-blue-200 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white/80 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Keyboard className="h-3.5 w-3.5" />
                  Swipe: {swipeEnabled ? 'On' : 'Off'}
                </button>

                {/* Shell Finish Toggle */}
                <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/80 p-1">
                  <button
                    type="button"
                    onClick={() => setFinish('ceramic')}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      finish === 'ceramic'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Ceramic
                  </button>
                  <button
                    type="button"
                    onClick={() => setFinish('obsidian')}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      finish === 'obsidian'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Obsidian
                  </button>
                </div>

                {/* Audio Feedback Toggle */}
                <button
                  type="button"
                  onClick={() => setSoundEnabled((v) => !v)}
                  aria-label={soundEnabled ? 'Mute key audio' : 'Enable key audio'}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                    soundEnabled
                      ? 'border-slate-300 bg-white text-slate-900'
                      : 'border-slate-200 bg-white/80 text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Active Keyboard Mockup Deck */}
            <div className="py-2 sm:py-4">
              <KeyboardMockup
                layoutMode={layoutMode}
                finish={finish}
                swipeEnabled={swipeEnabled}
                soundEnabled={soundEnabled}
                compactAlign={compactAlign}
                splitGap={splitGap}
                text={text}
                selectionStart={selection.start}
                onInsertText={handleInsertText}
                onBackspace={handleBackspace}
                onReplaceWordRange={handleReplaceWordRange}
                onMoveCursor={handleMoveCursor}
                onSwipeWordCommitted={setLastSwipedWord}
              />
            </div>
          </div>
        </section>

        {/* Sample Swipe Phrases */}
        <section id="try-phrases" className="mt-10 border-t border-slate-200 pt-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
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
                        ? 'border-blue-600 bg-blue-600 text-white'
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
          <h2 className="text-base font-semibold text-slate-900">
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
                      ? 'border-blue-600/40 bg-white'
                      : 'border-slate-200 bg-white/70'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-base font-semibold text-slate-900">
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
                          ? 'text-blue-600'
                          : 'text-slate-900 hover:text-blue-600'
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
