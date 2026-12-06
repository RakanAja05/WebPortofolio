import type { ChunkInstance, ChunkMountContext } from '../engine/types';
import { SITE } from '../../data/site';

export const CHUNK_ID = 'sec03:c1' as const;
export const CHUNK_URL = import.meta.url;

const CONTACT_ENDPOINT =
  (import.meta.env.PUBLIC_CONTACT_ENDPOINT as string | undefined)?.trim() || '';

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl } = ctx;
  const form = sectionEl.querySelector<HTMLFormElement>('[data-contact-form]');
  const statusEl = sectionEl.querySelector<HTMLElement>('[data-form-status]');
  const submitBtn = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
  const nameInput = form?.querySelector<HTMLInputElement>('input[name="name"]');
  const subjectInput = form?.querySelector<HTMLInputElement>('input[name="subject"]');
  const bodyInput = form?.querySelector<HTMLTextAreaElement>('textarea[name="body"]');
  const copyEmailBtn = sectionEl.querySelector<HTMLButtonElement>('[data-copy-email]');
  const copyMsgBtn = sectionEl.querySelector<HTMLButtonElement>('[data-copy-message]');

  const originalEmailLabel = copyEmailBtn?.textContent?.trim() ?? 'Copy';
  const originalMsgLabel = copyMsgBtn?.textContent?.trim() ?? 'Copy Message';
  const originalSubmitLabel = submitBtn?.textContent?.trim() ?? 'Open in Email App';
  let emailTimer: ReturnType<typeof setTimeout> | null = null;
  let msgTimer: ReturnType<typeof setTimeout> | null = null;
  let submitting = false;

  const onCopyEmail = async () => {
    if (!copyEmailBtn) return;
    try {
      await navigator.clipboard.writeText(SITE.email);
      copyEmailBtn.textContent = 'Copied ✓';
    } catch {
      copyEmailBtn.textContent = SITE.email;
    }
    if (emailTimer !== null) clearTimeout(emailTimer);
    emailTimer = setTimeout(() => {
      copyEmailBtn.textContent = originalEmailLabel;
    }, 1800);
  };

  const onCopyMessage = async () => {
    if (!copyMsgBtn) return;
    const name = nameInput?.value.trim() || '';
    const subject = subjectInput?.value.trim() || `Internship Inquiry (${SITE.internshipWindow})`;
    const body = bodyInput?.value.trim() || '';

    const payload = body
      ? `To: ${SITE.email}\nSubject: ${subject}\nFrom: ${name || 'Sender'}\n\n${body}`
      : SITE.email;

    try {
      await navigator.clipboard.writeText(payload);
      copyMsgBtn.textContent = 'Copied ✓';
      if (statusEl) {
        statusEl.textContent = body
          ? 'Message copied to clipboard.'
          : 'Email address copied to clipboard.';
      }
    } catch {
      if (statusEl) statusEl.textContent = `Send directly to ${SITE.email}`;
    }

    if (msgTimer !== null) clearTimeout(msgTimer);
    msgTimer = setTimeout(() => {
      copyMsgBtn.textContent = originalMsgLabel;
    }, 2000);
  };

  copyEmailBtn?.addEventListener('click', onCopyEmail);
  copyMsgBtn?.addEventListener('click', onCopyMessage);

  if (!form || !nameInput || !subjectInput || !bodyInput) {
    return {
      play: () => {},
      pause: () => {},
      destroy: () => {
        if (emailTimer !== null) clearTimeout(emailTimer);
        if (msgTimer !== null) clearTimeout(msgTimer);
        copyEmailBtn?.removeEventListener('click', onCopyEmail);
        copyMsgBtn?.removeEventListener('click', onCopyMessage);
      },
    };
  }

  const fields = [nameInput, subjectInput, bodyInput];

  const onSubmit = async (e: Event) => {
    e.preventDefault();
    if (submitting) return;

    let valid = true;

    fields.forEach((field) => {
      const ok = field.value.trim().length > 0;
      field.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok) valid = false;
    });

    if (!valid) {
      if (statusEl) {
        statusEl.textContent = 'Please complete Name, Subject, and Message.';
      }
      return;
    }

    const name = nameInput.value.trim();
    const subject = subjectInput.value.trim();
    const body = bodyInput.value.trim();

    if (CONTACT_ENDPOINT) {
      submitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }
      if (statusEl) {
        statusEl.textContent = 'Sending message...';
      }

      try {
        const res = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ name, subject, message: body }),
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        form.reset();
        fields.forEach((f) => f.removeAttribute('aria-invalid'));
        if (statusEl) {
          statusEl.textContent = 'Message sent successfully. Thank you for reaching out!';
        }
      } catch {
        if (statusEl) {
          statusEl.textContent = `Could not send automatically. Use "Copy Message" or email ${SITE.email} directly.`;
        }
      } finally {
        submitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalSubmitLabel;
        }
      }
      return;
    }

    const fullBody = `${body}\n\n— ${name}`;
    const mailtoHref = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;

    if (statusEl) {
      statusEl.textContent = `Opening email client for "${subject}"...`;
    }
    window.location.href = mailtoHref;
  };

  const clearInvalid = (e: Event) => {
    const target = e.currentTarget as HTMLInputElement | HTMLTextAreaElement;
    if (target.value.trim().length > 0) {
      target.removeAttribute('aria-invalid');
    }
  };

  form.addEventListener('submit', onSubmit);
  fields.forEach((f) => f.addEventListener('input', clearInvalid));

  return {
    play: () => {},
    pause: () => {},
    destroy: () => {
      if (emailTimer !== null) clearTimeout(emailTimer);
      if (msgTimer !== null) clearTimeout(msgTimer);
      copyEmailBtn?.removeEventListener('click', onCopyEmail);
      copyMsgBtn?.removeEventListener('click', onCopyMessage);
      if (copyEmailBtn) copyEmailBtn.textContent = originalEmailLabel;
      if (copyMsgBtn) copyMsgBtn.textContent = originalMsgLabel;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalSubmitLabel;
      }
      form.removeEventListener('submit', onSubmit);
      fields.forEach((f) => {
        f.removeEventListener('input', clearInvalid);
        f.removeAttribute('aria-invalid');
      });
      if (statusEl) statusEl.textContent = '';
    },
  };
}
