import { DICTIONARY } from '../data/dictionary';

export interface Point {
  x: number;
  y: number;
  t?: number;
}

export type KeyCenterMap = Map<string, Point>;

const RESAMPLE_COUNT = 28;

function dist(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

export function getPathLength(points: Point[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += dist(points[i - 1], points[i]);
  }
  return len;
}

function resamplePath(points: Point[], n: number): Point[] {
  if (points.length === 0) return [];
  if (points.length === 1) return Array.from({ length: n }, () => ({ ...points[0] }));

  const totalLen = getPathLength(points);
  if (totalLen < 1e-3) {
    return Array.from({ length: n }, () => ({ ...points[0] }));
  }

  const step = totalLen / (n - 1);
  const resampled: Point[] = [{ x: points[0].x, y: points[0].y }];
  let accumulated = 0;
  let prev = points[0];

  for (let i = 1; i < points.length; i++) {
    let curr = points[i];
    let segLen = dist(prev, curr);

    while (accumulated + segLen >= step && resampled.length < n) {
      const ratio = (step - accumulated) / segLen;
      const nx = prev.x + ratio * (curr.x - prev.x);
      const ny = prev.y + ratio * (curr.y - prev.y);
      const inserted = { x: nx, y: ny };
      resampled.push(inserted);
      prev = inserted;
      segLen = dist(prev, curr);
      accumulated = 0;
    }

    accumulated += segLen;
    prev = curr;
  }

  const last = points[points.length - 1];
  while (resampled.length < n) {
    resampled.push({ x: last.x, y: last.y });
  }

  return resampled;
}

function collapseConsecutiveLetters(word: string): string {
  let out = '';
  for (let i = 0; i < word.length; i++) {
    if (i === 0 || word[i] !== word[i - 1]) {
      out += word[i];
    }
  }
  return out;
}

function estimateKeyUnit(keyCenters: KeyCenterMap): number {
  const q = keyCenters.get('q');
  const w = keyCenters.get('w');
  if (q && w) {
    return Math.max(24, dist(q, w));
  }
  const a = keyCenters.get('a');
  const s = keyCenters.get('s');
  if (a && s) {
    return Math.max(24, dist(a, s));
  }
  return 44;
}

function getNearestKeys(point: Point, keyCenters: KeyCenterMap, count: number): { key: string; d: number }[] {
  const list: { key: string; d: number }[] = [];
  keyCenters.forEach((center, key) => {
    list.push({ key, d: dist(point, center) });
  });
  list.sort((a, b) => a.d - b.d);
  return list.slice(0, count);
}

/**
 * Decodes a swipe path against the actual live key positions of the active keyboard layout
 * (Compact, Full, or Split). Returns up to 3 best matching words.
 */
export function decodeSwipePath(
  rawPoints: Point[],
  keyCenters: KeyCenterMap,
  limit = 3
): string[] {
  if (rawPoints.length < 2 || keyCenters.size < 10) return [];

  const keyUnit = estimateKeyUnit(keyCenters);
  const startPoint = rawPoints[0];
  const endPoint = rawPoints[rawPoints.length - 1];

  const nearestStart = getNearestKeys(startPoint, keyCenters, 4);
  const nearestEnd = getNearestKeys(endPoint, keyCenters, 4);

  const validStarts = new Set(
    nearestStart.filter((k) => k.d <= keyUnit * 1.9).map((k) => k.key)
  );
  const validEnds = new Set(
    nearestEnd.filter((k) => k.d <= keyUnit * 1.9).map((k) => k.key)
  );

  // Fallback to closest 2 if user started/ended slightly on padding
  if (validStarts.size === 0 && nearestStart[0]) validStarts.add(nearestStart[0].key);
  if (validEnds.size === 0 && nearestEnd[0]) validEnds.add(nearestEnd[0].key);

  const userResampled = resamplePath(rawPoints, RESAMPLE_COUNT);
  const userPathLen = getPathLength(rawPoints);

  // Subsample raw path for fast intermediate letter proximity check
  const sampleStep = Math.max(1, Math.floor(rawPoints.length / 24));
  const checkPoints: Point[] = [];
  for (let i = 0; i < rawPoints.length; i += sampleStep) {
    checkPoints.push(rawPoints[i]);
  }
  checkPoints.push(endPoint);

  const scored: { word: string; score: number }[] = [];

  for (const entry of DICTIONARY) {
    const { word, rank } = entry;
    if (word.length < 2) continue;

    const firstChar = word[0];
    const lastChar = word[word.length - 1];
    if (!validStarts.has(firstChar) || !validEnds.has(lastChar)) continue;

    const collapsed = collapseConsecutiveLetters(word);
    const idealPoints: Point[] = [];
    let missingKey = false;
    for (let i = 0; i < collapsed.length; i++) {
      const c = keyCenters.get(collapsed[i]);
      if (!c) {
        missingKey = true;
        break;
      }
      idealPoints.push(c);
    }
    if (missingKey || idealPoints.length === 0) continue;

    const idealLen = getPathLength(idealPoints);
    // Reject absurd length mismatches while still allowing Split gap jumps or fast shortcuts
    if (idealLen > keyUnit * 0.5 && userPathLen < idealLen * 0.38) continue;
    if (userPathLen > keyUnit * 1.5 && idealLen < userPathLen * 0.25 && collapsed.length > 2) continue;

    const idealResampled = resamplePath(idealPoints, RESAMPLE_COUNT);

    let shapeSum = 0;
    for (let i = 0; i < RESAMPLE_COUNT; i++) {
      shapeSum += dist(userResampled[i], idealResampled[i]);
    }
    const shapeCost = shapeSum / RESAMPLE_COUNT / keyUnit;

    const startAnchor = dist(startPoint, idealPoints[0]) / keyUnit;
    const endAnchor = dist(endPoint, idealPoints[idealPoints.length - 1]) / keyUnit;
    const anchorCost = startAnchor + endAnchor;

    // Ensure intermediate letters of the word are reasonably approached by the stroke
    let missPenalty = 0;
    for (let i = 1; i < idealPoints.length - 1; i++) {
      const kp = idealPoints[i];
      let minD = Infinity;
      for (let j = 0; j < checkPoints.length; j++) {
        const d = dist(kp, checkPoints[j]);
        if (d < minD) minD = d;
      }
      const normMin = minD / keyUnit;
      if (normMin > 0.95) {
        missPenalty += (normMin - 0.95) * 0.85;
      }
    }

    // Frequency prior: common words win close geometric ties
    const freqPrior = Math.log10(rank + 8) * 0.16;

    const totalScore = shapeCost * 1.15 + anchorCost * 0.9 + missPenalty + freqPrior;

    if (totalScore < 4.5) {
      scored.push({ word, score: totalScore });
    }
  }

  scored.sort((a, b) => a.score - b.score);

  const results: string[] = [];
  for (const item of scored) {
    if (!results.includes(item.word)) {
      results.push(item.word);
      if (results.length >= limit) break;
    }
  }

  return results;
}

/**
 * Provides prefix-based completions when the user is tap-typing a word.
 */
export function getTapSuggestions(prefix: string, limit = 3): string[] {
  const clean = prefix.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) {
    return ['the', 'hello', 'quick'].slice(0, limit);
  }

  const matches: string[] = [];
  for (const entry of DICTIONARY) {
    if (entry.word.startsWith(clean) && entry.word !== clean) {
      matches.push(entry.word);
      if (matches.length >= limit) break;
    }
  }

  if (matches.length === 0) {
    return [clean];
  }
  return matches;
}
