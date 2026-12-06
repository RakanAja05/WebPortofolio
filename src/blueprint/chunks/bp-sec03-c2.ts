import type { ChunkInstance, ChunkMountContext } from '../engine/types';
import { SITE } from '../../data/site';

export const CHUNK_ID = 'sec03:c2' as const;
export const CHUNK_URL = import.meta.url;

/**
 * Non-essential C2 enhancement for Contact section:
 * Adds subtle Ctrl/Cmd+Enter quick-submit shortcut and live composer focus feedback.
 * Core form submission and Copy buttons live in C1 so Save-Data Mode stays 100% functional.
 */
export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl } = ctx;
  const form = sectionEl.querySelector<HTMLFormElement>('[data-contact-form]');
  const bodyInput = form?.querySelector<HTMLTextAreaElement>('textarea[name="body"]');

  if (!form || !bodyInput) {
    return { play: () => {}, pause: () => {}, destroy: () => {} };
  }

  const onBodyKeyDown = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      form.requestSubmit();
    }
  };

  const onFocusIn = () => {
    form.setAttribute('data-composer-active', 'true');
  };

  const onFocusOut = (e: FocusEvent) => {
    if (!form.contains(e.relatedTarget as Node | null)) {
      form.removeAttribute('data-composer-active');
    }
  };

  form.dataset.contactRecipient = SITE.email;
  bodyInput.addEventListener('keydown', onBodyKeyDown);
  form.addEventListener('focusin', onFocusIn);
  form.addEventListener('focusout', onFocusOut);

  return {
    play: () => {},
    pause: () => {},
    destroy: () => {
      bodyInput.removeEventListener('keydown', onBodyKeyDown);
      form.removeEventListener('focusin', onFocusIn);
      form.removeEventListener('focusout', onFocusOut);
      form.removeAttribute('data-composer-active');
      delete form.dataset.contactRecipient;
    },
  };
}
