import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec00:c1' as const;
export const CHUNK_URL = import.meta.url;

const ROLES = ['Backend Developer', 'Software Engineering Student', 'Rakan Hibrizi'] as const;

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl, reducedMotion } = ctx;
  const roleEl = sectionEl.querySelector<HTMLElement>('[data-typing-role]');

  if (!roleEl || reducedMotion) {
    if (roleEl) roleEl.textContent = ROLES[0];
    return {
      play: () => {},
      pause: () => {},
      destroy: () => {
        if (roleEl) roleEl.textContent = ROLES[0];
      },
    };
  }

  let roleIdx = 0;
  let charIdx = ROLES[0].length;
  let deleting = true;
  let playing = false;
  let timerId: ReturnType<typeof setTimeout> | null = null;

  const scheduleNext = (delay: number) => {
    if (timerId !== null) clearTimeout(timerId);
    if (!playing) return;
    timerId = setTimeout(tick, delay);
  };

  const tick = () => {
    if (!playing) return;
    const currentWord = ROLES[roleIdx];

    if (deleting) {
      charIdx = Math.max(0, charIdx - 1);
      roleEl.textContent = currentWord.slice(0, charIdx);
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % ROLES.length;
        scheduleNext(260);
      } else {
        scheduleNext(38);
      }
    } else {
      charIdx = Math.min(currentWord.length, charIdx + 1);
      roleEl.textContent = currentWord.slice(0, charIdx);
      if (charIdx === currentWord.length) {
        deleting = true;
        scheduleNext(1800);
      } else {
        scheduleNext(58);
      }
    }
  };

  return {
    play: () => {
      if (playing) return;
      playing = true;
      scheduleNext(deleting && charIdx === ROLES[roleIdx].length ? 1200 : 120);
    },
    pause: () => {
      playing = false;
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
    },
    destroy: () => {
      playing = false;
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      roleEl.textContent = ROLES[0];
    },
  };
}
