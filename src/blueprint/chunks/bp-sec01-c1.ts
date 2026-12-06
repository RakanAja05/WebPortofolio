import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec01:c1' as const;
export const CHUNK_URL = import.meta.url;

interface Offset {
  dx: number;
  dy: number;
}

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl, stageEl, layerEl, reducedMotion } = ctx;
  const playground = sectionEl.querySelector<HTMLElement>('[data-skills-playground]');
  const cards = Array.from(sectionEl.querySelectorAll<HTMLElement>('.skill-card'));

  if (!playground || cards.length === 0) {
    return { play: () => {}, pause: () => {}, destroy: () => {} };
  }

  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const canDrag = () => finePointerQuery.matches;

  const offsets = new Map<HTMLElement, Offset>();
  cards.forEach((c) => offsets.set(c, { dx: 0, dy: 0 }));

  // Core Inspector Bar mounted in C1 so project tracing & Reset remain functional in Save-Data Mode
  layerEl.hidden = false;
  layerEl.removeAttribute('aria-hidden');
  layerEl.className = 'skills-inspector-bar';

  const statusText = document.createElement('span');
  statusText.className = 'skills-inspector-label';
  statusText.textContent = 'Select a skill card to inspect projects';

  const refsWrap = document.createElement('div');
  refsWrap.className = 'skills-inspector-refs';

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'skills-reset-btn';
  resetBtn.textContent = 'Reset layout ↺';
  resetBtn.hidden = !canDrag();

  layerEl.replaceChildren(statusText, refsWrap, resetBtn);

  let topZ = 10;
  const cleanups: Array<() => void> = [];

  const clampAndApply = (card: HTMLElement, rawDx: number, rawDy: number): Offset => {
    const pad = 8;
    const minDx = pad - card.offsetLeft;
    const maxDx = Math.max(
      minDx,
      playground.clientWidth - pad - (card.offsetLeft + card.offsetWidth)
    );
    const minDy = pad - card.offsetTop;
    const bottomBound =
      !layerEl.hidden && layerEl.offsetTop > pad
        ? layerEl.offsetTop - pad
        : playground.clientHeight - pad;
    const maxDy = Math.max(minDy, bottomBound - (card.offsetTop + card.offsetHeight));

    const dx = Math.min(maxDx, Math.max(minDx, rawDx));
    const dy = Math.min(maxDy, Math.max(minDy, rawDy));
    offsets.set(card, { dx, dy });
    card.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    return { dx, dy };
  };

  const showSkillRefs = (card: HTMLElement) => {
    const name = card.dataset.skillName || card.dataset.skillId || 'Skill';
    const used = (card.dataset.usedIn || '').split(',').filter(Boolean);

    cards.forEach((c) => {
      const selected = c === card;
      c.toggleAttribute('data-skill-selected', selected);
      c.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });

    statusText.textContent = `${name} · used in:`;
    refsWrap.replaceChildren();

    used.forEach((slug) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'skills-ref-pill';
      btn.textContent = `#${slug}`;
      btn.addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('work:focus-project', { detail: { slug } }));
        const target = document.getElementById(`project-${slug}`);
        if (target) {
          target.scrollIntoView({
            behavior: reducedMotion ? 'auto' : 'smooth',
            block: 'center',
          });
        }
      });
      refsWrap.appendChild(btn);
    });
  };

  const resetAll = () => {
    cards.forEach((card) => {
      offsets.set(card, { dx: 0, dy: 0 });
      card.style.transform = '';
      card.style.zIndex = '';
      card.removeAttribute('data-dragging');
      card.removeAttribute('data-skill-selected');
      card.setAttribute('aria-pressed', 'false');
    });
    topZ = 10;
    statusText.textContent = 'Layout reset · select a skill card';
    refsWrap.replaceChildren();
  };

  cards.forEach((card) => {
    card.setAttribute('aria-pressed', 'false');

    let activePointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let baseDx = 0;
    let baseDy = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      showSkillRefs(card);

      // Only enable pointer dragging on fine-pointer desktop devices so mobile scroll is never hijacked
      if (!canDrag() || e.pointerType === 'touch') return;

      topZ += 1;
      card.style.zIndex = String(topZ);
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      const current = offsets.get(card) ?? { dx: 0, dy: 0 };
      baseDx = current.dx;
      baseDy = current.dy;
      card.setAttribute('data-dragging', 'true');
      card.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;
      clampAndApply(card, baseDx + (e.clientX - startX), baseDy + (e.clientY - startY));
    };

    const endDrag = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      card.removeAttribute('data-dragging');
      if (card.hasPointerCapture(e.pointerId)) {
        card.releasePointerCapture(e.pointerId);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showSkillRefs(card);
      }
    };

    const onFocus = () => showSkillRefs(card);

    card.addEventListener('pointerdown', onPointerDown);
    card.addEventListener('pointermove', onPointerMove);
    card.addEventListener('pointerup', endDrag);
    card.addEventListener('pointercancel', endDrag);
    card.addEventListener('keydown', onKeyDown);
    card.addEventListener('focus', onFocus);

    cleanups.push(() => {
      card.removeEventListener('pointerdown', onPointerDown);
      card.removeEventListener('pointermove', onPointerMove);
      card.removeEventListener('pointerup', endDrag);
      card.removeEventListener('pointercancel', endDrag);
      card.removeEventListener('keydown', onKeyDown);
      card.removeEventListener('focus', onFocus);
    });
  });

  const ro = new ResizeObserver(() => {
    resetBtn.hidden = !canDrag();
    cards.forEach((card) => {
      const current = offsets.get(card) ?? { dx: 0, dy: 0 };
      if (current.dx !== 0 || current.dy !== 0) {
        clampAndApply(card, current.dx, current.dy);
      }
    });
  });
  ro.observe(playground);

  const onResetClick = () => {
    resetAll();
    stageEl.dispatchEvent(new CustomEvent('skills:reset'));
  };
  resetBtn.addEventListener('click', onResetClick);

  const onExternalReset = () => resetAll();
  stageEl.addEventListener('skills:reset', onExternalReset);

  return {
    play: () => {},
    pause: () => {},
    destroy: () => {
      ro.disconnect();
      resetBtn.removeEventListener('click', onResetClick);
      stageEl.removeEventListener('skills:reset', onExternalReset);
      cleanups.forEach((fn) => fn());
      cards.forEach((card) => {
        card.style.transform = '';
        card.style.zIndex = '';
        card.removeAttribute('data-dragging');
        card.removeAttribute('data-skill-selected');
        card.removeAttribute('aria-pressed');
      });
      layerEl.hidden = true;
      layerEl.setAttribute('aria-hidden', 'true');
      layerEl.className = '';
      layerEl.replaceChildren();
    },
  };
}
