import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec01:c2' as const;
export const CHUNK_URL = import.meta.url;

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl, stageEl, choreo } = ctx;

  const metaEl = stageEl.querySelector<HTMLElement>('[data-work-meta]');
  const originalMeta = metaEl?.textContent ?? '4 backend case studies';

  const filterBar = stageEl.querySelector<HTMLElement>('[data-filter-bar]');
  const filterBtns = Array.from(stageEl.querySelectorAll<HTMLElement>('[data-filter-value]'));
  const cards = Array.from(sectionEl.querySelectorAll<HTMLElement>('.project-card[data-project-slug]'));
  const cleanups: Array<() => void> = [];

  const applyFilter = (val: string, activeBtn?: HTMLElement) => {
    filterBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.filterValue === val ? 'true' : 'false');
    });
    if (filterBar && activeBtn) {
      choreo.syncSlidingPill(filterBar, activeBtn);
    }

    let visibleCount = 0;
    cards.forEach((card) => {
      const status = card.dataset.projectStatus || 'completed-api';
      const show = val === 'all' || status === val;
      card.hidden = !show;
      if (show) visibleCount++;
    });

    choreo.crossFadeText(
      metaEl,
      val === 'all' ? originalMeta : `${visibleCount} matching case ${visibleCount === 1 ? 'study' : 'studies'}`
    );
  };

  if (filterBar && filterBtns.length > 0) {
    const initialActive =
      filterBtns.find((b) => b.getAttribute('aria-pressed') === 'true') ?? filterBtns[0];
    requestAnimationFrame(() => choreo.syncSlidingPill(filterBar, initialActive));

    filterBtns.forEach((btn) => {
      const onClick = () => applyFilter(btn.dataset.filterValue || 'all', btn);
      btn.addEventListener('click', onClick);
      cleanups.push(() => btn.removeEventListener('click', onClick));
    });

    const onResize = () => {
      const current = filterBtns.find((b) => b.getAttribute('aria-pressed') === 'true');
      if (current) choreo.syncSlidingPill(filterBar, current);
    };
    window.addEventListener('resize', onResize, { passive: true });
    cleanups.push(() => window.removeEventListener('resize', onResize));
  }

  return {
    play: () => {},
    pause: () => {},
    destroy: () => {
      cleanups.forEach((fn) => fn());
      cards.forEach((c) => {
        c.hidden = false;
      });
      if (filterBar) filterBar.removeAttribute('data-slider-ready');
      if (metaEl) metaEl.textContent = originalMeta;
    },
  };
}
