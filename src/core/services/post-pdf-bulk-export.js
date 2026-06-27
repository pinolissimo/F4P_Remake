import { buildPostPdfBytes, createPdfIconSvg } from './post-pdf-service.js';
import { VDSLanguageManager } from '../data/VDSLanguageManager.js';

const DEFAULT_CLASS = 'post-pdf-bulk-download';

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = (value & 1) ? (0xedb88320 ^ (value >>> 1)) : (value >>> 1);
    }
    table[index] = value;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let index = 0; index < bytes.length; index += 1) {
    crc = CRC32_TABLE[(crc ^ bytes[index]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function dosDateTime(date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);

  return {
    dosDate: ((year - 1980) << 9) | (month << 5) | day,
    dosTime: (hours << 11) | (minutes << 5) | seconds
  };
}

function concatBytes(chunks) {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const output = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.length;
  }
  return output;
}

function createZipArchive(files) {
  const { dosDate, dosTime } = dosDateTime();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = new TextEncoder().encode(file.name);
    const data = file.data instanceof Uint8Array ? file.data : new Uint8Array(file.data);
    const checksum = crc32(data);
    const size = data.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(localHeader.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0, true);
    localView.setUint16(8, 0, true);
    localView.setUint16(10, dosTime, true);
    localView.setUint16(12, dosDate, true);
    localView.setUint32(14, checksum, true);
    localView.setUint32(18, size, true);
    localView.setUint32(22, size, true);
    localView.setUint16(26, nameBytes.length, true);
    localView.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const centralView = new DataView(centralHeader.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint16(8, 0, true);
    centralView.setUint16(10, 0, true);
    centralView.setUint16(12, dosTime, true);
    centralView.setUint16(14, dosDate, true);
    centralView.setUint32(16, checksum, true);
    centralView.setUint32(20, size, true);
    centralView.setUint32(24, size, true);
    centralView.setUint16(28, nameBytes.length, true);
    centralView.setUint16(30, 0, true);
    centralView.setUint16(32, 0, true);
    centralView.setUint16(34, 0, true);
    centralView.setUint16(36, 0, true);
    centralView.setUint32(38, 0, true);
    centralView.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, data);
    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralDirSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const endRecord = new Uint8Array(22);
  const endView = new DataView(endRecord.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, files.length, true);
  endView.setUint16(10, files.length, true);
  endView.setUint32(12, centralDirSize, true);
  endView.setUint32(16, offset, true);

  return concatBytes([...localParts, ...centralParts, endRecord]);
}

export function buildBulkZipFileName(lang = VDSLanguageManager.getLanguage()) {
  const date = new Date().toISOString().slice(0, 10);
  return `vds-news-${lang}-${date}.zip`;
}

function sanitizeFilenamePart(value, fallback = 'post') {
  return String(value || fallback)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || fallback;
}

function firstDefined(...values) {
  return values.find((value) => value !== undefined && value !== null && String(value).trim() !== '');
}

export function buildBulkPdfFileName(post = {}) {
  const id = post.id ?? post.ID ?? '0';
  const slugOrTitle = firstDefined(post.slug, post.seoSlug, post.title, post.name, 'post');
  const safePart = sanitizeFilenamePart(slugOrTitle, 'post');
  return `${id}-${safePart}.pdf`;
}

function ensureUniqueFileName(fileName, usedNames) {
  if (!usedNames.has(fileName)) {
    usedNames.add(fileName);
    return fileName;
  }

  const base = fileName.replace(/\.pdf$/i, '');
  let counter = 2;
  let candidate = `${base}-${counter}.pdf`;
  while (usedNames.has(candidate)) {
    counter += 1;
    candidate = `${base}-${counter}.pdf`;
  }
  usedNames.add(candidate);
  return candidate;
}

const BULK_PDF_PROGRESS_HIDE_MS = 1400;

function formatProgressCount(current, total) {
  return `${current}/${total}`;
}

export function createBulkPdfProgressPanel({
  className = 'bulk-pdf-progress',
  countClassName = 'bulk-pdf-progress-count',
  trackClassName = 'bulk-pdf-progress-track',
  fillClassName = 'bulk-pdf-progress-fill',
  percentClassName = 'bulk-pdf-progress-percent',
  statusClassName = 'bulk-pdf-progress-status'
} = {}) {
  if (typeof document === 'undefined') {
    throw new Error('createBulkPdfProgressPanel richiede un ambiente browser.');
  }

  const root = document.createElement('div');
  root.className = className;
  root.hidden = true;
  root.setAttribute('role', 'progressbar');
  root.setAttribute('aria-valuemin', '0');
  root.setAttribute('aria-valuemax', '100');
  root.setAttribute('aria-valuenow', '0');

  const status = document.createElement('p');
  status.className = statusClassName;

  const row = document.createElement('div');
  row.className = 'bulk-pdf-progress-row';

  const count = document.createElement('span');
  count.className = countClassName;
  count.textContent = '0/0';

  const track = document.createElement('div');
  track.className = trackClassName;

  const fill = document.createElement('div');
  fill.className = fillClassName;
  fill.style.width = '0%';
  track.appendChild(fill);

  const percent = document.createElement('span');
  percent.className = percentClassName;
  percent.textContent = '0%';

  row.append(count, track, percent);
  root.append(status, row);
  return root;
}

export function createBulkPdfProgressController(root, {
  formatCount = formatProgressCount,
  packagingLabel = 'Creating ZIP…',
  completeLabel = 'Download started',
  hideDelayMs = BULK_PDF_PROGRESS_HIDE_MS
} = {}) {
  if (!root) {
    return {
      show() {},
      update() {},
      packaging() {},
      complete() {},
      hide() {},
      reset() {}
    };
  }

  const statusEl = root.querySelector('.bulk-pdf-progress-status');
  const countEl = root.querySelector('.bulk-pdf-progress-count');
  const fillEl = root.querySelector('.bulk-pdf-progress-fill');
  const percentEl = root.querySelector('.bulk-pdf-progress-percent');
  let hideTimer = null;

  const clearHideTimer = () => {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
  };

  const setPercent = (value) => {
    const percent = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
    root.dataset.state = percent >= 100 ? 'complete' : 'generating';
    root.setAttribute('aria-valuenow', String(percent));
    if (fillEl) fillEl.style.width = `${percent}%`;
    if (percentEl) percentEl.textContent = `${percent}%`;
    return percent;
  };

  return {
    show() {
      clearHideTimer();
      root.hidden = false;
      root.dataset.state = 'generating';
      setPercent(0);
      if (statusEl) statusEl.textContent = '';
    },

    update({ current = 0, total = 0, percent = 0, postTitle = '' } = {}) {
      clearHideTimer();
      root.hidden = false;
      root.dataset.state = 'generating';
      if (countEl && total > 0) countEl.textContent = formatCount(current, total);
      setPercent(percent);
      if (statusEl) {
        statusEl.textContent = postTitle
          ? String(postTitle)
          : (total > 0 ? formatCount(current, total) : '');
      }
    },

    packaging() {
      clearHideTimer();
      root.hidden = false;
      root.dataset.state = 'packaging';
      if (statusEl) statusEl.textContent = packagingLabel;
      setPercent(100);
    },

    complete(message = completeLabel) {
      clearHideTimer();
      root.hidden = false;
      root.dataset.state = 'complete';
      if (statusEl) statusEl.textContent = message;
      setPercent(100);
      hideTimer = setTimeout(() => {
        root.hidden = true;
        root.dataset.state = 'idle';
        hideTimer = null;
      }, hideDelayMs);
    },

    hide() {
      clearHideTimer();
      root.hidden = true;
      root.dataset.state = 'idle';
    },

    reset() {
      clearHideTimer();
      root.hidden = true;
      root.dataset.state = 'idle';
      setPercent(0);
      if (countEl) countEl.textContent = '0/0';
      if (statusEl) statusEl.textContent = '';
    }
  };
}

function triggerBlobDownload(bytes, fileName, mimeType = 'application/zip') {
  const blob = new Blob([bytes], { type: mimeType });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  anchor.href = href;
  anchor.download = fileName;
  anchor.rel = 'noopener';

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => URL.revokeObjectURL(href), 1500);
}

export function createBulkPdfZipButton({
  label = 'Download PDF ZIP',
  className = DEFAULT_CLASS,
  title = 'Download all published news as PDF ZIP'
} = {}) {
  if (typeof document === 'undefined') {
    throw new Error('createBulkPdfZipButton richiede un ambiente browser.');
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', title);
  button.setAttribute('title', title);
  button.innerHTML = `${createPdfIconSvg()}<span>${label}</span>`;
  return button;
}

export async function downloadPostsPdfZip(posts, options = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('downloadPostsPdfZip richiede un ambiente browser.');
  }

  const publishedPosts = (Array.isArray(posts) ? posts : []).filter((post) => post?.status !== 'draft');
  if (!publishedPosts.length) {
    throw new Error('No published posts to export.');
  }

  const entries = [];
  const usedNames = new Set();
  const total = publishedPosts.length;
  const pdfOptions = {
    siteName: options.siteName,
    currentUrl: options.currentUrl,
    contactEmail: options.contactEmail,
    contactPhone: options.contactPhone,
    author: options.author,
    brandInitials: options.brandInitials
  };

  for (let index = 0; index < publishedPosts.length; index += 1) {
    const post = publishedPosts[index];
    const postTitle = post.title || `Post ${post.id ?? index + 1}`;
    const currentUrl = typeof options.currentUrlResolver === 'function'
      ? options.currentUrlResolver(post)
      : options.currentUrl;

    if (typeof options.onProgress === 'function') {
      options.onProgress({
        current: index + 1,
        total,
        percent: total ? Math.round((index / total) * 100) : 0,
        postTitle,
        post,
        phase: 'generating'
      });
    }

    const { bytes } = await buildPostPdfBytes(post, {
      ...pdfOptions,
      currentUrl
    });

    entries.push({
      name: ensureUniqueFileName(buildBulkPdfFileName(post), usedNames),
      data: bytes
    });

    if (typeof options.onProgress === 'function') {
      options.onProgress({
        current: index + 1,
        total,
        percent: total ? Math.round(((index + 1) / total) * 100) : 100,
        postTitle,
        post,
        phase: 'generating'
      });
    }

    if (index % 2 === 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 0));
    }
  }

  if (typeof options.onProgress === 'function') {
    options.onProgress({
      current: total,
      total,
      percent: 100,
      phase: 'packaging'
    });
  }

  const zipBytes = createZipArchive(entries);
  const zipFileName = typeof options.zipFileNameResolver === 'function'
    ? options.zipFileNameResolver()
    : (options.zipFileName || buildBulkZipFileName(options.lang));

  triggerBlobDownload(zipBytes, zipFileName);

  if (typeof options.onProgress === 'function') {
    options.onProgress({
      current: total,
      total,
      percent: 100,
      phase: 'complete'
    });
  }

  return {
    fileName: zipFileName,
    count: entries.length
  };
}

export function injectBulkPdfZipButton({
  container,
  getPosts,
  siteName = 'Visual Design Studio',
  currentUrlResolver = () => window.location.href,
  buttonClassName = DEFAULT_CLASS,
  buttonLabel = 'Download PDF ZIP',
  buttonTitle = 'Download all published news as PDF ZIP',
  generatingLabel = 'Generating...',
  zipFileNameResolver = buildBulkZipFileName,
  progressRoot = null,
  progressLabels = {}
} = {}) {
  if (!container || typeof getPosts !== 'function') {
    throw new Error('injectBulkPdfZipButton richiede container e getPosts.');
  }

  let button = container.querySelector(`.${buttonClassName}`);
  if (!button) {
    button = createBulkPdfZipButton({
      className: buttonClassName,
      label: buttonLabel,
      title: buttonTitle
    });
    container.appendChild(button);
  }

  if (button.dataset.bulkPdfBound === 'true') {
    return button;
  }

  let progressPanel = progressRoot;
  if (!progressPanel && container.parentElement) {
    progressPanel = container.parentElement.querySelector('#gallery-bulk-pdf-progress');
  }

  const progress = createBulkPdfProgressController(progressPanel, {
    packagingLabel: progressLabels.packaging || 'Creating ZIP…',
    completeLabel: progressLabels.complete || 'Download started'
  });

  button.dataset.bulkPdfBound = 'true';
  button.addEventListener('click', async () => {
    if (button.disabled) return;

    const originalLabel = button.querySelector('span')?.textContent || buttonLabel;

    try {
      button.disabled = true;
      button.dataset.bulkPdfBusy = 'true';
      button.setAttribute('aria-busy', 'true');
      button.querySelector('span')?.replaceChildren(document.createTextNode(generatingLabel));
      progress.show();

      const posts = await Promise.resolve(getPosts());
      await downloadPostsPdfZip(posts, {
        siteName,
        currentUrlResolver,
        zipFileNameResolver,
        onProgress: ({ current, total, percent, postTitle, phase }) => {
          if (phase === 'packaging') {
            progress.packaging();
            return;
          }

          if (phase === 'complete') {
            progress.complete();
            return;
          }

          progress.update({ current, total, percent, postTitle });
        }
      });
    } catch (error) {
      console.error('VDS bulk PDF ZIP error:', error);
      progress.hide();
    } finally {
      button.disabled = false;
      button.dataset.bulkPdfBusy = 'false';
      button.removeAttribute('aria-busy');
      button.querySelector('span')?.replaceChildren(document.createTextNode(originalLabel));
    }
  });

  return button;
}
