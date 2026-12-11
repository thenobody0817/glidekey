import React from 'react';
import {
  ArrowBigUp,
  ChevronLeft,
  ChevronRight,
  CornerDownLeft,
  Delete,
  ArrowRightToLine,
} from 'lucide-react';
import { KeyDef, KeyboardFinish, LayoutMode } from '../data/keyboardLayouts';

interface KeyCapProps {
  keyDef: KeyDef;
  finish: KeyboardFinish;
  layoutMode: LayoutMode;
  isShift: boolean;
  isCapsLock: boolean;
  isActive: boolean;
  isSwipeHovered: boolean;
  showPopup: boolean;
  registerKeyRef: (keyId: string, swipeChar: string | undefined, el: HTMLButtonElement | null) => void;
}

export const KeyCap: React.FC<KeyCapProps> = ({
  keyDef,
  finish,
  layoutMode,
  isShift,
  isCapsLock,
  isActive,
  isSwipeHovered,
  showPopup,
  registerKeyRef,
}) => {
  const isUpper = isShift || isCapsLock;
  const displayLabel =
    keyDef.type === 'char'
      ? isUpper && keyDef.shiftLabel
        ? keyDef.shiftLabel
        : keyDef.label
      : keyDef.label;

  const isActionKey =
    keyDef.type !== 'char' && keyDef.type !== 'space';

  const isShiftActive =
    (keyDef.type === 'shift' && (isShift || isCapsLock)) ||
    (keyDef.type === 'caps' && isCapsLock);

  const isCeramic = finish === 'ceramic';

  // Surface colors tuned for Ceramic Light vs Obsidian Dark hardware finishes
  let surfaceClass = '';
  if (isSwipeHovered) {
    surfaceClass = isCeramic
      ? 'bg-blue-50 text-blue-700 border-blue-400 shadow-[0_0_14px_rgba(37,99,235,0.28)]'
      : 'bg-[#2A3B5E] text-blue-200 border-blue-400/75 shadow-[0_0_16px_rgba(96,165,250,0.32)]';
  } else if (isShiftActive) {
    surfaceClass = isCeramic
      ? 'bg-slate-900 text-white border-slate-950'
      : 'bg-blue-500 text-white border-blue-400';
  } else if (keyDef.type === 'enter') {
    surfaceClass = isCeramic
      ? 'bg-blue-600 text-white border-blue-700 hover:bg-blue-700'
      : 'bg-blue-600 text-white border-blue-500 hover:bg-blue-500';
  } else if (isActionKey) {
    surfaceClass = isCeramic
      ? 'bg-[#D7DBE3] text-slate-800 border-[#C6CBD6] hover:bg-[#CDD2DC]'
      : 'bg-[#262932] text-slate-200 border-[#1A1C22] hover:bg-[#2F333E]';
  } else {
    surfaceClass = isCeramic
      ? 'bg-white text-slate-900 border-[#D5D8E0] hover:bg-slate-50'
      : 'bg-[#363A45] text-slate-100 border-[#22252D] hover:bg-[#404552]';
  }

  const heightClass =
    layoutMode === 'compact'
      ? 'h-11 sm:h-12'
      : layoutMode === 'full'
      ? 'h-11 sm:h-[46px]'
      : 'h-11 sm:h-12';

  const radiusClass =
    layoutMode === 'compact' ? 'rounded-[7px]' : 'rounded-[8px]';

  const renderIconOrText = () => {
    switch (keyDef.type) {
      case 'shift':
        return (
          <ArrowBigUp
            className="h-[18px] w-[18px]"
            strokeWidth={2}
            fill={isShiftActive ? 'currentColor' : 'none'}
          />
        );
      case 'caps':
        return (
          <span className="flex items-center gap-1.5 text-[11px] font-medium tracking-tight">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isCapsLock
                  ? isCeramic
                    ? 'bg-emerald-400'
                    : 'bg-white'
                  : 'bg-current opacity-25'
              }`}
            />
            Caps
          </span>
        );
      case 'backspace':
        return <Delete className="h-[18px] w-[18px]" strokeWidth={1.9} />;
      case 'enter':
        return <CornerDownLeft className="h-[17px] w-[17px]" strokeWidth={2} />;
      case 'tab':
        return <ArrowRightToLine className="h-4 w-4" strokeWidth={1.9} />;
      case 'arrow-left':
        return <ChevronLeft className="h-4 w-4" strokeWidth={2} />;
      case 'arrow-right':
        return <ChevronRight className="h-4 w-4" strokeWidth={2} />;
      case 'space':
        return (
          <span className="text-[11px] font-medium tracking-wide opacity-45">
            space
          </span>
        );
      default:
        return (
          <span
            className={`leading-none ${
              keyDef.label.length > 2
                ? 'text-[11px] font-semibold tracking-tight'
                : layoutMode === 'compact'
                ? 'text-[17px] font-medium'
                : 'text-[15px] sm:text-[16px] font-medium'
            }`}
          >
            {displayLabel}
          </span>
        );
    }
  };

  return (
    <button
      ref={(el) => registerKeyRef(keyDef.id, keyDef.swipeChar, el)}
      type="button"
      data-key-id={keyDef.id}
      data-pressed={isActive ? 'true' : 'false'}
      aria-label={keyDef.label}
      onMouseDown={(e) => e.preventDefault()}
      style={{ flexGrow: keyDef.width ?? 1, flexBasis: 0 }}
      className={`relative flex items-center justify-center select-none border transition-[transform,background-color,border-color,box-shadow,color] duration-150 focus-visible:outline-2 focus-visible:outline-blue-500 ${heightClass} ${radiusClass} ${surfaceClass} ${
        isSwipeHovered ? 'z-10 scale-[1.04]' : isCeramic ? 'keycap-light' : 'keycap-dark'
      } ${isActive ? 'translate-y-[1px] scale-[0.97]' : ''}`}
    >
      {/* Secondary top-right hint (numbers on Compact/Split or shifted glyph on Full) */}
      {keyDef.subLabel && (
        <span
          className={`pointer-events-none absolute top-1 right-1.5 font-mono text-[9px] leading-none transition-colors duration-150 ${
            isSwipeHovered
              ? isCeramic
                ? 'text-blue-500'
                : 'text-blue-300'
              : 'text-slate-400'
          }`}
        >
          {keyDef.subLabel}
        </span>
      )}

      {layoutMode === 'full' &&
        keyDef.type === 'char' &&
        keyDef.shiftLabel &&
        keyDef.shiftLabel !== keyDef.label.toUpperCase() && (
          <span
            className={`pointer-events-none absolute top-1 left-1.5 font-mono text-[9px] leading-none ${
              isCeramic ? 'text-slate-400' : 'text-slate-400'
            }`}
          >
            {keyDef.shiftLabel}
          </span>
        )}

      {renderIconOrText()}

      {/* Tactile Key Press Magnification Bubble */}
      {showPopup && keyDef.type === 'char' && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-12 left-1/2 z-40 flex h-11 w-10 -translate-x-1/2 items-center justify-center rounded-lg border text-xl font-semibold shadow-lg transition-transform duration-75 ${
            isCeramic
              ? 'border-slate-200 bg-white text-slate-900'
              : 'border-slate-600 bg-[#434856] text-white'
          }`}
        >
          {displayLabel}
        </span>
      )}
    </button>
  );
};
