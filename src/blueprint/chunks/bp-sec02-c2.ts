import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec02:c2' as const;
export const CHUNK_URL = import.meta.url;

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl } = ctx;
  const items = Array.from(sectionEl.querySelectorAll<HTMLElement>('[data-timeline-item]'));
  const telemetryEl = sectionEl.querySelector<HTMLElement>('[data-work-telemetry]');
  const defaultReadout = telemetryEl?.textContent ?? 'ACTIVE :: PROJECTS';
  const cleanups: Array<() => void> = [];
  let pulseTimer: ReturnType<typeof setTimeout> | null = null;

  const setActiveItem = (activeItem: HTMLElement | null) => {
    items.forEach((item) => {
      item.toggleAttribute('data-node-active', item === activeItem);
    });
    if (telemetryEl) {
      telemetryEl.textContent = activeItem
        ? `NODE :: ${(activeItem.dataset.nodeLabel || 'TIMELINE').toUpperCase()}`
        : defaultReadout;
    }
  };

  items.forEach((item) => {
    const onEnter = () => setActiveItem(item);
    const onLeave = () => setActiveItem(null);
    const onFocusOut = (e: FocusEvent) => {
      if (!item.contains(e.relatedTarget as Node | null)) {
        setActiveItem(null);
      }
    };

    item.addEventListener('pointerenter', onEnter);
    item.addEventListener('pointerleave', onLeave);
    item.addEventListener('focusin', onEnter);
    item.addEventListener('focusout', onFocusOut);

    cleanups.push(() => {
      item.removeEventListener('pointerenter', onEnter);
      item.removeEventListener('pointerleave', onLeave);
      item.removeEventListener('focusin', onEnter);
      item.removeEventListener('focusout', onFocusOut);
    });
  });

  const onFocusProject = (e: Event) => {
    const slug = (e as CustomEvent<{ slug?: string }>).detail?.slug;
    if (!slug) return;
    const card = document.getElementById(`project-${slug}`);
    if (!card) return;

    document.querySelectorAll('[data-card-targeted="true"]').forEach((el) => {
      el.removeAttribute('data-card-targeted');
    });
    card.setAttribute('data-card-targeted', 'true');
    if (pulseTimer !== null) clearTimeout(pulseTimer);
    pulseTimer = setTimeout(() => {
      card.removeAttribute('data-card-targeted');
    }, 1600);
  };
  window.addEventListener('work:focus-project', onFocusProject);

  return {
    play: () => {},
    pause: () => {},
    destroy: () => {
      window.removeEventListener('work:focus-project', onFocusProject);
      if (pulseTimer !== null) clearTimeout(pulseTimer);
      cleanups.forEach((fn) => fn());
      setActiveItem(null);
      document.querySelectorAll('[data-card-targeted="true"]').forEach((el) => {
        el.removeAttribute('data-card-targeted');
      });
      if (telemetryEl) telemetryEl.textContent = defaultReadout;
    },
  };
}
