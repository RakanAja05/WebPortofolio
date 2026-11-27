import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec03:c2' as const;
export const CHUNK_URL = import.meta.url;

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { stageEl, choreo } = ctx;

  // Blinking terminal cursor on ~/organizations $
  const promptRow = stageEl.querySelector<HTMLElement>('[data-sticky-left]');
  const caret = document.createElement('span');
  caret.className = 'bp-caret';
  caret.setAttribute('aria-hidden', 'true');
  promptRow?.appendChild(caret);

  const detailTitle = stageEl.querySelector<HTMLElement>('[data-org-detail-title]');
  const detailFocus = stageEl.querySelector<HTMLElement>('[data-org-detail-focus]');
  const detailDesc = stageEl.querySelector<HTMLElement>('[data-org-detail-desc]');
  const footerRole = stageEl.querySelector<HTMLElement>('[data-footer-role]');

  const rows = Array.from(stageEl.querySelectorAll<HTMLElement>('[data-org-row]'));
  const filterBar = stageEl.querySelector<HTMLElement>('[data-filter-bar]');
  const filterBtns = Array.from(stageEl.querySelectorAll<HTMLElement>('[data-filter-value]'));
  const cleanups: Array<() => void> = [];

  // Hover & click ONLY update role detail strip/footer — never alter playhead or scroll progress
  const selectRole = (row: HTMLElement) => {
    rows.forEach((r) => {
      r.setAttribute('data-selected', r === row ? 'true' : 'false');
    });

    const org = row.dataset.orgName || '';
    const role = row.dataset.orgRole || '';
    const period = row.dataset.orgPeriod || '';
    const focus = row.dataset.orgFocus || '';
    const details = row.dataset.orgDetails || '';

    if (detailTitle) detailTitle.textContent = `${org} · ${role} (${period})`;
    if (detailFocus) detailFocus.textContent = focus;
    if (detailDesc) detailDesc.textContent = details;
    if (footerRole) footerRole.textContent = `Selected: ${role.split(' of ')[0]}`;
  };

  rows.forEach((row) => {
    const onActivate = () => selectRole(row);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectRole(row);
      }
    };

    row.addEventListener('pointerenter', onActivate);
    row.addEventListener('click', onActivate);
    row.addEventListener('keydown', onKeyDown);
    cleanups.push(() => {
      row.removeEventListener('pointerenter', onActivate);
      row.removeEventListener('click', onActivate);
      row.removeEventListener('keydown', onKeyDown);
    });
  });

  // Interactive sliding filter pills (All / KOMATIK UGM / GDGoC UGM)
  const applyFilter = (val: string, activeBtn?: HTMLElement) => {
    filterBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.filterValue === val ? 'true' : 'false');
    });
    if (filterBar && activeBtn) {
      choreo.syncSlidingPill(filterBar, activeBtn);
    }

    let firstVisible: HTMLElement | null = null;
    rows.forEach((row) => {
      const orgKey = row.dataset.orgKey || '';
      const show = val === 'all' || orgKey === val;
      row.hidden = !show;
      if (show && !firstVisible) {
        firstVisible = row;
      }
    });

    if (firstVisible) {
      selectRole(firstVisible);
    }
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
      rows.forEach((r, idx) => {
        r.hidden = false;
        r.setAttribute('data-selected', idx === 0 ? 'true' : 'false');
      });
      if (rows[0]) selectRole(rows[0]);
      if (filterBar) filterBar.removeAttribute('data-slider-ready');
      caret.remove();
    },
  };
}
