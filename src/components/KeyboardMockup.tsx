import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  COMPACT_ROWS,
  CompactAlign,
  FULL_ROWS,
  KeyboardFinish,
  KeyboardLayer,
  KeyDef,
  LayoutMode,
  SPLIT_ROWS,
  SplitGapSize,
} from '../data/keyboardLayouts';
import {
  decodeSwipePath,
  getPathLength,
  getTapSuggestions,
  KeyCenterMap,
  Point,
} from '../utils/swipeDecoder';
import { playKeyTapSound, playSwipeCommitSound } from '../utils/sound';
import { KeyCap } from './KeyCap';
import { SwipeTrailOverlay } from './SwipeTrailOverlay';

interface KeyboardMockupProps {
  layoutMode: LayoutMode;
  finish: KeyboardFinish;
  swipeEnabled: boolean;
  soundEnabled: boolean;
  compactAlign: CompactAlign;
  splitGap: SplitGapSize;
  text: string;
  selectionStart: number;
  onInsertText: (snippet: string) => void;
  onBackspace: () => void;
  onReplaceWordRange: (start: number, end: number, replacement: string) => void;
  onMoveCursor: (delta: number) => void;
  onSwipeWordCommitted?: (word: string) => void;
}

interface KeyRectEntry {
  keyDef: KeyDef;
  rect: { left: number; right: number; top: number; bottom: number; cx: number; cy: number };
}

export const KeyboardMockup: React.FC<KeyboardMockupProps> = ({
  layoutMode,
  finish,
  swipeEnabled,
  soundEnabled,
  compactAlign,
  splitGap,
  text,
  selectionStart,
  onInsertText,
  onBackspace,
  onReplaceWordRange,
  onMoveCursor,
  onSwipeWordCommitted,
}) => {
  const [layer, setLayer] = useState<KeyboardLayer>('letters');
  const [isShift, setIsShift] = useState<boolean>(false);
  const [isCapsLock, setIsCapsLock] = useState<boolean>(false);

  // Active gesture & press states
  const [pressedKeyId, setPressedKeyId] = useState<string | null>(null);
  const [popupKeyId, setPopupKeyId] = useState<string | null>(null);
  const [swipePoints, setSwipePoints] = useState<Point[]>([]);
  const [fadingPoints, setFadingPoints] = useState<Point[]>([]);
  const [isFadingTrail, setIsFadingTrail] = useState<boolean>(false);
  const [hoveredSwipeKeyId, setHoveredSwipeKeyId] = useState<string | null>(null);
  const [liveSwipeChars, setLiveSwipeChars] = useState<string[]>([]);

  // Word candidates & last-committed swipe tracking for tap-to-swap
  const [swipeCandidates, setSwipeCandidates] = useState<string[]>([]);
  const [lastSwipeRange, setLastSwipeRange] = useState<{ start: number; end: number } | null>(null);

  const deckRef = useRef<HTMLDivElement | null>(null);
  const keyElementMapRef = useRef<Map<string, { el: HTMLButtonElement; swipeChar?: string }>>(new Map());
  const allKeyDefsRef = useRef<Map<string, KeyDef>>(new Map());

  const activePointerIdRef = useRef<number | null>(null);
  const gestureStartKeyRef = useRef<KeyDef | null>(null);
  const isSwipingRef = useRef<boolean>(false);
  const pointsRef = useRef<Point[]>([]);
  const cachedRectsRef = useRef<KeyRectEntry[]>([]);
  const cachedSwipeCentersRef = useRef<KeyCenterMap>(new Map());
  const lastShiftTapRef = useRef<number>(0);
  const bkspTimeoutRef = useRef<number | null>(null);
  const bkspIntervalRef = useRef<number | null>(null);
  const fadeTimeoutRef = useRef<number | null>(null);
  const onBackspaceRef = useRef(onBackspace);
  onBackspaceRef.current = onBackspace;

  // Keep a lookup table of currently rendered KeyDefs
  const currentKeyDefs = useMemo(() => {
    const map = new Map<string, KeyDef>();
    const addRows = (rows: KeyDef[][]) => {
      for (const r of rows) for (const k of r) map.set(k.id, k);
    };
    if (layoutMode === 'compact') {
      addRows(COMPACT_ROWS[layer]);
    } else if (layoutMode === 'full') {
      addRows(FULL_ROWS);
    } else {
      for (const row of SPLIT_ROWS[layer]) {
        for (const k of row.left) map.set(k.id, k);
        for (const k of row.right) map.set(k.id, k);
      }
    }
    return map;
  }, [layoutMode, layer]);

  useEffect(() => {
    allKeyDefsRef.current = currentKeyDefs;
  }, [currentKeyDefs]);

  // Reset layer to letters when switching into Full layout (Full has dedicated numbers/symbols)
  useEffect(() => {
    if (layoutMode === 'full') {
      setLayer('letters');
    }
  }, [layoutMode]);

  const registerKeyRef = useCallback(
    (keyId: string, swipeChar: string | undefined, el: HTMLButtonElement | null) => {
      if (el) {
        keyElementMapRef.current.set(keyId, { el, swipeChar });
      } else {
        keyElementMapRef.current.delete(keyId);
      }
    },
    []
  );

  const stopBackspaceRepeat = useCallback(() => {
    if (bkspTimeoutRef.current !== null) {
      window.clearTimeout(bkspTimeoutRef.current);
      bkspTimeoutRef.current = null;
    }
    if (bkspIntervalRef.current !== null) {
      window.clearInterval(bkspIntervalRef.current);
      bkspIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopBackspaceRepeat();
      if (fadeTimeoutRef.current !== null) {
        window.clearTimeout(fadeTimeoutRef.current);
      }
    };
  }, [stopBackspaceRepeat]);

  const measureKeyRects = useCallback(() => {
    const deckEl = deckRef.current;
    if (!deckEl) return;
    const deckBox = deckEl.getBoundingClientRect();

    const entries: KeyRectEntry[] = [];
    const centers: KeyCenterMap = new Map();

    keyElementMapRef.current.forEach(({ el, swipeChar }, keyId) => {
      const def = allKeyDefsRef.current.get(keyId);
      if (!def) return;
      const r = el.getBoundingClientRect();
      const rel = {
        left: r.left - deckBox.left,
        right: r.right - deckBox.left,
        top: r.top - deckBox.top,
        bottom: r.bottom - deckBox.top,
        cx: r.left - deckBox.left + r.width / 2,
        cy: r.top - deckBox.top + r.height / 2,
      };
      entries.push({ keyDef: def, rect: rel });
      if (swipeChar) {
        centers.set(swipeChar, { x: rel.cx, y: rel.cy });
      }
    });

    cachedRectsRef.current = entries;
    cachedSwipeCentersRef.current = centers;
  }, []);

  const hitTestKey = (x: number, y: number): KeyDef | null => {
    for (const entry of cachedRectsRef.current) {
      const { rect, keyDef } = entry;
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
        return keyDef;
      }
    }
    return null;
  };

  // Determine current partial word before cursor for live tap-suggestions
  const currentTapWord = useMemo(() => {
    const before = text.slice(0, selectionStart);
    const match = before.match(/([a-zA-Z]+)$/);
    return match ? match[1] : '';
  }, [text, selectionStart]);

  const displayedCandidates = useMemo(() => {
    if (swipeCandidates.length > 0 && lastSwipeRange) {
      return swipeCandidates;
    }
    return getTapSuggestions(currentTapWord, 3);
  }, [swipeCandidates, lastSwipeRange, currentTapWord]);

  const shouldAutoCapitalize = useCallback(
    (cursorPos: number): boolean => {
      const before = text.slice(0, cursorPos).trimEnd();
      if (before.length === 0) return true;
      return /[.!?]$/.test(before);
    },
    [text]
  );

  const commitKeyTap = useCallback(
    (keyDef: KeyDef) => {
      setLastSwipeRange(null);
      setSwipeCandidates([]);

      switch (keyDef.type) {
        case 'char': {
          const upper = isShift || isCapsLock;
          const out = upper && keyDef.shiftValue ? keyDef.shiftValue : keyDef.value ?? keyDef.label;
          playKeyTapSound(soundEnabled, false);
          onInsertText(out);
          if (isShift && !isCapsLock) {
            setIsShift(false);
          }
          break;
        }
        case 'space':
          playKeyTapSound(soundEnabled, true);
          onInsertText(' ');
          break;
        case 'tab':
          playKeyTapSound(soundEnabled, true);
          onInsertText('  ');
          break;
        case 'enter':
          playKeyTapSound(soundEnabled, true);
          onInsertText('\n');
          break;
        case 'backspace':
          playKeyTapSound(soundEnabled, true);
          onBackspace();
          break;
        case 'shift': {
          playKeyTapSound(soundEnabled, true);
          const now = Date.now();
          if (now - lastShiftTapRef.current < 320) {
            setIsCapsLock((prev) => !prev);
            setIsShift(false);
            lastShiftTapRef.current = 0;
          } else {
            if (isCapsLock) {
              setIsCapsLock(false);
              setIsShift(false);
            } else {
              setIsShift((prev) => !prev);
            }
            lastShiftTapRef.current = now;
          }
          break;
        }
        case 'caps':
          playKeyTapSound(soundEnabled, true);
          setIsCapsLock((prev) => !prev);
          setIsShift(false);
          break;
        case 'layer-numbers':
          playKeyTapSound(soundEnabled, true);
          setLayer('numbers');
          break;
        case 'layer-symbols':
          playKeyTapSound(soundEnabled, true);
          setLayer('symbols');
          break;
        case 'layer-letters':
          playKeyTapSound(soundEnabled, true);
          setLayer('letters');
          break;
        case 'arrow-left':
          playKeyTapSound(soundEnabled, true);
          onMoveCursor(-1);
          break;
        case 'arrow-right':
          playKeyTapSound(soundEnabled, true);
          onMoveCursor(1);
          break;
        case 'modifier-noop':
          playKeyTapSound(soundEnabled, true);
          break;
      }
    },
    [isShift, isCapsLock, soundEnabled, onInsertText, onBackspace, onMoveCursor]
  );

  const commitSwipedWord = useCallback(
    (rawWord: string, candidates: string[]) => {
      const before = text.slice(0, selectionStart);
      const needsLeadingSpace =
        before.length > 0 && !/[\s(\["'\/\-]$/.test(before);

      const capitalizeFirst = isShift || isCapsLock || shouldAutoCapitalize(selectionStart);
      const formattedWord = isCapsLock
        ? rawWord.toUpperCase()
        : capitalizeFirst
        ? rawWord.charAt(0).toUpperCase() + rawWord.slice(1)
        : rawWord;

      const insertion = (needsLeadingSpace ? ' ' : '') + formattedWord;
      const wordStart = selectionStart + (needsLeadingSpace ? 1 : 0);
      const wordEnd = wordStart + formattedWord.length;

      onInsertText(insertion);
      playSwipeCommitSound(soundEnabled);

      const formattedCandidates = candidates.map((c) =>
        isCapsLock
          ? c.toUpperCase()
          : capitalizeFirst
          ? c.charAt(0).toUpperCase() + c.slice(1)
          : c
      );

      setSwipeCandidates(formattedCandidates);
      setLastSwipeRange({ start: wordStart, end: wordEnd });
      if (isShift && !isCapsLock) {
        setIsShift(false);
      }
      onSwipeWordCommitted?.(formattedWord);
    },
    [
      text,
      selectionStart,
      isShift,
      isCapsLock,
      shouldAutoCapitalize,
      onInsertText,
      soundEnabled,
      onSwipeWordCommitted,
    ]
  );

  const handleCandidateClick = (candidate: string) => {
    playKeyTapSound(soundEnabled, false);
    if (lastSwipeRange && swipeCandidates.length > 0) {
      onReplaceWordRange(lastSwipeRange.start, lastSwipeRange.end, candidate);
      setLastSwipeRange({
        start: lastSwipeRange.start,
        end: lastSwipeRange.start + candidate.length,
      });
      return;
    }

    if (currentTapWord.length > 0) {
      const start = selectionStart - currentTapWord.length;
      const matchCase =
        currentTapWord[0] === currentTapWord[0].toUpperCase()
          ? candidate.charAt(0).toUpperCase() + candidate.slice(1)
          : candidate;
      onReplaceWordRange(start, selectionStart, matchCase + ' ');
      return;
    }

    const before = text.slice(0, selectionStart);
    const prefix = before.length > 0 && !/\s$/.test(before) ? ' ' : '';
    onInsertText(prefix + candidate + ' ');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const deckEl = deckRef.current;
    if (!deckEl) return;

    e.preventDefault();
    if (fadeTimeoutRef.current !== null) {
      window.clearTimeout(fadeTimeoutRef.current);
      fadeTimeoutRef.current = null;
    }
    setIsFadingTrail(false);
    setFadingPoints([]);

    measureKeyRects();
    const deckBox = deckEl.getBoundingClientRect();
    const x = e.clientX - deckBox.left;
    const y = e.clientY - deckBox.top;

    const hitKey = hitTestKey(x, y);
    if (!hitKey) return;

    activePointerIdRef.current = e.pointerId;
    deckEl.setPointerCapture(e.pointerId);

    gestureStartKeyRef.current = hitKey;
    setPressedKeyId(hitKey.id);

    if (hitKey.type === 'char') {
      setPopupKeyId(hitKey.id);
    }

    // Start hold-to-repeat for backspace
    if (hitKey.type === 'backspace') {
      stopBackspaceRepeat();
      bkspTimeoutRef.current = window.setTimeout(() => {
        bkspIntervalRef.current = window.setInterval(() => {
          onBackspaceRef.current();
        }, 65);
      }, 420);
    }

    // Initialize swipe tracking if starting on a swipeable letter key
    if (swipeEnabled && layer === 'letters' && hitKey.swipeChar) {
      isSwipingRef.current = false;
      pointsRef.current = [{ x, y, t: performance.now() }];
      setSwipePoints([]);
      setHoveredSwipeKeyId(hitKey.id);
      setLiveSwipeChars([hitKey.swipeChar]);
    } else {
      isSwipingRef.current = false;
      pointsRef.current = [];
      setSwipePoints([]);
      setHoveredSwipeKeyId(null);
      setLiveSwipeChars([]);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const deckEl = deckRef.current;
    const startKey = gestureStartKeyRef.current;
    if (!deckEl || !startKey) return;

    if (!swipeEnabled || layer !== 'letters' || !startKey.swipeChar) {
      return;
    }

    const deckBox = deckEl.getBoundingClientRect();
    const x = Math.max(0, Math.min(deckBox.width, e.clientX - deckBox.left));
    const y = Math.max(0, Math.min(deckBox.height, e.clientY - deckBox.top));

    const prevPts = pointsRef.current;
    const lastPt = prevPts[prevPts.length - 1];
    if (lastPt && Math.hypot(x - lastPt.x, y - lastPt.y) < 3) {
      return;
    }

    const nextPts = [...prevPts, { x, y, t: performance.now() }];
    pointsRef.current = nextPts;

    const hitKey = hitTestKey(x, y);
    const totalLen = getPathLength(nextPts);

    if (!isSwipingRef.current && (totalLen >= 16 || (hitKey && hitKey.id !== startKey.id && hitKey.swipeChar))) {
      isSwipingRef.current = true;
      setPopupKeyId(null);
      setPressedKeyId(null);
    }

    if (isSwipingRef.current) {
      setSwipePoints(nextPts);
      if (hitKey?.swipeChar) {
        setHoveredSwipeKeyId(hitKey.id);
        setLiveSwipeChars((prev) =>
          prev[prev.length - 1] === hitKey.swipeChar ? prev : [...prev, hitKey.swipeChar!]
        );
      } else {
        setHoveredSwipeKeyId(null);
      }
    }
  };

  const finishGesture = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const deckEl = deckRef.current;
    if (deckEl && deckEl.hasPointerCapture(e.pointerId)) {
      deckEl.releasePointerCapture(e.pointerId);
    }

    stopBackspaceRepeat();
    const startKey = gestureStartKeyRef.current;
    const wasSwiping = isSwipingRef.current;
    const collectedPoints = pointsRef.current;

    activePointerIdRef.current = null;
    gestureStartKeyRef.current = null;
    isSwipingRef.current = false;
    pointsRef.current = [];

    setPressedKeyId(null);
    setPopupKeyId(null);
    setHoveredSwipeKeyId(null);
    setLiveSwipeChars([]);

    if (cancelled || !startKey) {
      setSwipePoints([]);
      return;
    }

    if (wasSwiping && collectedPoints.length >= 2) {
      setFadingPoints(collectedPoints);
      setIsFadingTrail(true);
      setSwipePoints([]);
      fadeTimeoutRef.current = window.setTimeout(() => {
        setFadingPoints([]);
        setIsFadingTrail(false);
      }, 220);

      const candidates = decodeSwipePath(collectedPoints, cachedSwipeCentersRef.current, 3);
      if (candidates.length > 0) {
        commitSwipedWord(candidates[0], candidates);
      } else {
        // Fallback: if path stayed tight, tap the starting letter
        commitKeyTap(startKey);
      }
    } else {
      setSwipePoints([]);
      commitKeyTap(startKey);
    }
  };

  const isCeramic = finish === 'ceramic';

  const shellClasses = isCeramic
    ? 'bg-[#E5E8EF] border-[#CFD4DF] shadow-[0_14px_38px_-12px_rgba(17,19,24,0.16)]'
    : 'bg-[#1B1D24] border-[#2C303B] shadow-[0_18px_42px_-12px_rgba(0,0,0,0.55)]';

  const barClasses = isCeramic
    ? 'bg-[#EEF0F5] border-[#D6DBE5] text-slate-800'
    : 'bg-[#22252E] border-[#2E323E] text-slate-100';

  const deckWidthClass =
    layoutMode === 'compact'
      ? 'w-full max-w-[408px]'
      : layoutMode === 'full'
      ? 'w-full max-w-[920px]'
      : 'w-full max-w-[860px]';

  const compactPositionClass =
    layoutMode === 'compact'
      ? compactAlign === 'left'
        ? 'mr-auto'
        : compactAlign === 'right'
        ? 'ml-auto'
        : 'mx-auto'
      : 'mx-auto';

  const splitGapClass =
    splitGap === 'narrow'
      ? 'w-6 sm:w-12'
      : splitGap === 'wide'
      ? 'w-14 sm:w-36'
      : 'w-10 sm:w-24';

  const renderKeyRow = (keys: KeyDef[], rowIdx: number, indentSide?: 'none' | 'both' | 'left' | 'right') => {
    const indentPad =
      indentSide === 'both'
        ? 'px-[5%]'
        : indentSide === 'left'
        ? 'pl-[4%]'
        : indentSide === 'right'
        ? 'pr-[4%]'
        : '';

    return (
      <div key={rowIdx} className={`flex w-full items-center gap-1.5 sm:gap-2 ${indentPad}`}>
        {keys.map((keyDef) => (
          <KeyCap
            key={keyDef.id}
            keyDef={keyDef}
            finish={finish}
            layoutMode={layoutMode}
            isShift={isShift}
            isCapsLock={isCapsLock}
            isActive={pressedKeyId === keyDef.id}
            isSwipeHovered={hoveredSwipeKeyId === keyDef.id}
            showPopup={popupKeyId === keyDef.id}
            registerKeyRef={registerKeyRef}
          />
        ))}
      </div>
    );
  };

  return (
    <div className={`${deckWidthClass} ${compactPositionClass} transition-[max-width] duration-200`}>
      <div
        className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${shellClasses}`}
      >
        {/* Top Prediction & Live Swipe Strip */}
        <div
          className={`flex h-11 items-center justify-between border-b px-2 sm:px-3 ${barClasses}`}
        >
          <div
            className={`grid flex-1 grid-cols-3 divide-x ${
              isCeramic ? 'divide-slate-300/70' : 'divide-slate-700/70'
            }`}
          >
            {displayedCandidates.map((cand, idx) => (
              <button
                key={`${cand}-${idx}`}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleCandidateClick(cand)}
                className={`flex h-9 items-center justify-center truncate px-2 text-[13px] font-medium transition-colors ${
                  idx === 0 && lastSwipeRange
                    ? isCeramic
                      ? 'font-semibold text-blue-600 hover:bg-white/60'
                      : 'font-semibold text-blue-400 hover:bg-white/5'
                    : isCeramic
                    ? 'text-slate-700 hover:bg-white/60'
                    : 'text-slate-200 hover:bg-white/5'
                }`}
              >
                <span className="truncate">{cand}</span>
              </button>
            ))}
          </div>

          {liveSwipeChars.length > 0 && (
            <div
              className={`ml-2 hidden shrink-0 items-center font-mono text-[11px] sm:flex ${
                isCeramic ? 'text-blue-600' : 'text-blue-400'
              }`}
            >
              {liveSwipeChars.slice(-8).join('')}
            </div>
          )}
        </div>

        {/* Interactive Keyboard Deck Surface + SVG Swipe Overlay */}
        <div
          ref={deckRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishGesture(e, false)}
          onPointerCancel={(e) => finishGesture(e, true)}
          className="keyboard-surface relative p-2 sm:p-3"
        >
          <SwipeTrailOverlay
            points={swipePoints}
            fadingPoints={fadingPoints}
            isFading={isFadingTrail}
            finish={finish}
          />

          {layoutMode === 'compact' && (
            <div className="flex flex-col gap-1.5 sm:gap-2">
              {COMPACT_ROWS[layer].map((row, idx) =>
                renderKeyRow(
                  row,
                  idx,
                  layer === 'letters' && idx === 1 ? 'both' : 'none'
                )
              )}
            </div>
          )}

          {layoutMode === 'full' && (
            <div className="flex flex-col gap-1.5 sm:gap-2">
              {FULL_ROWS.map((row, idx) => renderKeyRow(row, idx, 'none'))}
            </div>
          )}

          {layoutMode === 'split' && (
            <div className="flex flex-col gap-1.5 sm:gap-2">
              {SPLIT_ROWS[layer].map((splitRow, idx) => (
                <div key={idx} className="flex w-full items-center">
                  <div className="flex-1">
                    {renderKeyRow(
                      splitRow.left,
                      idx * 2,
                      layer === 'letters' && idx === 1 ? 'left' : 'none'
                    )}
                  </div>

                  {/* Center ergonomic split bridge */}
                  <div
                    aria-hidden="true"
                    className={`flex shrink-0 items-center justify-center transition-[width] duration-200 ${splitGapClass}`}
                  >
                    {idx === 1 && (
                      <div
                        className={`h-8 w-px ${
                          isCeramic ? 'bg-slate-300/80' : 'bg-slate-700/70'
                        }`}
                      />
                    )}
                  </div>

                  <div className="flex-1">
                    {renderKeyRow(
                      splitRow.right,
                      idx * 2 + 1,
                      layer === 'letters' && idx === 1 ? 'right' : 'none'
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
