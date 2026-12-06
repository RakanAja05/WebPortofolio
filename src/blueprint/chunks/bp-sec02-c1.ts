import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec02:c1' as const;
export const CHUNK_URL = import.meta.url;

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl, choreo, reducedMotion } = ctx;

  const jumpLinks = Array.from(sectionEl.querySelectorAll<HTMLAnchorElement>('[data-work-jump]'));
  const subtextEl = sectionEl.querySelector<HTMLElement>('[data-work-subtext]');
  const telemetryEl = sectionEl.querySelector<HTMLElement>('[data-work-telemetry]');
  const timelineItems = Array.from(sectionEl.querySelectorAll<HTMLElement>('[data-timeline-item]'));
  const projectCount =
    sectionEl.dataset.projectCount || String(sectionEl.querySelectorAll('.project-card').length);
  const expCount = sectionEl.dataset.expCount || '2 orgs · 4 achievements';
  const cleanups: Array<() => void> = [];

  const setActiveJump = (targetName: 'projects' | 'experience') => {
    jumpLinks.forEach((link) => {
      const active = link.dataset.workJump === targetName;
      link.classList.toggle('is-active', active);
      link.setAttribute('aria-current', active ? 'true' : 'false');
    });

    choreo.crossFadeText(
      subtextEl,
      targetName === 'projects' ? `${projectCount} projects · direct to GitHub` : expCount
    );
    if (telemetryEl) {
      telemetryEl.textContent = `VIEWING :: ${targetName.toUpperCase()}`;
    }
  };

  jumpLinks.forEach((link) => {
    const onClick = (e: MouseEvent) => {
      const targetName = link.dataset.workJump === 'experience' ? 'experience' : 'projects';
      const targetId = targetName === 'experience' ? 'work-experience' : 'work-projects';
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        e.preventDefault();
        setActiveJump(targetName);
        targetEl.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    };
    link.addEventListener('click', onClick);
    cleanups.push(() => link.removeEventListener('click', onClick));
  });

  const onFocusProject = (e: Event) => {
    setActiveJump('projects');
    const slug = (e as CustomEvent<{ slug?: string }>).detail?.slug;
    if (!slug) return;
    const card = document.getElementById(`project-${slug}`);
    if (card) {
      card.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }
  };
  window.addEventListener('work:focus-project', onFocusProject);
  cleanups.push(() => window.removeEventListener('work:focus-project', onFocusProject));

  // Progressive scroll-triggered timeline reveal ONLY for below-the-fold items (Zero-Blank C0)
  let revealObserver: IntersectionObserver | null = null;
  if (!reducedMotion && 'IntersectionObserver' in window) {
    timelineItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.94) {
        item.classList.add('is-timeline-pending');
      }
    });

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            target.classList.remove('is-timeline-pending');
            target.classList.add('is-timeline-visible');
            revealObserver?.unobserve(target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    timelineItems.forEach((item) => revealObserver?.observe(item));
  }

  return {
    play: () => {},
    pause: () => {},
    destroy: () => {
      revealObserver?.disconnect();
      cleanups.forEach((fn) => fn());
      timelineItems.forEach((item) => {
        item.classList.remove('is-timeline-pending', 'is-timeline-visible');
      });
      setActiveJump('projects');
    },
  };
}
