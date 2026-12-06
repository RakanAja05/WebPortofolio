import type { ChunkInstance, ChunkMountContext } from '../engine/types';
import { SITE } from '../../data/site';

export const CHUNK_ID = 'sec03:c1' as const;
export const CHUNK_URL = import.meta.url;

const CONTACT_ENDPOINT =
  (import.meta.env.PUBLIC_CONTACT_ENDPOINT as string | undefined)?.trim() || '';

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to execCommand below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    textarea.remove();
    return copied;
  } catch {
    return false;
  }
}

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

  const setStatus = (state: '' | 'pending' | 'success' | 'error', text: string) => {
    if (!statusEl) return;
    if (state) {
      statusEl.dataset.state = state;
    } else {
      delete statusEl.dataset.state;
    }
    statusEl.textContent = text;
  };

  const onCopyEmail = async () => {
    if (!copyEmailBtn) return;
    const copied = await copyTextToClipboard(SITE.email);
    copyEmailBtn.textContent = copied ? 'Copied!' : SITE.email;
    if (emailTimer !== null) clearTimeout(emailTimer);
    emailTimer = setTimeout(() => {
      copyEmailBtn.textContent = originalEmailLabel;
    }, 2000);
  };

  const onCopyMessage = async () => {
    if (!copyMsgBtn) return;
    const name = nameInput?.value.trim() || '';
    const subject = subjectInput?.value.trim() || `Backend Internship (${SITE.internshipWindow})`;
    const body = bodyInput?.value.trim() || '';

    const payload = [
      `To: ${SITE.email}`,
      `Subject: ${subject}`,
      `From: ${name || '(Not specified)'}`,
      '',
      body || '(No message body yet)',
    ].join('\n');

    const copied = await copyTextToClipboard(payload);
    if (copied) {
      copyMsgBtn.textContent = 'Copied!';
      setStatus('success', 'Message copied to clipboard.');
    } else {
      setStatus('error', `Could not copy automatically. Send directly to ${SITE.email}.`);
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
        setStatus('', '');
      },
    };
  }

  // Use custom validation messages & status feedback when JS chunk is mounted
  form.noValidate = true;

  const fieldDefs: Array<{
    field: HTMLInputElement | HTMLTextAreaElement;
    label: string;
  }> = [
    { field: nameInput, label: 'Name' },
    { field: subjectInput, label: 'Subject' },
    { field: bodyInput, label: 'Message' },
  ];

  const onSubmit = async (e: Event) => {
    e.preventDefault();
    if (submitting) return;

    const missingLabels: string[] = [];
    let firstInvalid: HTMLInputElement | HTMLTextAreaElement | null = null;

    for (const { field, label } of fieldDefs) {
      const ok = field.value.trim().length > 0;
      field.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok) {
        missingLabels.push(label);
        if (!firstInvalid) firstInvalid = field;
      }
    }

    if (missingLabels.length > 0) {
      setStatus('error', `Please fill in: ${missingLabels.join(', ')}.`);
      firstInvalid?.focus();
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
      setStatus('pending', 'Sending message...');

      try {
        const res = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ name, subject, message: body, _subject: subject }),
        });

        if (!res.ok) {
          let errDetail = `HTTP ${res.status}`;
          try {
            const data = (await res.json()) as {
              error?: string;
              errors?: Array<{ message?: string }>;
            };
            const msg =
              data.error ||
              data.errors
                ?.map((item) => item.message)
                .filter(Boolean)
                .join(', ');
            if (msg) errDetail = msg;
          } catch {
            // Ignore non-JSON error responses
          }
          throw new Error(errDetail);
        }

        form.reset();
        fieldDefs.forEach(({ field }) => field.removeAttribute('aria-invalid'));
        setStatus('success', 'Message sent successfully. Thank you for reaching out!');
      } catch {
        setStatus(
          'error',
          `Could not send automatically. Use "Copy Message" or email ${SITE.email} directly.`
        );
      } finally {
        submitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalSubmitLabel;
        }
      }
      return;
    }

    const fullBody = `From: ${name}\n\n${body}`;
    const mailtoHref = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;

    setStatus('success', `Opening email client for "${subject}"...`);
    window.location.href = mailtoHref;
  };

  const clearInvalid = (e: Event) => {
    const target = e.currentTarget as HTMLInputElement | HTMLTextAreaElement;
    if (target.value.trim().length > 0) {
      target.removeAttribute('aria-invalid');
    }
  };

  form.addEventListener('submit', onSubmit);
  fieldDefs.forEach(({ field }) => field.addEventListener('input', clearInvalid));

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
      form.noValidate = false;
      form.removeEventListener('submit', onSubmit);
      fieldDefs.forEach(({ field }) => {
        field.removeEventListener('input', clearInvalid);
        field.removeAttribute('aria-invalid');
      });
      setStatus('', '');
    },
  };
}
