import React from 'react';
import {
  ArrowBigUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CornerDownLeft,
  Delete,
  ArrowRightToLine,
  LayoutGrid,
  Mic,
  Smile,
  Wrench,
} from 'lucide-react';
import { GlassTone, KeyDef, KeyboardFinish, LayoutMode } from '../data/keyboardLayouts';

interface KeyCapProps {
  keyDef: KeyDef;
  finish: KeyboardFinish;
  glassTone?: GlassTone;
  layoutMode: LayoutMode;
  isShift: boolean;
  isCapsLock: boolean;
  isActive: boolean;
  isSwipeHovered: boolean;
  isVoiceActive?: boolean;
  isEmojiActive?: boolean;
  showPopup: boolean;
  fixedSize?: { width: number; height: number } | null;
  registerKeyRef: (keyId: string, swipeChar: string | undefined, el: HTMLButtonElement | null) => void;
}

export const KeyCap: React.FC<KeyCapProps> = ({
  keyDef,
  finish,
  glassTone = 'dark',
  layoutMode,
  isShift,
  isCapsLock,
  isActive,
  isSwipeHovered,
  isVoiceActive = false,
  isEmojiActive = false,
  showPopup,
  fixedSize = null,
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

  const isToggleHighlighted =
    (keyDef.type === 'voice' && isVoiceActive) ||
    (keyDef.type === 'emoji' && isEmojiActive);

  const isTransparent = finish === 'transparent';
  const isLightSurface =
    finish === 'ceramic' || (isTransparent && glassTone === 'light');

  // GNOME Adwaita Light, Dark & Transparent Frosted Glass surface palettes
  let surfaceClass = '';
  if (isSwipeHovered) {
    surfaceClass = isTransparent
      ? isLightSurface
        ? 'bg-[#3584E4]/22 text-[#1C71D8] border-[#3584E4] shadow-[0_0_14px_rgba(53,132,228,0.28)]'
        : 'bg-[#62A0EA]/28 text-white border-[#62A0EA]/85 shadow-[0_0_16px_rgba(98,160,234,0.34)]'
      : isLightSurface
      ? 'bg-[#E5F0FC] text-[#1C71D8] border-[#3584E4] shadow-[0_0_14px_rgba(53,132,228,0.28)]'
      : 'bg-[#263C5A] text-[#99C1F1] border-[#62A0EA]/80 shadow-[0_0_16px_rgba(98,160,234,0.34)]';
  } else if (isToggleHighlighted) {
    surfaceClass = isLightSurface
      ? 'bg-[#3584E4] text-white border-[#1C71D8]'
      : 'bg-[#3584E4] text-white border-[#62A0EA]';
  } else if (isShiftActive) {
    surfaceClass = isTransparent
      ? isLightSurface
        ? 'bg-[#241F31]/88 text-white border-[#241F31]/40'
        : 'bg-[#3584E4]/90 text-white border-[#62A0EA]/60'
      : isLightSurface
      ? 'bg-[#241F31] text-white border-[#1A1624]'
      : 'bg-[#3584E4] text-white border-[#62A0EA]';
  } else if (keyDef.type === 'enter') {
    surfaceClass = isTransparent
      ? 'bg-[#3584E4]/88 text-white border-[#62A0EA]/55 hover:bg-[#3584E4]'
      : isLightSurface
      ? 'bg-[#3584E4] text-white border-[#1C71D8] hover:bg-[#1C71D8]'
      : 'bg-[#3584E4] text-white border-[#1C71D8] hover:bg-[#62A0EA]';
  } else if (isActionKey) {
    surfaceClass = isTransparent
      ? isLightSurface
        ? 'bg-[#E0E4EE]/48 text-[#1E1B29] border-white/55 hover:bg-[#E0E4EE]/70'
        : 'bg-black/32 text-white border-white/15 hover:bg-black/48'
      : isLightSurface
      ? 'bg-[#DAD6D2] text-[#241F31] border-[#C5C0BA] hover:bg-[#CFCAC5]'
      : 'bg-[#2B2B2B] text-[#EEEEEC] border-[#1F1F1F] hover:bg-[#353535]';
  } else {
    surfaceClass = isTransparent
      ? isLightSurface
        ? 'bg-white/62 text-[#1E1B29] border-white/70 hover:bg-white/80'
        : 'bg-white/16 text-white border-white/18 hover:bg-white/25'
      : isLightSurface
      ? 'bg-white text-[#241F31] border-[#CDC7C2] hover:bg-[#F6F5F4]'
      : 'bg-[#383838] text-white border-[#242424] hover:bg-[#424242]';
  }

  const radiusClass = 'rounded-[var(--key-radius,8px)]';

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
                  ? isLightSurface
                    ? 'bg-[#3584E4]'
                    : 'bg-white'
                  : 'bg-current opacity-25'
              }`}
            />
            Caps
          </span>
        );
      case 'super':
        return (
          <span className="flex items-center gap-1 text-[11px] font-medium tracking-tight">
            <LayoutGrid className="h-3.5 w-3.5" strokeWidth={2} />
            <span className="hidden sm:inline">Super</span>
          </span>
        );
      case 'emoji':
        return <Smile className="h-[17px] w-[17px]" strokeWidth={1.9} />;
      case 'voice':
        return <Mic className="h-[17px] w-[17px]" strokeWidth={1.9} />;
      case 'settings':
        return <Wrench className="h-[16px] w-[16px]" strokeWidth={1.9} />;
      case 'hide':
        return <ChevronDown className="h-[18px] w-[18px]" strokeWidth={2} />;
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
      data-xkb-sym={keyDef.xkbSym}
      data-gnome-action={keyDef.gnomeAction}
      data-pressed={isActive ? 'true' : 'false'}
      aria-label={keyDef.label}
      title={
        keyDef.type === 'voice'
          ? 'Voice input (placeholder hook)'
          : keyDef.type === 'settings'
          ? 'Open keyboard settings'
          : keyDef.label
      }
      onMouseDown={(e) => e.preventDefault()}
      style={
        fixedSize
          ? {
              width: `${fixedSize.width}px`,
              height: `${fixedSize.height}px`,
              flexShrink: 0,
            }
          : { flexGrow: keyDef.width ?? 1, flexBasis: 0 }
      }
      className={`relative flex ${
        fixedSize ? '' : 'h-full min-h-[22px]'
      } items-center justify-center select-none border transition-[transform,background-color,border-color,box-shadow,color] duration-150 focus-visible:outline-2 focus-visible:outline-[#3584E4] ${radiusClass} ${surfaceClass} ${
        isSwipeHovered ? 'z-10 scale-[1.04]' : isLightSurface ? 'keycap-light' : 'keycap-dark'
      } ${isActive ? 'translate-y-[1px] scale-[0.97]' : ''}`}
    >
      {/* Secondary top-right hint (numbers on Compact/Split or shifted glyph on Full) */}
      {keyDef.subLabel && (
        <span
          className={`pointer-events-none absolute top-1 right-1.5 font-mono text-[9px] leading-none transition-colors duration-150 ${
            isSwipeHovered
              ? isLightSurface
                ? 'text-[#3584E4]'
                : 'text-[#99C1F1]'
              : isLightSurface
              ? isTransparent
                ? 'text-[#4B4956]'
                : 'text-[#77767B]'
              : isTransparent
              ? 'text-white/70'
              : 'text-[#9A9996]'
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
              isLightSurface
                ? isTransparent
                  ? 'text-[#4B4956]'
                  : 'text-[#77767B]'
                : isTransparent
                ? 'text-white/70'
                : 'text-[#9A9996]'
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
            isTransparent
              ? isLightSurface
                ? 'border-white/70 bg-white/90 text-[#1E1B29] backdrop-blur-md'
                : 'border-white/25 bg-[#222530]/90 text-white backdrop-blur-md'
              : isLightSurface
              ? 'border-[#CDC7C2] bg-white text-[#241F31]'
              : 'border-[#4A4A4A] bg-[#454545] text-white'
          }`}
        >
          {displayLabel}
        </span>
      )}
    </button>
  );
};
