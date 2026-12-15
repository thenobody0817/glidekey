import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { GlassTone, KeyboardFinish } from '../data/keyboardLayouts';

interface TextPreviewBarProps {
  text: string;
  selectionStart: number;
  selectionEnd: number;
  finish: KeyboardFinish;
  glassTone?: GlassTone;
  onSetCursorPosition: (pos: number) => void;
}

interface TextSegment {
  value: string;
  start: number;
  end: number;
  isNewline: boolean;
}

function segmentText(text: string): TextSegment[] {
  if (!text) return [];
  const out: TextSegment[] = [];

  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const SegmenterCtor = (
      Intl as unknown as {
        Segmenter: new (
          locale?: string,
          opts?: { granularity: 'grapheme' }
        ) => {
          segment: (
            input: string
          ) => Iterable<{ segment: string; index: number }>;
        };
      }
    ).Segmenter;
    const segmenter = new SegmenterCtor(undefined, { granularity: 'grapheme' });
    for (const part of segmenter.segment(text)) {
      const val = part.segment;
      out.push({
        value: val,
        start: part.index,
        end: part.index + val.length,
        isNewline: val === '\n' || val === '\r\n',
      });
    }
    return out;
  }

  let offset = 0;
  for (const ch of Array.from(text)) {
    out.push({
      value: ch,
      start: offset,
      end: offset + ch.length,
      isNewline: ch === '\n',
    });
    offset += ch.length;
  }
  return out;
}

export const TextPreviewBar: React.FC<TextPreviewBarProps> = ({
  text,
  selectionStart,
  selectionEnd,
  finish,
  glassTone = 'dark',
  onSetCursorPosition,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const caretRef = useRef<HTMLSpanElement | null>(null);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const isTransparent = finish === 'transparent';
  const isLightSurface =
    finish === 'ceramic' || (isTransparent && glassTone === 'light');
  const segments = useMemo(() => segmentText(text), [text]);

  const cursorPos = Math.max(0, Math.min(selectionStart, text.length));
  const selMin = Math.min(selectionStart, selectionEnd);
  const selMax = Math.max(selectionStart, selectionEnd);
  const hasRangeSelection = selMin !== selMax;

  // Keep the blinking caret inside the horizontal preview viewport without scrolling the outer page
  useLayoutEffect(() => {
    const container = scrollRef.current;
    const caret = caretRef.current;
    if (!container || !caret) return;

    const caretX = caret.offsetLeft;
    const pad = 28;
    const viewLeft = container.scrollLeft;
    const viewRight = viewLeft + container.clientWidth;

    if (caretX < viewLeft + pad) {
      container.scrollLeft = Math.max(0, caretX - pad);
    } else if (caretX > viewRight - pad) {
      container.scrollLeft = caretX - container.clientWidth + pad;
    }
  }, [text, cursorPos]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const down = pointerDownPosRef.current;
    pointerDownPosRef.current = null;
    if (!down) return;

    // Ignore horizontal scroll swipes
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) {
      return;
    }

    if (text.length === 0) {
      onSetCursorPosition(0);
      return;
    }

    const targetEl = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      '[data-seg-start]'
    );
    if (targetEl) {
      const start = Number(targetEl.dataset.segStart);
      const end = Number(targetEl.dataset.segEnd);
      const rect = targetEl.getBoundingClientRect();
      const nextPos = e.clientX < rect.left + rect.width / 2 ? start : end;
      onSetCursorPosition(nextPos);
      return;
    }

    // Check if user tapped to the left of text or trailing whitespace after text
    const container = scrollRef.current;
    if (!container) return;
    const firstSegEl = container.querySelector<HTMLElement>('[data-seg-start]');
    if (firstSegEl) {
      const firstRect = firstSegEl.getBoundingClientRect();
      if (e.clientX <= firstRect.left) {
        onSetCursorPosition(0);
        return;
      }
    }
    onSetCursorPosition(text.length);
  };

  const caretNode = (
    <span
      ref={caretRef}
      aria-hidden="true"
      className={`animate-caret-blink inline-block h-[17px] w-[2px] -mx-[1px] shrink-0 align-middle rounded-full ${
        isLightSurface ? 'bg-[#3584E4]' : 'bg-[#62A0EA]'
      }`}
    />
  );

  let caretRendered = false;

  return (
    <div
      role="textbox"
      aria-label="Live typed text preview — tap to move cursor"
      aria-readonly="true"
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      ref={scrollRef}
      className={`no-scrollbar relative flex h-10 w-full cursor-text items-center overflow-x-auto border-b px-3 text-[13.5px] leading-none whitespace-nowrap select-none ${
        isTransparent
          ? isLightSurface
            ? 'border-white/50 bg-white/38 text-[#1E1B29]'
            : 'border-white/15 bg-black/28 text-white'
          : isLightSurface
          ? 'border-[#D8D4D0] bg-white text-[#241F31]'
          : 'border-[#333333] bg-[#181818] text-white'
      }`}
    >
      <div className="flex items-center">
        {segments.length === 0 ? (
          <>
            {caretNode}
            <span
              className={`pointer-events-none ml-1 text-xs ${
                isLightSurface
                  ? isTransparent
                    ? 'text-[#4B4956]'
                    : 'text-[#77767B]'
                  : isTransparent
                  ? 'text-white/65'
                  : 'text-[#9A9996]'
              }`}
            >
              Type or swipe to mirror text here…
            </span>
          </>
        ) : (
          <>
            {segments.map((seg) => {
              const showCaretBefore = !caretRendered && cursorPos <= seg.start;
              if (showCaretBefore) {
                caretRendered = true;
              }
              const isSelected =
                hasRangeSelection && seg.start >= selMin && seg.end <= selMax;

              return (
                <React.Fragment key={seg.start}>
                  {showCaretBefore && caretNode}
                  <span
                    data-seg-start={seg.start}
                    data-seg-end={seg.end}
                    className={`inline-block whitespace-pre ${
                      isSelected
                        ? isLightSurface
                          ? 'bg-[#3584E4]/20 text-[#1C71D8]'
                          : 'bg-[#62A0EA]/30 text-white'
                        : ''
                    }`}
                  >
                    {seg.isNewline ? (
                      <span className="px-0.5 text-[11px] opacity-45">⏎</span>
                    ) : (
                      seg.value
                    )}
                  </span>
                </React.Fragment>
              );
            })}
            {!caretRendered && caretNode}
          </>
        )}
      </div>
    </div>
  );
};
