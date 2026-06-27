import { createPostPdfButton, downloadPostPdf } from './post-pdf-service.js';

const DEFAULT_CLASS = 'post-pdf-download';

export function injectPostPdfButton({
  actionsContainer,
  getCurrentPost,
  siteName = 'Visual Design Studio',
  currentUrlResolver = () => window.location.href,
  buttonClassName = DEFAULT_CLASS,
  buttonLabel = 'PDF',
  buttonTitle = 'Download PDF'
} = {}) {
  if (!actionsContainer || typeof getCurrentPost !== 'function') {
    throw new Error('injectPostPdfButton requires actionsContainer and getCurrentPost.');
  }

  let button = actionsContainer.querySelector(`.${buttonClassName}`);
  if (!button) {
    button = createPostPdfButton({
      className: buttonClassName,
      label: buttonLabel,
      title: buttonTitle
    });
    actionsContainer.prepend(button);
  }

  if (button.dataset.pdfBound === 'true') {
    return button;
  }

  button.dataset.pdfBound = 'true';
  button.addEventListener('click', async () => {
    const post = getCurrentPost();
    if (!post || button.disabled) return;

    const originalLabel = button.querySelector('span')?.textContent || buttonLabel;

    try {
      button.disabled = true;
      button.dataset.pdfBusy = 'true';
      button.setAttribute('aria-busy', 'true');
      button.querySelector('span')?.replaceChildren(document.createTextNode('PDF...'));

      await downloadPostPdf(post, {
        siteName,
        currentUrl: currentUrlResolver(post)
      });
    } catch (error) {
      console.error('VDS PDF download error:', error);
    } finally {
      button.disabled = false;
      button.dataset.pdfBusy = 'false';
      button.removeAttribute('aria-busy');
      button.querySelector('span')?.replaceChildren(document.createTextNode(originalLabel));
    }
  });

  return button;
}

export function getDefaultPostPdfButtonCss(selector = `.${DEFAULT_CLASS}`) {
  return `
${selector} {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  min-width: 42px;
  height: 42px;
  padding: 0 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: inherit;
  cursor: pointer;
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
  transition: transform 180ms ease, background-color 180ms ease, border-color 180ms ease, opacity 180ms ease;
}

${selector}:hover {
  transform: translateY(-1px);
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.24);
}

${selector}:active {
  transform: translateY(0);
}

${selector}[disabled] {
  opacity: 0.72;
  cursor: progress;
  transform: none;
}

${selector} svg {
  flex: 0 0 auto;
}

${selector} span {
  font: inherit;
  line-height: 1;
}
  `.trim();
}
