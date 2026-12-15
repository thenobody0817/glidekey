import React from 'react';
import { Columns2, Move, RectangleHorizontal, RotateCcw, Scaling, Smartphone, SquareRoundCorner } from 'lucide-react';
import {
  BLUR_INTENSITY_BOUNDS,
  GlassTone,
  KEY_RADIUS_BOUNDS,
  KEY_SPACING_BOUNDS,
  KeyboardDimensions,
  KeyboardFinish,
  KeySpacingConfig,
  LayoutMode,
  SplitGapSize,
} from '../data/keyboardLayouts';

interface KeyboardSettingsViewProps {
  finish: KeyboardFinish;
  glassTone: GlassTone;
  blurIntensity: number;
  layoutMode: LayoutMode;
  splitGap: SplitGapSize;
  showTextPreviewBar: boolean;
  showSuggestionBar: boolean;
  swipeEnabled: boolean;
  soundEnabled: boolean;
  isResizeMode: boolean;
  isRoundnessMode: boolean;
  isSpacingMode: boolean;
  keyRadius: number;
  symmetricalKeys: boolean;
  keySpacing: KeySpacingConfig;
  dimensions: KeyboardDimensions;
  isCustomSized: boolean;
  bodyHeight: number;
  onChangeLayoutMode: (mode: LayoutMode) => void;
  onChangeSplitGap: (gap: SplitGapSize) => void;
  onChangeFinish: (finish: KeyboardFinish) => void;
  onChangeGlassTone: (tone: GlassTone) => void;
  onChangeBlurIntensity: (blur: number) => void;
  onToggleTextPreviewBar: () => void;
  onToggleSuggestionBar: () => void;
  onToggleSwipe: () => void;
  onToggleSound: () => void;
  onToggleRoundnessMode: () => void;
  onStartRoundness: () => void;
  onToggleSpacingMode: () => void;
  onStartSpacing: () => void;
  onToggleResizeMode: () => void;
  onStartResize: () => void;
  onResetSize: () => void;
  onDone: () => void;
}

export const KeyboardSettingsView: React.FC<KeyboardSettingsViewProps> = ({
  finish,
  glassTone,
  blurIntensity,
  layoutMode,
  splitGap,
  showTextPreviewBar,
  showSuggestionBar,
  swipeEnabled,
  soundEnabled,
  isResizeMode,
  isRoundnessMode,
  isSpacingMode,
  keyRadius,
  symmetricalKeys,
  keySpacing,
  dimensions,
  isCustomSized,
  bodyHeight,
  onChangeLayoutMode,
  onChangeSplitGap,
  onChangeFinish,
  onChangeGlassTone,
  onChangeBlurIntensity,
  onToggleTextPreviewBar,
  onToggleSuggestionBar,
  onToggleSwipe,
  onToggleSound,
  onToggleRoundnessMode,
  onStartRoundness,
  onToggleSpacingMode,
  onStartSpacing,
  onToggleResizeMode,
  onStartResize,
  onResetSize,
  onDone,
}) => {
  const isTransparent = finish === 'transparent';
  const isLight = finish === 'ceramic' || (isTransparent && glassTone === 'light');
  const isCustomRadius = keyRadius !== KEY_RADIUS_BOUNDS.default || symmetricalKeys;
  const isCustomSpacing =
    keySpacing.x !== KEY_SPACING_BOUNDS.defaultX || keySpacing.y !== KEY_SPACING_BOUNDS.defaultY;

  const headerClasses = isTransparent
    ? isLight
      ? 'bg-white/42 border-white/45 text-[#1E1B29]'
      : 'bg-black/32 border-white/15 text-white'
    : isLight
    ? 'bg-[#F6F5F4] border-[#D8D4D0] text-[#241F31]'
    : 'bg-[#242424] border-[#333333] text-white';

  const groupClasses = isTransparent
    ? isLight
      ? 'bg-white/55 border-white/60 divide-black/8'
      : 'bg-black/34 border-white/15 divide-white/12'
    : isLight
    ? 'bg-white border-[#D5D1CC] divide-[#EAE7E4]'
    : 'bg-[#2B2B2B] border-[#383838] divide-[#383838]';

  const segTrackClasses = isTransparent
    ? isLight
      ? 'bg-black/8 text-[#3D3846]'
      : 'bg-black/30 text-white/75'
    : isLight
    ? 'bg-[#E3E0DC] text-[#3D3846]'
    : 'bg-[#1E1E1E] text-[#C0BFBC]';

  const segActiveClasses = isTransparent
    ? isLight
      ? 'bg-white/88 text-[#1E1B29] shadow-xs'
      : 'bg-white/22 text-white shadow-xs'
    : isLight
    ? 'bg-white text-[#241F31] shadow-xs'
    : 'bg-[#3D3D3D] text-white shadow-xs';

  const mutedText = isTransparent
    ? isLight
      ? 'text-[#4B4956]'
      : 'text-white/70'
    : isLight
    ? 'text-[#5E5C64]'
    : 'text-[#9A9996]';
  const primaryText = isLight ? (isTransparent ? 'text-[#1E1B29]' : 'text-[#241F31]') : 'text-white';

  const renderSwitch = (
    id: string,
    title: string,
    subtitle: string,
    checked: boolean,
    onToggle: () => void
  ) => (
    <div className="flex items-center justify-between gap-3 px-3 py-2.5">
      <div className="min-w-0">
        <div id={id} className={`text-xs font-medium ${primaryText}`}>
          {title}
        </div>
        <div className={`truncate text-[11px] ${mutedText}`}>{subtitle}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-labelledby={id}
        aria-checked={checked}
        onClick={onToggle}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-[#3584E4]' : isLight ? 'bg-[#C0BCB6]' : 'bg-[#4B4B4B]'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-4.5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="flex flex-col">
      {/* Settings Header */}
      <div
        className={`flex h-11 shrink-0 items-center justify-between border-b px-3 sm:px-4 ${headerClasses}`}
      >
        <span className="text-xs font-semibold tracking-tight sm:text-[13px]">
          Keyboard Settings
        </span>
        <button
          type="button"
          onClick={onDone}
          className="rounded-lg bg-[#3584E4] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1C71D8] whitespace-nowrap shrink-0"
        >
          Done
        </button>
      </div>

      {/* Scrollable In-Deck Settings Body */}
      <div
        style={{ height: `${bodyHeight}px` }}
        className="overflow-y-auto p-2.5 sm:p-3.5"
      >
        <div
          className={`grid gap-2.5 ${
            layoutMode === 'compact' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
          }`}
        >
          {/* Left Group: Layout, Contextual Alignment/Gap, Theme & Size */}
          <div className={`divide-y rounded-xl border ${groupClasses}`}>
            {/* Layout Mode Switcher */}
            <div className="space-y-1.5 px-3 py-2.5">
              <div className={`text-xs font-medium ${primaryText}`}>Layout</div>
              <div
                role="tablist"
                aria-label="Keyboard layout mode"
                className={`grid grid-cols-3 gap-1 rounded-lg p-1 ${segTrackClasses}`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={layoutMode === 'compact'}
                  onClick={() => onChangeLayoutMode('compact')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    layoutMode === 'compact' ? segActiveClasses : 'hover:opacity-80'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5 shrink-0" />
                  <span>Compact</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={layoutMode === 'full'}
                  onClick={() => onChangeLayoutMode('full')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    layoutMode === 'full' ? segActiveClasses : 'hover:opacity-80'
                  }`}
                >
                  <RectangleHorizontal className="h-3.5 w-3.5 shrink-0" />
                  <span>Full</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={layoutMode === 'split'}
                  onClick={() => onChangeLayoutMode('split')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    layoutMode === 'split' ? segActiveClasses : 'hover:opacity-80'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Split</span>
                </button>
              </div>
            </div>

            {layoutMode === 'split' && (
              <div className="space-y-1.5 px-3 py-2.5">
                <div className={`text-xs font-medium ${primaryText}`}>
                  Split Gap
                </div>
                <div className={`grid grid-cols-3 gap-1 rounded-lg p-1 ${segTrackClasses}`}>
                  {(['narrow', 'standard', 'wide'] as SplitGapSize[]).map((gap) => (
                    <button
                      key={gap}
                      type="button"
                      onClick={() => onChangeSplitGap(gap)}
                      className={`rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
                        splitGap === gap ? segActiveClasses : 'hover:opacity-80'
                      }`}
                    >
                      {gap}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Theme Finish */}
            <div className="space-y-1.5 px-3 py-2.5">
              <div className={`text-xs font-medium ${primaryText}`}>
                Theme Finish
              </div>
              <div className={`grid grid-cols-3 gap-1 rounded-lg p-1 ${segTrackClasses}`}>
                <button
                  type="button"
                  onClick={() => onChangeFinish('ceramic')}
                  className={`rounded-md px-1 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap sm:text-xs ${
                    finish === 'ceramic' ? segActiveClasses : 'hover:opacity-80'
                  }`}
                >
                  Adwaita Light
                </button>
                <button
                  type="button"
                  onClick={() => onChangeFinish('obsidian')}
                  className={`rounded-md px-1 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap sm:text-xs ${
                    finish === 'obsidian' ? segActiveClasses : 'hover:opacity-80'
                  }`}
                >
                  GNOME Dark
                </button>
                <button
                  type="button"
                  onClick={() => onChangeFinish('transparent')}
                  className={`rounded-md px-1 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap sm:text-xs ${
                    finish === 'transparent' ? segActiveClasses : 'hover:opacity-80'
                  }`}
                >
                  Transparent
                </button>
              </div>
            </div>

            {isTransparent && (
              <>
                <div className="space-y-1.5 px-3 py-2.5">
                  <div className={`text-xs font-medium ${primaryText}`}>
                    Glass Tone
                  </div>
                  <div className={`grid grid-cols-2 gap-1 rounded-lg p-1 ${segTrackClasses}`}>
                    <button
                      type="button"
                      onClick={() => onChangeGlassTone('light')}
                      className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        glassTone === 'light' ? segActiveClasses : 'hover:opacity-80'
                      }`}
                    >
                      Light Glass
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeGlassTone('dark')}
                      className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        glassTone === 'dark' ? segActiveClasses : 'hover:opacity-80'
                      }`}
                    >
                      Dark Glass
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="in-deck-blur-intensity"
                      className={`text-xs font-medium ${primaryText}`}
                    >
                      Blur Intensity
                    </label>
                    <span className={`font-mono text-[11px] tabular-nums ${mutedText}`}>
                      {blurIntensity} px
                    </span>
                  </div>
                  <input
                    id="in-deck-blur-intensity"
                    type="range"
                    min={BLUR_INTENSITY_BOUNDS.min}
                    max={BLUR_INTENSITY_BOUNDS.max}
                    step={1}
                    value={blurIntensity}
                    onChange={(e) => onChangeBlurIntensity(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-[#3584E4]"
                  />
                </div>
              </>
            )}
          </div>

          {/* Right Group: Input Behavior Toggles & Size Reset */}
          <div className={`divide-y rounded-xl border ${groupClasses}`}>
            {renderSwitch(
              'in-deck-text-preview',
              'Text Preview Bar',
              'Mirror typed field above suggestions',
              showTextPreviewBar,
              onToggleTextPreviewBar
            )}
            {renderSwitch(
              'in-deck-suggestion-bar',
              'Suggestion Bar',
              'Word predictions & voice strip',
              showSuggestionBar,
              onToggleSuggestionBar
            )}
            {renderSwitch(
              'in-deck-swipe',
              'Swipe Typing',
              'Gesture trail & word decoding',
              swipeEnabled,
              onToggleSwipe
            )}
            {renderSwitch(
              'in-deck-audio',
              'Key Audio',
              'Tactile tap & swipe sound',
              soundEnabled,
              onToggleSound
            )}

            {/* Key Roundness Toggle + Adjust */}
            <div className="flex items-center justify-between gap-2 px-3 py-2.5">
              <div className="min-w-0">
                <div id="in-deck-roundness" className={`text-xs font-medium ${primaryText}`}>
                  Key Roundness
                </div>
                <div className={`truncate text-[11px] ${mutedText}`}>
                  {isCustomRadius && !isRoundnessMode
                    ? `${keyRadius} px${symmetricalKeys ? ' · 1:1' : ''} custom — toggle off to reset`
                    : `${keyRadius} px${symmetricalKeys ? ' · 1:1 symmetrical' : ' · Rectangle to pill'}`}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {isCustomRadius && (
                  <button
                    type="button"
                    onClick={onStartRoundness}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isLight
                        ? 'border-[#3584E4]/40 bg-[#E5F0FC] text-[#1C71D8] hover:bg-[#D5E6FA]'
                        : 'border-[#62A0EA]/40 bg-[#263C5A] text-[#99C1F1] hover:bg-[#2F4A6F]'
                    }`}
                  >
                    <SquareRoundCorner className="h-3 w-3" />
                    Adjust
                  </button>
                )}
                <button
                  type="button"
                  role="switch"
                  aria-labelledby="in-deck-roundness"
                  aria-checked={isRoundnessMode || isCustomRadius}
                  onClick={onToggleRoundnessMode}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                    isRoundnessMode || isCustomRadius
                      ? 'bg-[#3584E4]'
                      : isLight
                      ? 'bg-[#C0BCB6]'
                      : 'bg-[#4B4B4B]'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      isRoundnessMode || isCustomRadius ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Key Spacing Toggle + Adjust */}
            <div className="flex items-center justify-between gap-2 px-3 py-2.5">
              <div className="min-w-0">
                <div id="in-deck-spacing" className={`text-xs font-medium ${primaryText}`}>
                  Key Spacing
                </div>
                <div className={`truncate text-[11px] ${mutedText}`}>
                  {isCustomSpacing && !isSpacingMode
                    ? `${keySpacing.x} × ${keySpacing.y} px custom — toggle off to reset`
                    : `${keySpacing.x} × ${keySpacing.y} px · Horizontal & vertical`}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {isCustomSpacing && (
                  <button
                    type="button"
                    onClick={onStartSpacing}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isLight
                        ? 'border-[#3584E4]/40 bg-[#E5F0FC] text-[#1C71D8] hover:bg-[#D5E6FA]'
                        : 'border-[#62A0EA]/40 bg-[#263C5A] text-[#99C1F1] hover:bg-[#2F4A6F]'
                    }`}
                  >
                    <Move className="h-3 w-3" />
                    Adjust
                  </button>
                )}
                <button
                  type="button"
                  role="switch"
                  aria-labelledby="in-deck-spacing"
                  aria-checked={isSpacingMode || isCustomSpacing}
                  onClick={onToggleSpacingMode}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                    isSpacingMode || isCustomSpacing
                      ? 'bg-[#3584E4]'
                      : isLight
                      ? 'bg-[#C0BCB6]'
                      : 'bg-[#4B4B4B]'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      isSpacingMode || isCustomSpacing ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {renderSwitch(
              'in-deck-resize',
              'Resize',
              isCustomSized && !isResizeMode
                ? 'Custom size active — toggle off to reset'
                : 'Show edge handles to adjust size',
              isResizeMode || isCustomSized,
              onToggleResizeMode
            )}

            {/* Dimensions, Adjust & Reset Size */}
            <div className="flex items-center justify-between gap-2 px-3 py-2.5">
              <div>
                <div className={`text-xs font-medium ${primaryText}`}>
                  Dimensions
                </div>
                <div className={`font-mono text-[11px] tabular-nums ${mutedText}`}>
                  {dimensions.width} × {dimensions.height} px
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {isCustomSized && (
                  <button
                    type="button"
                    onClick={onStartResize}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isLight
                        ? 'border-[#3584E4]/40 bg-[#E5F0FC] text-[#1C71D8] hover:bg-[#D5E6FA]'
                        : 'border-[#62A0EA]/40 bg-[#263C5A] text-[#99C1F1] hover:bg-[#2F4A6F]'
                    }`}
                  >
                    <Scaling className="h-3 w-3" />
                    Adjust
                  </button>
                )}
                <button
                  type="button"
                  disabled={!isCustomSized}
                  onClick={onResetSize}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isCustomSized
                      ? isLight
                        ? 'border-[#CDC7C2] bg-[#F6F5F4] text-[#241F31] hover:bg-[#EBEBEB]'
                        : 'border-[#444444] bg-[#363636] text-white hover:bg-[#424242]'
                      : isLight
                      ? 'cursor-not-allowed border-[#E5E2DE] text-[#9A9996] opacity-60'
                      : 'cursor-not-allowed border-[#333333] text-[#6E6D6A] opacity-60'
                  }`}
                >
                  <RotateCcw className="h-3 w-3" />
                  {isCustomSized ? 'Reset' : 'Reset Size'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
