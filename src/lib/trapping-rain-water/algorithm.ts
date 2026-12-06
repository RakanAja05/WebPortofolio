export const DEFAULT_HEIGHTS: readonly number[] = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1];
export const MIN_ARRAY_LENGTH = 2;
export const MAX_ARRAY_LENGTH = 20;
export const MIN_BAR_HEIGHT = 0;
export const MAX_BAR_HEIGHT = 10;

export const PYTHON_REFERENCE_CODE = `class Solution(object):
    def trap(self, height):
        water = 0
        l = 0
        r = len(height) - 1

        while r > l:
            maxr = r
            maxl = l

            if height[r] < height[l]:
                while r > l and height[r-1] < height[maxr]:
                    beda = height[maxr] - height[r-1]
                    water += beda
                    r -= 1

                r -= 1

            else:
                while r > l and height[l+1] < height[maxl]:
                    beda = height[maxl] - height[l+1]
                    water += beda
                    l += 1

                l += 1

        return water`;

export type StepPhase = 'init' | 'outer-compare' | 'inner-trap' | 'outer-advance' | 'done';
export type ActiveSide = 'left' | 'right' | null;

export interface TrapStep {
  stepIndex: number;
  phase: StepPhase;
  l: number;
  r: number;
  maxl: number | null;
  maxr: number | null;
  activeSide: ActiveSide;
  activeIndex: number | null;
  beda: number | null;
  water: number;
  waterByIndex: number[];
  codeLines: number[];
  title: string;
  description: string;
}

export interface TrapExecutionResult {
  heights: number[];
  totalWater: number;
  steps: TrapStep[];
  summaryExplanation: string;
}

export type ParseHeightsResult = { ok: true; heights: number[] } | { ok: false; error: string };

export type ParseSingleHeightResult = { ok: true; value: number } | { ok: false; error: string };

/**
 * Generates a concise explanation of the final trapped rainwater result
 * matching the per-index water blocks computed by the algorithm.
 */
function buildSummaryExplanation(
  heights: number[],
  waterByIndex: number[],
  totalWater: number
): string {
  if (totalWater === 0) {
    return `No enclosed valleys formed between boundaries across these ${heights.length} bars, so 0 units of rainwater are trapped.`;
  }

  const wetIndices = waterByIndex
    .map((units, idx) => ({ idx, units }))
    .filter((entry) => entry.units > 0);

  const pocketPreview = wetIndices
    .slice(0, 5)
    .map((entry) => `[${entry.idx}]=${entry.units}`)
    .join(', ');
  const suffix = wetIndices.length > 5 ? `, +${wetIndices.length - 5} more` : '';

  return `Accumulated ${totalWater} unit${totalWater === 1 ? '' : 's'} across ${wetIndices.length} index position${wetIndices.length === 1 ? '' : 's'} (${pocketPreview}${suffix}), matching the sum of all blue water blocks.`;
}

/**
 * Executes the exact custom Two Pointers Trapping Rain Water algorithm
 * and records every execution state for step-by-step visualization.
 */
export function executeTrapAlgorithm(heights: readonly number[]): TrapExecutionResult {
  const height = [...heights];
  const steps: TrapStep[] = [];
  const waterByIndex = new Array<number>(height.length).fill(0);

  let water = 0;
  let l = 0;
  let r = height.length - 1;

  const pushStep = (step: Omit<TrapStep, 'stepIndex' | 'waterByIndex'>) => {
    steps.push({
      stepIndex: steps.length,
      ...step,
      waterByIndex: [...waterByIndex],
    });
  };

  pushStep({
    phase: 'init',
    l,
    r,
    maxl: null,
    maxr: null,
    activeSide: null,
    activeIndex: null,
    beda: null,
    water,
    codeLines: [3, 4, 5],
    title: 'INIT',
    description: `Initialize water = 0, l = ${l} (h=${height[l]}), r = ${r} (h=${height[r]}).`,
  });

  while (r > l) {
    const maxr = r;
    const maxl = l;

    if (height[r] < height[l]) {
      pushStep({
        phase: 'outer-compare',
        l,
        r,
        maxl,
        maxr,
        activeSide: 'right',
        activeIndex: r,
        beda: null,
        water,
        codeLines: [7, 8, 9, 11],
        title: 'COMPARE → RIGHT',
        description: `Snapshot maxl = ${maxl} (h=${height[maxl]}), maxr = ${maxr} (h=${height[maxr]}). Since height[r] < height[l] (${height[r]} < ${height[l]}), scan inward from the right using maxr = ${maxr}.`,
      });

      while (r > l && height[r - 1] < height[maxr]) {
        const targetIdx = r - 1;
        const beda = height[maxr] - height[r - 1];
        water += beda;
        waterByIndex[targetIdx] += beda;
        r -= 1;

        pushStep({
          phase: 'inner-trap',
          l,
          r,
          maxl,
          maxr,
          activeSide: 'right',
          activeIndex: targetIdx,
          beda,
          water,
          codeLines: [12, 13, 14, 15],
          title: 'TRAP WATER (RIGHT)',
          description: `height[${targetIdx}] (${height[targetIdx]}) < height[maxr=${maxr}] (${height[maxr]}) → beda = ${height[maxr]} - ${height[targetIdx]} = +${beda} unit${beda === 1 ? '' : 's'} at index ${targetIdx}; r moves to ${r}.`,
        });
      }

      const stopIdx = r - 1;
      const stopReason =
        stopIdx >= 0 && stopIdx < height.length
          ? `height[${stopIdx}] (${height[stopIdx]}) >= height[maxr=${maxr}] (${height[maxr]})`
          : 'r == l';
      r -= 1;

      pushStep({
        phase: 'outer-advance',
        l,
        r,
        maxl,
        maxr,
        activeSide: 'right',
        activeIndex: r,
        beda: null,
        water,
        codeLines: [12, 17],
        title: 'ADVANCE RIGHT',
        description: `Inner scan stops because ${stopReason}. Execute post-loop r -= 1 → r = ${r}.`,
      });
    } else {
      pushStep({
        phase: 'outer-compare',
        l,
        r,
        maxl,
        maxr,
        activeSide: 'left',
        activeIndex: l,
        beda: null,
        water,
        codeLines: [7, 8, 9, 11, 19],
        title: 'COMPARE → LEFT',
        description: `Snapshot maxl = ${maxl} (h=${height[maxl]}), maxr = ${maxr} (h=${height[maxr]}). Since height[r] >= height[l] (${height[r]} >= ${height[l]}), scan inward from the left using maxl = ${maxl}.`,
      });

      while (r > l && height[l + 1] < height[maxl]) {
        const targetIdx = l + 1;
        const beda = height[maxl] - height[l + 1];
        water += beda;
        waterByIndex[targetIdx] += beda;
        l += 1;

        pushStep({
          phase: 'inner-trap',
          l,
          r,
          maxl,
          maxr,
          activeSide: 'left',
          activeIndex: targetIdx,
          beda,
          water,
          codeLines: [20, 21, 22, 23],
          title: 'TRAP WATER (LEFT)',
          description: `height[${targetIdx}] (${height[targetIdx]}) < height[maxl=${maxl}] (${height[maxl]}) → beda = ${height[maxl]} - ${height[targetIdx]} = +${beda} unit${beda === 1 ? '' : 's'} at index ${targetIdx}; l moves to ${l}.`,
        });
      }

      const stopIdx = l + 1;
      const stopReason =
        stopIdx >= 0 && stopIdx < height.length
          ? `height[${stopIdx}] (${height[stopIdx]}) >= height[maxl=${maxl}] (${height[maxl]})`
          : 'r == l';
      l += 1;

      pushStep({
        phase: 'outer-advance',
        l,
        r,
        maxl,
        maxr,
        activeSide: 'left',
        activeIndex: l,
        beda: null,
        water,
        codeLines: [20, 25],
        title: 'ADVANCE LEFT',
        description: `Inner scan stops because ${stopReason}. Execute post-loop l += 1 → l = ${l}.`,
      });
    }
  }

  pushStep({
    phase: 'done',
    l,
    r,
    maxl: null,
    maxr: null,
    activeSide: null,
    activeIndex: l,
    beda: null,
    water,
    codeLines: [7, 27],
    title: 'COMPLETE',
    description: `Pointers meet at index ${l} (r > l is false). Algorithm returns ${water} total unit${water === 1 ? '' : 's'} of trapped rainwater.`,
  });

  return {
    heights: height,
    totalWater: water,
    steps,
    summaryExplanation: buildSummaryExplanation(height, waterByIndex, water),
  };
}

/**
 * Validates and parses comma-separated elevation inputs (2–20 nonnegative integers, 0–10).
 */
export function parseHeightInput(raw: string): ParseHeightsResult {
  let normalized = raw.trim();
  if (normalized.startsWith('[') && normalized.endsWith(']')) {
    normalized = normalized.slice(1, -1).trim();
  }

  if (!normalized) {
    return {
      ok: false,
      error: `Enter ${MIN_ARRAY_LENGTH}–${MAX_ARRAY_LENGTH} comma-separated integers between ${MIN_BAR_HEIGHT} and ${MAX_BAR_HEIGHT}.`,
    };
  }

  const tokens = normalized.split(',').map((token) => token.trim());
  if (tokens.some((token) => token.length === 0)) {
    return {
      ok: false,
      error: 'Remove empty entries or trailing commas between elevation values.',
    };
  }

  const parsed: number[] = [];
  for (const token of tokens) {
    if (!/^\d+$/.test(token)) {
      return {
        ok: false,
        error: `Invalid value "${token}". Only nonnegative integers (${MIN_BAR_HEIGHT}–${MAX_BAR_HEIGHT}) are allowed.`,
      };
    }

    const value = Number(token);
    if (!Number.isSafeInteger(value) || value < MIN_BAR_HEIGHT || value > MAX_BAR_HEIGHT) {
      return {
        ok: false,
        error: `Height "${token}" is out of range. Each bar height must be between ${MIN_BAR_HEIGHT} and ${MAX_BAR_HEIGHT}.`,
      };
    }

    parsed.push(value);
  }

  if (parsed.length < MIN_ARRAY_LENGTH || parsed.length > MAX_ARRAY_LENGTH) {
    return {
      ok: false,
      error: `Provide between ${MIN_ARRAY_LENGTH} and ${MAX_ARRAY_LENGTH} bars (currently ${parsed.length}).`,
    };
  }

  return { ok: true, heights: parsed };
}

/**
 * Validates a single bar height input (0–10 integer) before appending to the elevation map.
 */
export function validateSingleHeight(raw: string): ParseSingleHeightResult {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return {
      ok: false,
      error: `Enter an integer between ${MIN_BAR_HEIGHT} and ${MAX_BAR_HEIGHT} to add a bar.`,
    };
  }

  const value = Number(trimmed);
  if (value < MIN_BAR_HEIGHT || value > MAX_BAR_HEIGHT) {
    return {
      ok: false,
      error: `Bar height must be between ${MIN_BAR_HEIGHT} and ${MAX_BAR_HEIGHT}.`,
    };
  }

  return { ok: true, value };
}
