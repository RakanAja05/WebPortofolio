import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec02:c2' as const;
export const CHUNK_URL = import.meta.url;

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl, stageEl, choreo } = ctx;

  const metaEl = stageEl.querySelector<HTMLElement>('[data-stack-meta]');
  const originalMeta = metaEl?.textContent ?? '4 core domains · hover project tags to trace';

  const filterBar = stageEl.querySelector<HTMLElement>('[data-filter-bar]');
  const filterBtns = Array.from(stageEl.querySelectorAll<HTMLElement>('[data-filter-value]'));
  const groups = Array.from(sectionEl.querySelectorAll<HTMLElement>('.stack-group[data-stack-domain]'));
  const cleanups: Array<() => void> = [];

  const applyFilter = (val: string, activeBtn?: HTMLElement) => {
    filterBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.filterValue === val ? 'true' : 'false');
    });
    if (filterBar && activeBtn) {
      choreo.syncSlidingPill(filterBar, activeBtn);
    }

    let visibleItems = 0;
    groups.forEach((g) => {
      const domain = g.dataset.stackDomain || '';
      const show = val === 'all' || domain === val;
      g.hidden = !show;
      if (show) {
        visibleItems += g.querySelectorAll('li').length;
      }
    });

    choreo.crossFadeText(
      metaEl,
      val === 'all' ? originalMeta : `${val} · ${visibleItems} technologies`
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

  // Cross-project tracer when hovering stack badges
  const refLinks = Array.from(sectionEl.querySelectorAll<HTMLAnchorElement>('[data-project-ref]'));
  const stackItems = Array.from(sectionEl.querySelectorAll<HTMLElement>('[data-stack-item]'));

  const highlightSlug = (slug: string | null) => {
    stackItems.forEach((li) => {
      const used = (li.dataset.usedIn || '').split(',').filter(Boolean);
      li.classList.toggle('is-ref-highlighted', Boolean(slug && used.includes(slug)));
    });
    refLinks.forEach((a) => {
      a.classList.toggle('is-ref-active', Boolean(slug && a.dataset.projectRef === slug));
    });
    choreo.crossFadeText(metaEl, slug ? `tracing -> #project-${slug}` : originalMeta);
  };

  refLinks.forEach((link) => {
    const slug = link.dataset.projectRef || '';
    const onEnter = () => highlightSlug(slug);
    const onLeave = () => highlightSlug(null);
    link.addEventListener('pointerenter', onEnter);
    link.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      link.removeEventListener('pointerenter', onEnter);
      link.removeEventListener('pointerleave', onLeave);
    });
  });

  return {
    play: () => {},
    pause: () => {},
    destroy: () => {
      cleanups.forEach((fn) => fn());
      groups.forEach((g) => {
        g.hidden = false;
      });
      highlightSlug(null);
      if (filterBar) filterBar.removeAttribute('data-slider-ready');
      if (metaEl) metaEl.textContent = originalMeta;
    },
  };
}
