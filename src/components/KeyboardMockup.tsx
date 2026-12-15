import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, ArrowUpDown, ChevronDown, Delete, Mic, Move, Scaling, Square, SquareRoundCorner, Wrench } from 'lucide-react';
import {
  COMPACT_ROWS,
  DIMENSION_BOUNDS,
  EMOJI_CATEGORIES,
  FULL_ROWS,
  GlassTone,
  KEY_RADIUS_BOUNDS,
  KEY_SPACING_BOUNDS,
  KeyboardDimensions,
  KeyboardFinish,
  KeyboardLayer,
  KeyDef,
  KeySpacingConfig,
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
import { KeyboardSettingsView } from './KeyboardSettingsView';
import { SwipeTrailOverlay } from './SwipeTrailOverlay';
import { TextPreviewBar } from './TextPreviewBar';

type ResizeEdge = 'left' | 'right' | 'top' | 'bottom';

interface KeyboardMockupProps {
  layoutMode: LayoutMode;
  finish: KeyboardFinish;
  glassTone: GlassTone;
  blurIntensity: number;
  swipeEnabled: boolean;
  soundEnabled: boolean;
  showTextPreviewBar?: boolean;
  showSuggestionBar?: boolean;
  isSettingsOpen: boolean;
  isResizeMode: boolean;
  isRoundnessMode: boolean;
  isSpacingMode: boolean;
  keyRadius: number;
  symmetricalKeys: boolean;
  splitGap: SplitGapSize;
  keySpacing: KeySpacingConfig;
  dimensions: KeyboardDimensions;
  isCustomSized: boolean;
  onResizeChange: (next: KeyboardDimensions) => void;
  onChangeLayoutMode: (mode: LayoutMode) => void;
  onChangeSplitGap: (gap: SplitGapSize) => void;
  onChangeFinish: (finish: KeyboardFinish) => void;
  onChangeGlassTone: (tone: GlassTone) => void;
  onChangeBlurIntensity: (blur: number) => void;
  onChangeKeyRadius: (radius: number) => void;
  onToggleSymmetricalKeys: () => void;
  onChangeKeySpacing: (x: number, y: number) => void;
  onToggleTextPreviewBar: () => void;
  onToggleSuggestionBar: () => void;
  onToggleSwipe: () => void;
  onToggleSound: () => void;
  onToggleRoundnessMode: () => void;
  onStartRoundness: () => void;
  onExitRoundnessMode: () => void;
  onToggleSpacingMode: () => void;
  onStartSpacing: () => void;
  onExitSpacingMode: () => void;
  onToggleResizeMode: () => void;
  onStartResize: () => void;
  onExitResizeMode: () => void;
  onResetSize: () => void;
  onOpenSettings: () => void;
  onCloseSettings: () => void;
  text: string;
  selectionStart: number;
  selectionEnd: number;
  onInsertText: (snippet: string) => void;
  onBackspace: () => void;
  onReplaceWordRange: (start: number, end: number, replacement: string) => void;
  onMoveCursor: (delta: number) => void;
  onSetCursorPosition: (pos: number) => void;
  onSwipeWordCommitted?: (word: string) => void;
  onSystemKey?: (actionOrSym: string) => void;
  onHideKeyboard: () => void;
}

interface KeyRectEntry {
  keyDef: KeyDef;
  rect: { left: number; right: number; top: number; bottom: number; cx: number; cy: number };
}

export const KeyboardMockup: React.FC<KeyboardMockupProps> = ({
  layoutMode,
  finish,
  glassTone,
  blurIntensity,
  swipeEnabled,
  soundEnabled,
  showTextPreviewBar = false,
  showSuggestionBar = true,
  isSettingsOpen,
  isResizeMode,
  isRoundnessMode,
  isSpacingMode,
  keyRadius,
  symmetricalKeys,
  splitGap,
  keySpacing,
  dimensions,
  isCustomSized,
  onResizeChange,
  onChangeLayoutMode,
  onChangeSplitGap,
  onChangeFinish,
  onChangeGlassTone,
  onChangeBlurIntensity,
  onChangeKeyRadius,
  onToggleSymmetricalKeys,
  onChangeKeySpacing,
  onToggleTextPreviewBar,
  onToggleSuggestionBar,
  onToggleSwipe,
  onToggleSound,
  onToggleRoundnessMode,
  onStartRoundness,
  onExitRoundnessMode,
  onToggleSpacingMode,
  onStartSpacing,
  onExitSpacingMode,
  onToggleResizeMode,
  onStartResize,
  onExitResizeMode,
  onResetSize,
  onOpenSettings,
  onCloseSettings,
  text,
  selectionStart,
  selectionEnd,
  onInsertText,
  onBackspace,
  onReplaceWordRange,
  onMoveCursor,
  onSetCursorPosition,
  onSwipeWordCommitted,
  onSystemKey,
  onHideKeyboard,
}) => {
  const [layer, setLayer] = useState<KeyboardLayer>('letters');
  const [previousLayer, setPreviousLayer] = useState<'letters' | 'numbers' | 'symbols'>('letters');
  const [emojiCatId, setEmojiCatId] = useState<string>(EMOJI_CATEGORIES[0].id);
  const [isVoiceActive, setIsVoiceActive] = useState<boolean>(false);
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

  // Resize handle state
  const [activeResizeEdge, setActiveResizeEdge] = useState<ResizeEdge | null>(null);
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const resizeSessionRef = useRef<{
    edge: ResizeEdge;
    pointerId: number;
    startX: number;
    startY: number;
    startW: number;
    startH: number;
    maxAvailWidth: number;
  } | null>(null);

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
    if (layer === 'emoji') return map;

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

  // Reset non-emoji sublayers when switching into Full layout
  useEffect(() => {
    if (layoutMode === 'full' && (layer === 'numbers' || layer === 'symbols')) {
      setLayer('letters');
    }
  }, [layoutMode, layer]);

  const [deckContentSize, setDeckContentSize] = useState<{ width: number; height: number }>({
    width: Math.max(0, dimensions.width - 24),
    height: Math.max(0, dimensions.height - 24),
  });

  useEffect(() => {
    const el = deckRef.current;
    if (!el) return;
    const measure = () => {
      const cs = window.getComputedStyle(el);
      const px = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      const py = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      setDeckContentSize({
        width: Math.max(0, el.clientWidth - px),
        height: Math.max(0, el.clientHeight - py),
      });
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [isSettingsOpen, layoutMode, dimensions.width, dimensions.height]);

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

  // Resize Handle Handlers
  const handleResizePointerDown = (
    edge: ResizeEdge,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();

    const stageWidth = stageWrapperRef.current?.clientWidth ?? 1120;
    const bounds = DIMENSION_BOUNDS[layoutMode];
    const maxAvailWidth = Math.max(bounds.minWidth, Math.min(bounds.maxWidth, stageWidth - 28));

    e.currentTarget.setPointerCapture(e.pointerId);
    resizeSessionRef.current = {
      edge,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startW: Math.min(dimensions.width, maxAvailWidth),
      startH: dimensions.height,
      maxAvailWidth,
    };
    setActiveResizeEdge(edge);
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const sess = resizeSessionRef.current;
    if (!sess || sess.pointerId !== e.pointerId) return;

    const dx = e.clientX - sess.startX;
    const dy = e.clientY - sess.startY;
    const bounds = DIMENSION_BOUNDS[layoutMode];

    let nextW = sess.startW;
    let nextH = sess.startH;

    if (sess.edge === 'right') {
      nextW = sess.startW + dx * 2;
    } else if (sess.edge === 'left') {
      nextW = sess.startW - dx * 2;
    } else if (sess.edge === 'bottom') {
      nextH = sess.startH + dy;
    } else if (sess.edge === 'top') {
      nextH = sess.startH - dy;
    }

    const clampedW = Math.round(
      Math.max(bounds.minWidth, Math.min(sess.maxAvailWidth, nextW))
    );
    const clampedH = Math.round(
      Math.max(bounds.minHeight, Math.min(bounds.maxHeight, nextH))
    );

    onResizeChange({ width: clampedW, height: clampedH });
  };

  const handleResizePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const sess = resizeSessionRef.current;
    if (!sess || sess.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resizeSessionRef.current = null;
    setActiveResizeEdge(null);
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
        case 'emoji':
          playKeyTapSound(soundEnabled, true);
          if (layer === 'emoji') {
            setLayer(previousLayer);
          } else {
            setPreviousLayer(layer);
            setLayer('emoji');
          }
          onSystemKey?.('toggle-emoji');
          break;
        case 'voice':
          playKeyTapSound(soundEnabled, true);
          setIsVoiceActive((prev) => {
            const next = !prev;
            onSystemKey?.(next ? 'voice-input-trigger (listening)' : 'voice-input-trigger (idle)');
            return next;
          });
          break;
        case 'settings':
          playKeyTapSound(soundEnabled, true);
          onSystemKey?.('open-osk-settings');
          onOpenSettings();
          break;
        case 'hide':
          playKeyTapSound(soundEnabled, true);
          onSystemKey?.('hide-osk');
          onHideKeyboard();
          break;
        case 'arrow-left':
          playKeyTapSound(soundEnabled, true);
          onMoveCursor(-1);
          break;
        case 'arrow-right':
          playKeyTapSound(soundEnabled, true);
          onMoveCursor(1);
          break;
        case 'super':
        case 'modifier-noop':
          playKeyTapSound(soundEnabled, true);
          if (keyDef.xkbSym) {
            onSystemKey?.(keyDef.xkbSym);
          }
          break;
      }
    },
    [
      isShift,
      isCapsLock,
      soundEnabled,
      onInsertText,
      onBackspace,
      onMoveCursor,
      onSystemKey,
      onOpenSettings,
      onHideKeyboard,
      layer,
      previousLayer,
    ]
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
    if (layer === 'emoji') return;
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
        commitKeyTap(startKey);
      }
    } else {
      setSwipePoints([]);
      commitKeyTap(startKey);
    }
  };

  const isTransparent = finish === 'transparent';
  const isAdwaitaLight =
    finish === 'ceramic' || (isTransparent && glassTone === 'light');

  const shellClasses = isTransparent
    ? isAdwaitaLight
      ? 'bg-white/56 border-white/65 shadow-[0_18px_46px_-12px_rgba(20,24,38,0.22)]'
      : 'bg-[#161820]/54 border-white/18 shadow-[0_22px_50px_-12px_rgba(0,0,0,0.65)]'
    : isAdwaitaLight
    ? 'bg-[#EBEBEB] border-[#D2D2D2] shadow-[0_14px_38px_-12px_rgba(36,31,49,0.16)]'
    : 'bg-[#1E1E1E] border-[#333333] shadow-[0_18px_42px_-12px_rgba(0,0,0,0.62)]';

  const shellGlassStyle: React.CSSProperties | undefined = isTransparent
    ? {
        backdropFilter: `blur(${blurIntensity}px) saturate(160%)`,
        WebkitBackdropFilter: `blur(${blurIntensity}px) saturate(160%)`,
      }
    : undefined;

  const barClasses = isTransparent
    ? isAdwaitaLight
      ? 'bg-white/40 border-white/45 text-[#1E1B29]'
      : 'bg-black/32 border-white/15 text-white'
    : isAdwaitaLight
    ? 'bg-[#F6F5F4] border-[#D8D4D0] text-[#241F31]'
    : 'bg-[#242424] border-[#333333] text-white';

  const splitGapClass =
    splitGap === 'narrow'
      ? 'w-6 sm:w-12'
      : splitGap === 'wide'
      ? 'w-14 sm:w-36'
      : 'w-10 sm:w-24';

  const symmetricalUnitSize = useMemo(() => {
    if (!symmetricalKeys || layer === 'emoji') return null;
    if (deckContentSize.width <= 0 || deckContentSize.height <= 0) return null;

    const getMaxUnitForRows = (rows: KeyDef[][], availW: number, gapX: number) => {
      let minUnit = Infinity;
      for (const r of rows) {
        const weightSum = r.reduce((acc, k) => acc + (k.width ?? 1), 0);
        const totalGap = Math.max(0, r.length - 1) * gapX;
        const unit = (availW - totalGap) / weightSum;
        if (unit < minUnit) minUnit = unit;
      }
      return minUnit;
    };

    let maxUnitW = Infinity;
    let numRows = 4;

    if (layoutMode === 'compact') {
      const rows = COMPACT_ROWS[layer];
      maxUnitW = getMaxUnitForRows(rows, deckContentSize.width, keySpacing.x);
      numRows = rows.length;
    } else if (layoutMode === 'full') {
      maxUnitW = getMaxUnitForRows(FULL_ROWS, deckContentSize.width, keySpacing.x);
      numRows = FULL_ROWS.length;
    } else {
      const isSm = typeof window !== 'undefined' && window.innerWidth >= 640;
      const splitGapPx =
        splitGap === 'narrow'
          ? isSm
            ? 48
            : 24
          : splitGap === 'wide'
          ? isSm
            ? 144
            : 56
          : isSm
          ? 96
          : 40;
      const availWingW = Math.max(0, (deckContentSize.width - splitGapPx) / 2);
      const wingRows = SPLIT_ROWS[layer].flatMap((sr) => [sr.left, sr.right]);
      maxUnitW = getMaxUnitForRows(wingRows, availWingW, keySpacing.x);
      numRows = SPLIT_ROWS[layer].length;
    }

    const maxUnitH =
      (deckContentSize.height - Math.max(0, numRows - 1) * keySpacing.y) / numRows;

    return Math.max(18, Math.floor(Math.min(maxUnitW, maxUnitH)));
  }, [symmetricalKeys, layer, layoutMode, deckContentSize, keySpacing.x, keySpacing.y, splitGap]);

  const resolvedKeyRadius =
    keyRadius >= KEY_RADIUS_BOUNDS.max ? '9999px' : `${keyRadius}px`;

  const renderKeyRow = (
    keys: KeyDef[],
    rowIdx: number,
    indentSide?: 'none' | 'both' | 'left' | 'right',
    symAlign: 'center' | 'end' | 'start' = 'center'
  ) => {
    const isSymmetrical = symmetricalUnitSize !== null;
    const indentPad = isSymmetrical
      ? ''
      : indentSide === 'both'
      ? 'px-[5%]'
      : indentSide === 'left'
      ? 'pl-[4%]'
      : indentSide === 'right'
      ? 'pr-[4%]'
      : '';

    const rowAlignClass = isSymmetrical
      ? symAlign === 'end'
        ? 'justify-end items-center'
        : symAlign === 'start'
        ? 'justify-start items-center'
        : 'justify-center items-center'
      : 'flex-1 items-stretch';

    return (
      <div
        key={rowIdx}
        style={{ columnGap: `${keySpacing.x}px` }}
        className={`flex w-full ${rowAlignClass} ${indentPad}`}
      >
        {keys.map((keyDef) => (
          <KeyCap
            key={keyDef.id}
            keyDef={keyDef}
            finish={finish}
            glassTone={glassTone}
            layoutMode={layoutMode}
            isShift={isShift}
            isCapsLock={isCapsLock}
            isActive={pressedKeyId === keyDef.id}
            isSwipeHovered={hoveredSwipeKeyId === keyDef.id}
            isVoiceActive={keyDef.type === 'voice' && isVoiceActive}
            isEmojiActive={keyDef.type === 'emoji' && layer === 'emoji'}
            showPopup={popupKeyId === keyDef.id}
            fixedSize={
              isSymmetrical
                ? {
                    width: Math.round((keyDef.width ?? 1) * symmetricalUnitSize),
                    height: symmetricalUnitSize,
                  }
                : null
            }
            registerKeyRef={registerKeyRef}
          />
        ))}
      </div>
    );
  };

  const gripBarClass = (active: boolean) =>
    active
      ? 'bg-[#3584E4]'
      : isAdwaitaLight
      ? 'bg-slate-400/70 group-hover:bg-[#3584E4]'
      : 'bg-slate-500/70 group-hover:bg-[#62A0EA]';

  const activeEmojiCategory =
    EMOJI_CATEGORIES.find((c) => c.id === emojiCatId) ?? EMOJI_CATEGORIES[0];

  return (
    <div ref={stageWrapperRef} className="relative w-full px-3 py-2">
      <div
        style={{ width: `${dimensions.width}px`, maxWidth: '100%' }}
        className={`relative mx-auto ${
          activeResizeEdge ? '' : 'transition-[width] duration-150'
        }`}
      >
        {/* Live Dimension Readout while resizing */}
        {!isSettingsOpen && isResizeMode && activeResizeEdge && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute -top-9 left-1/2 z-40 -translate-x-1/2 rounded-md bg-[#241F31] px-2.5 py-1 font-mono text-[11px] font-medium text-white shadow-md tabular-nums whitespace-nowrap"
          >
            {dimensions.width} × {dimensions.height} px
          </div>
        )}

        {/* Resize Handles (only shown when Resize mode is active and Settings is closed) */}
        {!isSettingsOpen && isResizeMode && (
          <>
            {/* Top Vertical Resize Handle */}
            <div
              role="separator"
              aria-orientation="horizontal"
              aria-label="Resize keyboard height from top edge"
              onPointerDown={(e) => handleResizePointerDown('top', e)}
              onPointerMove={handleResizePointerMove}
              onPointerUp={handleResizePointerUp}
              onPointerCancel={handleResizePointerUp}
              className="group absolute -top-3 left-1/2 z-30 flex h-5 w-24 -translate-x-1/2 cursor-ns-resize touch-none items-center justify-center"
            >
              <span
                className={`h-1 w-12 rounded-full transition-colors ${gripBarClass(
                  activeResizeEdge === 'top'
                )}`}
              />
            </div>

            {/* Bottom Vertical Resize Handle */}
            <div
              role="separator"
              aria-orientation="horizontal"
              aria-label="Resize keyboard height from bottom edge"
              onPointerDown={(e) => handleResizePointerDown('bottom', e)}
              onPointerMove={handleResizePointerMove}
              onPointerUp={handleResizePointerUp}
              onPointerCancel={handleResizePointerUp}
              className="group absolute -bottom-3 left-1/2 z-30 flex h-5 w-24 -translate-x-1/2 cursor-ns-resize touch-none items-center justify-center"
            >
              <span
                className={`h-1 w-12 rounded-full transition-colors ${gripBarClass(
                  activeResizeEdge === 'bottom'
                )}`}
              />
            </div>

            {/* Left Horizontal Resize Handle */}
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize keyboard width from left edge"
              onPointerDown={(e) => handleResizePointerDown('left', e)}
              onPointerMove={handleResizePointerMove}
              onPointerUp={handleResizePointerUp}
              onPointerCancel={handleResizePointerUp}
              className="group absolute top-1/2 -left-3 z-30 flex h-24 w-5 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center"
            >
              <span
                className={`h-12 w-1 rounded-full transition-colors ${gripBarClass(
                  activeResizeEdge === 'left'
                )}`}
              />
            </div>

            {/* Right Horizontal Resize Handle */}
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize keyboard width from right edge"
              onPointerDown={(e) => handleResizePointerDown('right', e)}
              onPointerMove={handleResizePointerMove}
              onPointerUp={handleResizePointerUp}
              onPointerCancel={handleResizePointerUp}
              className="group absolute top-1/2 -right-3 z-30 flex h-24 w-5 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center"
            >
              <span
                className={`h-12 w-1 rounded-full transition-colors ${gripBarClass(
                  activeResizeEdge === 'right'
                )}`}
              />
            </div>
          </>
        )}

        <div
          style={shellGlassStyle}
          className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${shellClasses} ${
            !isSettingsOpen && activeResizeEdge
              ? 'ring-2 ring-[#3584E4]/65'
              : !isSettingsOpen && isResizeMode
              ? 'ring-2 ring-[#3584E4]/35'
              : ''
          }`}
        >
          {isSettingsOpen ? (
            <KeyboardSettingsView
              finish={finish}
              glassTone={glassTone}
              blurIntensity={blurIntensity}
              layoutMode={layoutMode}
              splitGap={splitGap}
              showTextPreviewBar={showTextPreviewBar}
              showSuggestionBar={showSuggestionBar}
              swipeEnabled={swipeEnabled}
              soundEnabled={soundEnabled}
              isResizeMode={isResizeMode}
              isRoundnessMode={isRoundnessMode}
              isSpacingMode={isSpacingMode}
              keyRadius={keyRadius}
              symmetricalKeys={symmetricalKeys}
              keySpacing={keySpacing}
              dimensions={dimensions}
              isCustomSized={isCustomSized}
              bodyHeight={Math.max(dimensions.height, 276)}
              onChangeLayoutMode={onChangeLayoutMode}
              onChangeSplitGap={onChangeSplitGap}
              onChangeFinish={onChangeFinish}
              onChangeGlassTone={onChangeGlassTone}
              onChangeBlurIntensity={onChangeBlurIntensity}
              onToggleTextPreviewBar={onToggleTextPreviewBar}
              onToggleSuggestionBar={onToggleSuggestionBar}
              onToggleSwipe={onToggleSwipe}
              onToggleSound={onToggleSound}
              onToggleRoundnessMode={onToggleRoundnessMode}
              onStartRoundness={onStartRoundness}
              onToggleSpacingMode={onToggleSpacingMode}
              onStartSpacing={onStartSpacing}
              onToggleResizeMode={onToggleResizeMode}
              onStartResize={onStartResize}
              onResetSize={onResetSize}
              onDone={onCloseSettings}
            />
          ) : (
            <>
              {/* Top Bars: Resize Header OR Roundness Slider Header OR (Text Preview + Prediction Strip) */}
              {isResizeMode ? (
                <div
                  className={`flex h-11 items-center justify-between border-b px-3 sm:px-4 ${barClasses}`}
                >
                  <div className="flex items-center gap-2 text-xs">
                    <Scaling className="h-3.5 w-3.5 shrink-0 text-[#3584E4]" />
                    <span className="font-semibold">Resize</span>
                    <span aria-hidden="true" className="opacity-40">
                      ·
                    </span>
                    <span className="font-mono tabular-nums opacity-75">
                      {dimensions.width} × {dimensions.height} px
                    </span>
                  </div>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={onExitResizeMode}
                    className="rounded-lg bg-[#3584E4] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1C71D8] whitespace-nowrap shrink-0"
                  >
                    Done
                  </button>
                </div>
              ) : isRoundnessMode ? (
                <div
                  className={`flex h-11 items-center justify-between gap-2 border-b px-3 sm:px-4 ${barClasses}`}
                >
                  <div className="flex items-center gap-1.5 text-xs shrink-0">
                    <SquareRoundCorner className="h-3.5 w-3.5 shrink-0 text-[#3584E4]" />
                    <span className="hidden font-semibold sm:inline">Roundness</span>
                  </div>
                  <input
                    aria-label="Key corner roundness in pixels"
                    type="range"
                    min={KEY_RADIUS_BOUNDS.min}
                    max={KEY_RADIUS_BOUNDS.max}
                    step={1}
                    value={keyRadius}
                    onChange={(e) => onChangeKeyRadius(Number(e.target.value))}
                    className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[#3584E4]"
                  />
                  <span className="w-10 shrink-0 text-right font-mono text-xs tabular-nums opacity-80">
                    {keyRadius} px
                  </span>
                  <button
                    type="button"
                    aria-pressed={symmetricalKeys}
                    title="Toggle 1:1 symmetrical key aspect ratio"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={onToggleSymmetricalKeys}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      symmetricalKeys
                        ? isAdwaitaLight
                          ? 'border-[#3584E4] bg-[#E5F0FC] text-[#1C71D8]'
                          : 'border-[#62A0EA] bg-[#263C5A] text-[#99C1F1]'
                        : isAdwaitaLight
                        ? 'border-[#CDC7C2] bg-white text-[#3D3846] hover:bg-[#EBEBEB]'
                        : 'border-[#444444] bg-[#363636] text-[#DEDDDA] hover:bg-[#424242]'
                    }`}
                  >
                    <Square className="h-3 w-3 shrink-0" />
                    <span>1:1</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={onExitRoundnessMode}
                    className="rounded-lg bg-[#3584E4] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1C71D8] whitespace-nowrap shrink-0"
                  >
                    Done
                  </button>
                </div>
              ) : isSpacingMode ? (
                <div className={`border-b px-3 py-2 sm:px-4 ${barClasses}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs">
                      <Move className="h-3.5 w-3.5 shrink-0 text-[#3584E4]" />
                      <span className="font-semibold">Key Spacing</span>
                      <span aria-hidden="true" className="opacity-40">
                        ·
                      </span>
                      <span className="font-mono tabular-nums opacity-75">
                        {keySpacing.x} × {keySpacing.y} px
                      </span>
                    </div>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={onExitSpacingMode}
                      className="rounded-lg bg-[#3584E4] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1C71D8] whitespace-nowrap shrink-0"
                    >
                      Done
                    </button>
                  </div>
                  <div
                    className={`mt-2 grid gap-x-4 gap-y-1.5 ${
                      layoutMode === 'compact' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="live-key-gap-x"
                        className="flex w-18 shrink-0 items-center gap-1 text-[11px] font-medium opacity-80"
                      >
                        <ArrowLeftRight className="h-3 w-3 shrink-0 opacity-75" />
                        <span>Horizontal</span>
                      </label>
                      <input
                        id="live-key-gap-x"
                        aria-label="Horizontal key spacing in pixels"
                        type="range"
                        min={KEY_SPACING_BOUNDS.min}
                        max={KEY_SPACING_BOUNDS.max}
                        step={1}
                        value={keySpacing.x}
                        onChange={(e) =>
                          onChangeKeySpacing(Number(e.target.value), keySpacing.y)
                        }
                        className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[#3584E4]"
                      />
                      <span className="w-9 shrink-0 text-right font-mono text-[11px] tabular-nums opacity-80">
                        {keySpacing.x} px
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="live-key-gap-y"
                        className="flex w-18 shrink-0 items-center gap-1 text-[11px] font-medium opacity-80"
                      >
                        <ArrowUpDown className="h-3 w-3 shrink-0 opacity-75" />
                        <span>Vertical</span>
                      </label>
                      <input
                        id="live-key-gap-y"
                        aria-label="Vertical key spacing in pixels"
                        type="range"
                        min={KEY_SPACING_BOUNDS.min}
                        max={KEY_SPACING_BOUNDS.max}
                        step={1}
                        value={keySpacing.y}
                        onChange={(e) =>
                          onChangeKeySpacing(keySpacing.x, Number(e.target.value))
                        }
                        className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[#3584E4]"
                      />
                      <span className="w-9 shrink-0 text-right font-mono text-[11px] tabular-nums opacity-80">
                        {keySpacing.y} px
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {showTextPreviewBar && (
                    <TextPreviewBar
                      text={text}
                      selectionStart={selectionStart}
                      selectionEnd={selectionEnd}
                      finish={finish}
                      glassTone={glassTone}
                      onSetCursorPosition={onSetCursorPosition}
                    />
                  )}
                  {showSuggestionBar && (
                    <div
                      className={`flex h-11 items-center justify-between border-b px-2 sm:px-3 ${barClasses}`}
                    >
                  {isVoiceActive ? (
                    <div className="flex flex-1 items-center justify-between gap-3 px-2">
                      <div className="flex items-center gap-2 text-xs font-medium">
                        <Mic className="h-3.5 w-3.5 text-[#3584E4]" />
                        <span>Voice input placeholder active — ready to bind local STT</span>
                      </div>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setIsVoiceActive(false)}
                        className="rounded-md bg-[#3584E4] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#1C71D8] whitespace-nowrap shrink-0"
                      >
                        Stop
                      </button>
                    </div>
                  ) : (
                    <>
                      <div
                        className={`grid flex-1 grid-cols-3 divide-x ${
                          isTransparent
                            ? isAdwaitaLight
                              ? 'divide-black/10'
                              : 'divide-white/15'
                            : isAdwaitaLight
                            ? 'divide-[#CDC7C2]/70'
                            : 'divide-[#383838]'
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
                                ? isAdwaitaLight
                                  ? 'font-semibold text-[#1C71D8] hover:bg-white/60'
                                  : 'font-semibold text-[#62A0EA] hover:bg-white/5'
                                : isAdwaitaLight
                                ? 'text-[#3D3846] hover:bg-white/60'
                                : 'text-[#DEDDDA] hover:bg-white/5'
                            }`}
                          >
                            <span className="truncate">{cand}</span>
                          </button>
                        ))}
                      </div>

                      {liveSwipeChars.length > 0 && (
                        <div
                          className={`ml-2 hidden shrink-0 items-center font-mono text-[11px] sm:flex ${
                            isAdwaitaLight ? 'text-[#1C71D8]' : 'text-[#62A0EA]'
                          }`}
                        >
                          {liveSwipeChars.slice(-8).join('')}
                        </div>
                      )}
                    </>
                  )}
                </div>
                  )}
                </>
              )}

              {/* Interactive Keyboard Deck Surface + SVG Swipe Overlay */}
              <div
                ref={deckRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={(e) => finishGesture(e, false)}
                onPointerCancel={(e) => finishGesture(e, true)}
                style={
                  {
                    height: `${dimensions.height}px`,
                    '--key-radius': resolvedKeyRadius,
                  } as React.CSSProperties
                }
                className="keyboard-surface relative p-2 sm:p-3"
              >
                {layer === 'emoji' ? (
                  <div className="flex h-full flex-col justify-between gap-2">
                    {/* Emoji Grid */}
                    <div className="grid flex-1 grid-cols-8 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-12">
                      {activeEmojiCategory.emojis.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            playKeyTapSound(soundEnabled, false);
                            onInsertText(em);
                          }}
                          className={`flex min-h-[36px] items-center justify-center rounded-lg text-xl transition-colors ${
                            isTransparent
                              ? isAdwaitaLight
                                ? 'hover:bg-white/65 active:bg-white/40'
                                : 'hover:bg-white/18 active:bg-white/10'
                              : isAdwaitaLight
                              ? 'hover:bg-white active:bg-[#DAD6D2]'
                              : 'hover:bg-[#383838] active:bg-[#2B2B2B]'
                          }`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>

                    {/* Emoji Bottom Controls */}
                    <div className="flex h-10 shrink-0 items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          playKeyTapSound(soundEnabled, true);
                          setLayer(previousLayer);
                        }}
                        className={`h-full rounded-[var(--key-radius,8px)] border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isTransparent
                            ? isAdwaitaLight
                              ? 'border-white/55 bg-[#E0E4EE]/48 text-[#1E1B29] hover:bg-[#E0E4EE]/70'
                              : 'border-white/15 bg-black/32 text-white hover:bg-black/48'
                            : isAdwaitaLight
                            ? 'border-[#C5C0BA] bg-[#DAD6D2] text-[#241F31] hover:bg-[#CFCAC5]'
                            : 'border-[#1F1F1F] bg-[#2B2B2B] text-white hover:bg-[#353535]'
                        }`}
                      >
                        ABC
                      </button>

                      <div className="flex flex-1 items-center justify-center gap-1 overflow-x-auto">
                        {EMOJI_CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => setEmojiCatId(cat.id)}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              emojiCatId === cat.id
                                ? 'bg-[#3584E4] text-white'
                                : isTransparent
                                ? isAdwaitaLight
                                  ? 'text-[#1E1B29] hover:bg-white/60'
                                  : 'text-white/85 hover:bg-white/15'
                                : isAdwaitaLight
                                ? 'text-[#3D3846] hover:bg-white/70'
                                : 'text-[#DEDDDA] hover:bg-[#383838]'
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex h-full items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Backspace"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            playKeyTapSound(soundEnabled, true);
                            onBackspace();
                          }}
                          className={`flex h-full w-11 items-center justify-center rounded-[var(--key-radius,8px)] border transition-colors ${
                            isTransparent
                              ? isAdwaitaLight
                                ? 'border-white/55 bg-[#E0E4EE]/48 text-[#1E1B29] hover:bg-[#E0E4EE]/70'
                                : 'border-white/15 bg-black/32 text-white hover:bg-black/48'
                              : isAdwaitaLight
                              ? 'border-[#C5C0BA] bg-[#DAD6D2] text-[#241F31] hover:bg-[#CFCAC5]'
                              : 'border-[#1F1F1F] bg-[#2B2B2B] text-white hover:bg-[#353535]'
                          }`}
                        >
                          <Delete className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Keyboard settings"
                          title="Open keyboard settings"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            playKeyTapSound(soundEnabled, true);
                            onSystemKey?.('open-osk-settings');
                            onOpenSettings();
                          }}
                          className={`flex h-full w-11 items-center justify-center rounded-[var(--key-radius,8px)] border transition-colors ${
                            isTransparent
                              ? isAdwaitaLight
                                ? 'border-white/55 bg-[#E0E4EE]/48 text-[#1E1B29] hover:bg-[#E0E4EE]/70'
                                : 'border-white/15 bg-black/32 text-white hover:bg-black/48'
                              : isAdwaitaLight
                              ? 'border-[#C5C0BA] bg-[#DAD6D2] text-[#241F31] hover:bg-[#CFCAC5]'
                              : 'border-[#1F1F1F] bg-[#2B2B2B] text-white hover:bg-[#353535]'
                          }`}
                        >
                          <Wrench className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Hide keyboard"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            playKeyTapSound(soundEnabled, true);
                            onHideKeyboard();
                          }}
                          className={`flex h-full w-11 items-center justify-center rounded-[var(--key-radius,8px)] border transition-colors ${
                            isTransparent
                              ? isAdwaitaLight
                                ? 'border-white/55 bg-[#E0E4EE]/48 text-[#1E1B29] hover:bg-[#E0E4EE]/70'
                                : 'border-white/15 bg-black/32 text-white hover:bg-black/48'
                              : isAdwaitaLight
                              ? 'border-[#C5C0BA] bg-[#DAD6D2] text-[#241F31] hover:bg-[#CFCAC5]'
                              : 'border-[#1F1F1F] bg-[#2B2B2B] text-white hover:bg-[#353535]'
                          }`}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <SwipeTrailOverlay
                      points={swipePoints}
                      fadingPoints={fadingPoints}
                      isFading={isFadingTrail}
                      finish={finish}
                      glassTone={glassTone}
                    />

                    {layoutMode === 'compact' && (
                      <div
                        style={{ rowGap: `${keySpacing.y}px` }}
                        className={`flex h-full flex-col ${
                          symmetricalUnitSize !== null ? 'justify-center' : ''
                        }`}
                      >
                        {COMPACT_ROWS[layer].map((row, idx) =>
                          renderKeyRow(
                            row,
                            idx,
                            layer === 'letters' && idx === 1 ? 'both' : 'none',
                            'center'
                          )
                        )}
                      </div>
                    )}

                    {layoutMode === 'full' && (
                      <div
                        style={{ rowGap: `${keySpacing.y}px` }}
                        className={`flex h-full flex-col ${
                          symmetricalUnitSize !== null ? 'justify-center' : ''
                        }`}
                      >
                        {FULL_ROWS.map((row, idx) => renderKeyRow(row, idx, 'none', 'center'))}
                      </div>
                    )}

                    {layoutMode === 'split' && (
                      <div
                        style={{ rowGap: `${keySpacing.y}px` }}
                        className={`flex h-full flex-col ${
                          symmetricalUnitSize !== null ? 'justify-center' : ''
                        }`}
                      >
                        {SPLIT_ROWS[layer].map((splitRow, idx) => (
                          <div
                            key={idx}
                            className={`flex w-full ${
                              symmetricalUnitSize !== null ? 'items-center' : 'flex-1 items-stretch'
                            }`}
                          >
                            <div className="flex flex-1">
                              {renderKeyRow(
                                splitRow.left,
                                idx * 2,
                                layer === 'letters' && idx === 1 ? 'left' : 'none',
                                'end'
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
                                    isAdwaitaLight ? 'bg-[#CDC7C2]' : 'bg-[#383838]'
                                  }`}
                                />
                              )}
                            </div>

                            <div className="flex flex-1">
                              {renderKeyRow(
                                splitRow.right,
                                idx * 2 + 1,
                                layer === 'letters' && idx === 1 ? 'right' : 'none',
                                'start'
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
