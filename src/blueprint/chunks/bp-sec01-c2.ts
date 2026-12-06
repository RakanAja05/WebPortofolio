import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec01:c2' as const;
export const CHUNK_URL = import.meta.url;

/**
 * Non-essential C2 enhancement for Skills Playground:
 * Adds desktop hover preview elevation and sibling dimming when inspecting a skill.
 * Core drag, project tracing, keyboard selection, and reset live in C1 so Save-Data stays 100% functional.
 */
export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl, reducedMotion } = ctx;
  const cards = Array.from(sectionEl.querySelectorAll<HTMLElement>('.skill-card'));
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!isFinePointer || reducedMotion || cards.length === 0) {
    return { play: () => {}, pause: () => {}, destroy: () => {} };
  }

  const cleanups: Array<() => void> = [];

  const clearHoverState = () => {
    cards.forEach((c) => c.removeAttribute('data-skill-dimmed'));
  };

  cards.forEach((card) => {
    const onEnter = () => {
      const targetProjects = new Set((card.dataset.usedIn || '').split(',').filter(Boolean));
      if (targetProjects.size === 0) return;

      cards.forEach((other) => {
        if (other === card) {
          other.removeAttribute('data-skill-dimmed');
          return;
        }
        const otherProjects = (other.dataset.usedIn || '').split(',').filter(Boolean);
        const sharesProject = otherProjects.some((slug) => targetProjects.has(slug));
        other.toggleAttribute('data-skill-dimmed', !sharesProject);
      });
    };

    const onLeave = () => clearHoverState();

    card.addEventListener('pointerenter', onEnter);
    card.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      card.removeEventListener('pointerenter', onEnter);
      card.removeEventListener('pointerleave', onLeave);
    });
  });

  return {
    play: () => {},
    pause: () => clearHoverState(),
    destroy: () => {
      cleanups.forEach((fn) => fn());
      clearHoverState();
    },
  };
}
