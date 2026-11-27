import type {
  ChoreographyHelpers,
  ScrollDriverHandle,
  ScrollDriverOptions,
  ScrollProgressMode,
} from './types';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getHeaderHeight(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-height');
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 57;
}

function computeCompactionK(panelEl: HTMLElement): number {
  const headerH = getHeaderHeight();
  const rect = panelEl.getBoundingClientRect();
  return clamp01((headerH + 18 - rect.top) / 68);
}

function computeRunwayProgress(panelEl: HTMLElement): { progress: number; k: number } {
  const runwayEl = panelEl.closest<HTMLElement>('[data-timeline-runway]');
  const headerH = getHeaderHeight();

  if (
    runwayEl &&
    window.innerWidth >= 768 &&
    runwayEl.offsetHeight > panelEl.offsetHeight + 80
  ) {
    const stickyTop = headerH + 20;
    const runwayRect = runwayEl.getBoundingClientRect();
    const travel = Math.max(1, runwayEl.offsetHeight - panelEl.offsetHeight);
    const progress = clamp01((stickyTop - runwayRect.top) / travel);
    const k = clamp01((stickyTop + 28 - runwayRect.top) / 72);
    return { progress, k };
  }

  // Mobile (< 768px) fallback: scrub cleanly as panel travels through viewport
  const rect = panelEl.getBoundingClientRect();
  const vh = window.innerHeight || 720;
  const span = Math.max(120, vh * 0.82 - (headerH + 16));
  const progress = clamp01((vh * 0.82 - rect.top) / span);
  const k = computeCompactionK(panelEl);
  return { progress, k };
}

function computeSectionProgress(sectionEl: HTMLElement, mode: ScrollProgressMode): number {
  const rect = sectionEl.getBoundingClientRect();
  const vh = window.innerHeight || 800;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  const scrollY = window.scrollY;

  if (mode === 'hero') {
    const heroSpan = Math.max(140, sectionEl.offsetHeight * 0.52);
    return clamp01(scrollY / heroSpan);
  }

  if (mode === 'bottom') {
    if (document.documentElement.scrollHeight <= vh + 12) {
      return 1;
    }
    const startTrigger = rect.top + scrollY - vh * 0.88;
    const endScroll = Math.max(startTrigger + 40, maxScroll - 6);
    return clamp01((scrollY - startTrigger) / (endScroll - startTrigger));
  }

  // 'mid'
  if (scrollY >= maxScroll - 6) {
    return 1;
  }
  const travel = Math.max(160, vh * 0.56);
  return clamp01((vh * 0.82 - rect.top) / travel);
}

function applyStandardTrackScrub(
  panelEl: HTMLElement,
  progress: number,
  k: number,
  formatPill: (p: number) => string
): void {
  const p = clamp01(progress);
  panelEl.style.setProperty('--k', k.toFixed(3));
  panelEl.style.setProperty('--progress', p.toFixed(3));

  const overlay = panelEl.querySelector<HTMLElement>('[data-playhead-overlay]');
  const playhead = panelEl.querySelector<HTMLElement>('[data-playhead]');
  const pill = panelEl.querySelector<HTMLElement>('[data-playhead-pill]');

  if (overlay && playhead) {
    const width = overlay.clientWidth;
    const x = Math.round(p * Math.max(0, width - 2));
    playhead.style.opacity = p > 0.005 ? '1' : '0';
    playhead.style.transform = `translateX(${x}px)`;
    if (pill) {
      pill.textContent = formatPill(p);
    }
  }

  panelEl.querySelectorAll<HTMLElement>('[data-bar-fill]').forEach((bar) => {
    const start = Number.parseFloat(bar.dataset.start || '0');
    const end = Number.parseFloat(bar.dataset.end || '1');
    const span = Math.max(0.01, end - start);
    const localProgress = clamp01((p - start) / span);
    const rightClipPct = ((1 - localProgress) * 100).toFixed(2);
    bar.style.clipPath = `inset(0 ${rightClipPct}% 0 0 round 6px)`;
  });

  panelEl.querySelectorAll<HTMLElement>('[data-diamond]').forEach((node) => {
    const at = Number.parseFloat(node.dataset.at || '0');
    const active = p >= at - 0.01;
    node.setAttribute('data-active', active ? 'true' : 'false');
  });

  panelEl.querySelectorAll<HTMLElement>('[data-node-pill]').forEach((pillEl) => {
    const at = Number.parseFloat(pillEl.dataset.at || '0');
    const active = p >= at - 0.01;
    pillEl.setAttribute('data-active', active ? 'true' : 'false');
  });
}

function resetStandardTrack(panelEl: HTMLElement): void {
  panelEl.style.setProperty('--k', '0');
  panelEl.style.setProperty('--progress', '0');

  const playhead = panelEl.querySelector<HTMLElement>('[data-playhead]');
  if (playhead) {
    playhead.style.opacity = '0';
    playhead.style.transform = 'translateX(0px)';
  }

  panelEl.querySelectorAll<HTMLElement>('[data-bar-fill]').forEach((bar) => {
    bar.style.clipPath = '';
  });

  panelEl.querySelectorAll<HTMLElement>('[data-diamond]').forEach((node) => {
    node.removeAttribute('data-active');
  });

  panelEl.querySelectorAll<HTMLElement>('[data-node-pill]').forEach((pillEl) => {
    pillEl.removeAttribute('data-active');
  });
}

function syncSlidingPill(barEl: HTMLElement, activeBtn: HTMLElement): void {
  const slider = barEl.querySelector<HTMLElement>('[data-filter-slider]');
  if (!slider) {
    return;
  }
  barEl.setAttribute('data-slider-ready', 'true');
  slider.style.width = `${activeBtn.offsetWidth}px`;
  slider.style.height = `${activeBtn.offsetHeight}px`;
  slider.style.transform = `translate(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px)`;
}

function crossFadeText(el: HTMLElement | null, text: string): void {
  if (!el || el.textContent === text) {
    return;
  }
  el.classList.add('is-swapping');
  setTimeout(() => {
    el.textContent = text;
    el.classList.remove('is-swapping');
  }, 70);
}

function createScrollDriver(opts: ScrollDriverOptions): ScrollDriverHandle {
  const { onTick, onDestroy, reducedMotion } = opts;
  let playing = false;
  let rafId: number | null = null;
  let lastTime = performance.now();

  const step = (now: number) => {
    if (!playing) {
      rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const keepRunning = Boolean(onTick(dt));
    if (keepRunning && playing) {
      rafId = requestAnimationFrame(step);
    } else {
      rafId = null;
    }
  };

  const kick = () => {
    if (!playing || reducedMotion || rafId !== null) {
      return;
    }
    lastTime = performance.now();
    rafId = requestAnimationFrame(step);
  };

  const onScrollOrResize = () => {
    kick();
  };

  return {
    play: () => {
      if (reducedMotion || playing) {
        return;
      }
      playing = true;
      window.addEventListener('scroll', onScrollOrResize, { passive: true });
      window.addEventListener('resize', onScrollOrResize, { passive: true });
      kick();
    },
    pause: () => {
      playing = false;
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    kick,
    destroy: () => {
      playing = false;
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      onDestroy?.();
    },
  };
}

export const choreographyHelpers: ChoreographyHelpers = {
  clamp01,
  lerp,
  getHeaderHeight,
  computeCompactionK,
  computeRunwayProgress,
  computeSectionProgress,
  applyStandardTrackScrub,
  resetStandardTrack,
  syncSlidingPill,
  crossFadeText,
  createScrollDriver,
};
