import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec00:c2' as const;
export const CHUNK_URL = import.meta.url;

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl, stageEl, choreo, reducedMotion } = ctx;

  const metaEl = stageEl.querySelector<HTMLElement>('[data-profile-meta]');
  const originalMeta = metaEl?.textContent ?? 'HEAD · UTF-8';
  const canvasGrid = document.querySelector<HTMLElement>('.bp-canvas-grid');

  const lines = Array.from(sectionEl.querySelectorAll<HTMLElement>('.profile-card .line'));
  const cleanups: Array<() => void> = [];

  lines.forEach((lineEl) => {
    const ln = lineEl.dataset.line ?? '0';
    const keyEl = lineEl.querySelector('.key');
    const keyName = keyEl?.textContent?.replace(/"/g, '') || 'block';

    const onEnter = () => {
      lineEl.classList.add('is-line-active');
      choreo.crossFadeText(metaEl, `ln:${ln.padStart(2, '0')} · ${keyName}`);
    };
    const onLeave = () => {
      lineEl.classList.remove('is-line-active');
      choreo.crossFadeText(metaEl, originalMeta);
    };

    lineEl.addEventListener('pointerenter', onEnter);
    lineEl.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      lineEl.classList.remove('is-line-active');
      lineEl.removeEventListener('pointerenter', onEnter);
      lineEl.removeEventListener('pointerleave', onLeave);
    });
  });

  let playing = false;
  let rafPending = false;
  const onScroll = () => {
    if (!playing || reducedMotion || rafPending || !canvasGrid) {
      return;
    }
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      const shift = -Math.round((window.scrollY * 0.14) % 24);
      canvasGrid.style.setProperty('--grid-py', `${shift}px`);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });

  return {
    play: () => {
      playing = true;
    },
    pause: () => {
      playing = false;
    },
    destroy: () => {
      playing = false;
      window.removeEventListener('scroll', onScroll);
      cleanups.forEach((fn) => fn());
      if (metaEl) metaEl.textContent = originalMeta;
      canvasGrid?.style.removeProperty('--grid-py');
    },
  };
}
