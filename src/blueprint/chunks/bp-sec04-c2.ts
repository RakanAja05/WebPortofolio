import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec04:c2' as const;
export const CHUNK_URL = import.meta.url;

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { stageEl, choreo } = ctx;

  const metaEl = stageEl.querySelector<HTMLElement>('[data-contact-meta]');
  const originalMeta = metaEl?.textContent ?? 'Yogyakarta, ID · Dec 2026 / Jan–Jun 2027';
  const copyBtn = stageEl.querySelector<HTMLButtonElement>('[data-copy-email]');
  const originalBtnLabel = copyBtn?.textContent?.trim() ?? 'Copy rakanhibrizi00@gmail.com';
  const links = Array.from(stageEl.querySelectorAll<HTMLElement>('.contact-links a'));
  const cleanups: Array<() => void> = [];

  if (copyBtn) {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onCopy = async () => {
      try {
        await navigator.clipboard.writeText('rakanhibrizi00@gmail.com');
        copyBtn.textContent = 'Copied rakanhibrizi00@gmail.com ✓';
        choreo.crossFadeText(metaEl, 'Copied to clipboard');
      } catch {
        copyBtn.textContent = 'rakanhibrizi00@gmail.com';
      }
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        copyBtn.textContent = originalBtnLabel;
        choreo.crossFadeText(metaEl, originalMeta);
      }, 1800);
    };
    copyBtn.addEventListener('click', onCopy);
    cleanups.push(() => {
      if (timer) clearTimeout(timer);
      copyBtn.removeEventListener('click', onCopy);
      copyBtn.textContent = originalBtnLabel;
    });
  }

  links.forEach((link) => {
    const label = link.textContent?.trim() || 'Channel';
    const onEnter = () => {
      choreo.crossFadeText(metaEl, `Open ${label} ->`);
    };
    const onLeave = () => {
      choreo.crossFadeText(metaEl, originalMeta);
    };
    link.addEventListener('pointerenter', onEnter);
    link.addEventListener('pointerleave', onLeave);
    link.addEventListener('focus', onEnter);
    link.addEventListener('blur', onLeave);
    cleanups.push(() => {
      link.removeEventListener('pointerenter', onEnter);
      link.removeEventListener('pointerleave', onLeave);
      link.removeEventListener('focus', onEnter);
      link.removeEventListener('blur', onLeave);
    });
  });

  return {
    play: () => {},
    pause: () => {},
    destroy: () => {
      cleanups.forEach((fn) => fn());
      if (metaEl) metaEl.textContent = originalMeta;
    },
  };
}
