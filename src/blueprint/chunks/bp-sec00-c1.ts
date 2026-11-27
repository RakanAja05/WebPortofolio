import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec00:c1' as const;
export const CHUNK_URL = import.meta.url;

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl, stageEl, choreo, reducedMotion } = ctx;

  if (reducedMotion) {
    stageEl.style.setProperty('--progress', '1');
  }

  let sweep = 0;
  let sweepDone = false;
  let currentP = 0;

  const driver = choreo.createScrollDriver({
    reducedMotion,
    onTick: (dt: number) => {
      if (!sweepDone) {
        sweep = Math.min(1, sweep + dt / 0.55);
        if (sweep >= 1) sweepDone = true;
      }

      const scrollP = choreo.computeSectionProgress(sectionEl, 'hero');
      const targetP = Math.max(sweep * 0.45, scrollP);
      currentP = choreo.lerp(currentP, targetP, Math.min(1, dt * 12));
      stageEl.style.setProperty('--progress', currentP.toFixed(3));

      return !sweepDone || Math.abs(targetP - currentP) > 0.004;
    },
    onDestroy: () => {
      stageEl.style.setProperty('--progress', '0');
    },
  });

  return {
    play: () => driver.play(),
    pause: () => driver.pause(),
    destroy: () => driver.destroy(),
  };
}
