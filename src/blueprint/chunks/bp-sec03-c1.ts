import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec03:c1' as const;
export const CHUNK_URL = import.meta.url;

const MONTHS_25 = [
  'NOV 2024',
  'DEC 2024',
  'JAN 2025',
  'FEB 2025',
  'MAR 2025',
  'APR 2025',
  'MAY 2025',
  'JUN 2025',
  'JUL 2025',
  'AUG 2025',
  'SEP 2025',
  'OCT 2025',
  'NOV 2025',
  'DEC 2025',
  'JAN 2026',
  'FEB 2026',
  'MAR 2026',
  'APR 2026',
  'MAY 2026',
  'JUN 2026',
  'JUL 2026',
  'AUG 2026',
  'SEP 2026',
  'OCT 2026',
  'HEAD · NOV 26',
] as const;

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { stageEl, choreo, reducedMotion } = ctx;
  const stickyMeta = stageEl.querySelector<HTMLElement>('[data-sticky-meta]');
  const defaultMeta = '2 orgs · 3 roles';

  const formatTimelinePill = (p: number): string => {
    const idx = Math.min(MONTHS_25.length - 1, Math.round(p * (MONTHS_25.length - 1)));
    return MONTHS_25[idx];
  };

  const getScrollPhaseMeta = (p: number): string => {
    if (p < 0.02) return defaultMeta;
    if (p < 0.44) return 'KOMATIK UGM · Junior Staff';
    if (p < 0.56) return 'GDGoC Backend + KOMATIK';
    if (p < 0.68) return 'KOMATIK Vice Head + GDGoC';
    return 'CURRENT · KOMATIK Vice Head';
  };

  let lastMetaLabel = defaultMeta;

  const syncScrollMeta = (p: number) => {
    const nextLabel = getScrollPhaseMeta(p);
    if (nextLabel !== lastMetaLabel) {
      lastMetaLabel = nextLabel;
      choreo.crossFadeText(stickyMeta, nextLabel);
    }
  };

  if (reducedMotion) {
    choreo.applyStandardTrackScrub(stageEl, 1, 0, formatTimelinePill);
    syncScrollMeta(1);
  }

  let currentP = 0;
  let currentK = 0;

  const driver = choreo.createScrollDriver({
    reducedMotion,
    onTick: (dt: number) => {
      const { progress: targetP, k: targetK } = choreo.computeRunwayProgress(stageEl);
      const diffP = Math.abs(targetP - currentP);
      const diffK = Math.abs(targetK - currentK);

      if (diffP < 0.0005 && diffK < 0.0005) {
        currentP = targetP;
        currentK = targetK;
        choreo.applyStandardTrackScrub(stageEl, currentP, currentK, formatTimelinePill);
        syncScrollMeta(currentP);
        return false; // Zero CPU once settled
      }

      const factor = Math.min(1, dt * 14);
      currentP = choreo.lerp(currentP, targetP, factor);
      currentK = choreo.lerp(currentK, targetK, factor);

      choreo.applyStandardTrackScrub(stageEl, currentP, currentK, formatTimelinePill);
      syncScrollMeta(currentP);

      return true;
    },
    onDestroy: () => {
      choreo.resetStandardTrack(stageEl);
      lastMetaLabel = defaultMeta;
      if (stickyMeta) {
        stickyMeta.textContent = defaultMeta;
      }
    },
  });

  return {
    play: () => driver.play(),
    pause: () => driver.pause(),
    destroy: () => driver.destroy(),
  };
}
