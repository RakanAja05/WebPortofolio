import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec02:c1' as const;
export const CHUNK_URL = import.meta.url;

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl, stageEl, choreo, reducedMotion } = ctx;
  const hairline = stageEl.querySelector<HTMLElement>('[data-stack-hairline]');

  if (reducedMotion && hairline) {
    hairline.style.setProperty('--progress', '1');
  }

  let currentP = 0;

  const driver = choreo.createScrollDriver({
    reducedMotion,
    onTick: (dt: number) => {
      const targetP = choreo.computeSectionProgress(sectionEl, 'mid');
      currentP = choreo.lerp(currentP, targetP, Math.min(1, dt * 12));
      hairline?.style.setProperty('--progress', currentP.toFixed(3));
      return Math.abs(targetP - currentP) > 0.004;
    },
    onDestroy: () => {
      hairline?.style.setProperty('--progress', '0');
    },
  });

  return {
    play: () => driver.play(),
    pause: () => driver.pause(),
    destroy: () => driver.destroy(),
  };
}
