import React from 'react';
import { Point } from '../utils/swipeDecoder';
import { GlassTone, KeyboardFinish } from '../data/keyboardLayouts';

interface SwipeTrailOverlayProps {
  points: Point[];
  fadingPoints: Point[];
  isFading: boolean;
  finish: KeyboardFinish;
  glassTone?: GlassTone;
}

function buildSmoothPath(pts: Point[]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

export const SwipeTrailOverlay: React.FC<SwipeTrailOverlayProps> = ({
  points,
  fadingPoints,
  isFading,
  finish,
  glassTone = 'dark',
}) => {
  const activePts = points.length >= 2 ? points : isFading ? fadingPoints : [];
  if (activePts.length < 2) return null;

  const pathData = buildSmoothPath(activePts);
  const tip = activePts[activePts.length - 1];
  const isLightSurface =
    finish === 'ceramic' || (finish === 'transparent' && glassTone === 'light');
  const strokeColor = isLightSurface ? '#3584E4' : '#62A0EA';
  const glowColor = isLightSurface ? 'rgba(53, 132, 228, 0.24)' : 'rgba(98, 160, 234, 0.28)';

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible transition-opacity duration-200 ${
        isFading && points.length < 2 ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <defs>
        <linearGradient id="swipe-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.35" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Soft outer ribbon halo */}
      <path
        d={pathData}
        fill="none"
        stroke={glowColor}
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Crisp primary gesture stroke */}
      <path
        d={pathData}
        fill="none"
        stroke="url(#swipe-grad)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Active pointer tip indicator */}
      {points.length >= 2 && (
        <g transform={`translate(${tip.x}, ${tip.y})`}>
          <circle r="9" fill={glowColor} />
          <circle r="4" fill={strokeColor} />
        </g>
      )}
    </svg>
  );
};
