// src/services/post-pdf-service.js
import { normalizePostForPdf } from './post-pdf-template.js';

const A4 = {
  width: 595.28,
  height: 841.89,
  marginTop: 54,
  marginRight: 52,
  marginBottom: 54,
  marginLeft: 52
};

const PDF_STYLE = {
  coverTitleSize: 31,
  coverTitleLeading: 37,
  coverExcerptSize: 13.2,
  coverExcerptLeading: 19,
  headingSize: 16.5,
  headingLeading: 21,
  bodySize: 11.4,
  bodyLeading: 18,
  quoteSize: 11.8,
  quoteLeading: 18.8,
  headerSize: 9.2,
  footerSize: 8.2,
  metaSize: 10.2,
  chipSize: 10.2,
  paragraphGap: 9,
  blockGap: 18,
  quoteGap: 14,
  listGap: 6,
  heroGap: 22,
  divider: 0.86,
  text: 0.10,
  soft: 0.34,
  muted: 0.56,
  faint: 0.72,
  chipFill: 0.95,
  chipText: 0.22,
  pageBg: 0.985,
  brandFill: 0.10,
  heroBorder: 0.88,
  heroRadius: 16,
  inlineRadius: 12,
  coverHeroMaxHeight: 300,
  bodyHeroMaxHeight: 235,
  continuationTop: 64
};

const FONT_WIDTH_FACTORS = {
  regular: 0.515,
  bold: 0.545,
  italic: 0.515
};

const FONT_RESOURCES = [
  { key: 'F1', baseFont: 'Helvetica', style: 'regular' },
  { key: 'F2', baseFont: 'Helvetica-Bold', style: 'bold' },
  { key: 'F3', baseFont: 'Helvetica-Oblique', style: 'italic' }
];

function clampNumber(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

function formatPdfDate(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return `D:${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function pdfEscapeText(text) {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function bytesToLatin1String(bytes) {
  let output = '';
  const chunkSize = 8192;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    output += String.fromCharCode(...bytes.slice(index, index + chunkSize));
  }
  return output;
}

function latin1StringToBytes(value) {
  const bytes = new Uint8Array(value.length);
  for (let index = 0; index < value.length; index += 1) {
    bytes[index] = value.charCodeAt(index) & 0xff;
  }
  return bytes;
}

function concatBytes(parts) {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

function asciiBytes(value) {
  return latin1StringToBytes(String(value));
}

function toWinAnsi(text = '') {
  const map = {
    '€': 128, '‚': 130, 'ƒ': 131, '„': 132, '…': 133, '†': 134, '‡': 135,
    'ˆ': 136, '‰': 137, 'Š': 138, '‹': 139, 'Œ': 140, 'Ž': 142, '‘': 145,
    '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '˜': 152,
    '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158, 'Ÿ': 159
  };

  const bytes = [];
  for (const char of String(text)) {
    const code = char.codePointAt(0);
    if (map[char] !== undefined) {
      bytes.push(map[char]);
      continue;
    }
    if (code >= 32 && code <= 255) {
      bytes.push(code);
      continue;
    }
    if (char === '\n' || char === '\r' || char === '\t') {
      bytes.push(32);
      continue;
    }
    bytes.push(32);
  }

  return bytesToLatin1String(bytes)
    .replace(/[ ]{2,}/g, ' ')
    .trim();
}

function measureText(text, fontSize, style = 'regular') {
  const widthFactor = FONT_WIDTH_FACTORS[style] || FONT_WIDTH_FACTORS.regular;
  return String(text).length * fontSize * widthFactor;
}

function wrapText(text, fontSize, maxWidth, style = 'regular', firstLineMaxWidth = maxWidth) {
  const normalized = String(text)
    .replace(/\r/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();

  if (!normalized) return [''];

  const words = normalized.split(' ');
  const lines = [];
  let currentLine = '';
  let currentWidthLimit = firstLineMaxWidth;

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (measureText(candidate, fontSize, style) <= currentWidthLimit) {
      currentLine = candidate;
      continue;
    }

    if (currentLine) {
      lines.push(currentLine);
      currentLine = '';
      currentWidthLimit = maxWidth;
    }

    if (measureText(word, fontSize, style) <= currentWidthLimit) {
      currentLine = word;
      continue;
    }

    let chunk = '';
    for (const char of word) {
      const candidateChunk = `${chunk}${char}`;
      if (measureText(candidateChunk, fontSize, style) <= currentWidthLimit || !chunk) {
        chunk = candidateChunk;
      } else {
        lines.push(chunk);
        chunk = char;
        currentWidthLimit = maxWidth;
      }
    }
    currentLine = chunk;
  }

  if (currentLine) lines.push(currentLine);
  return lines;
}

function drawText({ text, x, y, fontKey = 'F1', fontSize = 12, color = PDF_STYLE.text }) {
  const safeText = pdfEscapeText(toWinAnsi(text));
  return `BT ${color.toFixed(3)} g /${fontKey} ${fontSize} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${safeText}) Tj ET`;
}

function drawTextJustified({ text, x, y, fontKey = 'F1', fontSize = 12, color = PDF_STYLE.text, extraWordSpacing = 0 }) {
  const safeText = pdfEscapeText(toWinAnsi(text));
  const pdfWordSpacing = fontSize > 0 ? (extraWordSpacing / fontSize) : 0;

  return `BT ${color.toFixed(3)} g /${fontKey} ${fontSize} Tf ${pdfWordSpacing.toFixed(4)} Tw 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${safeText}) Tj 0 Tw ET`;
}

function drawLine(x1, y1, x2, y2, color = PDF_STYLE.divider, width = 1) {
  return `${color.toFixed(3)} G ${width.toFixed(2)} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`;
}

function drawRoundedRect(x, y, width, height, radius, fillGray = null, strokeGray = null, lineWidth = 1) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const c = 0.552284749831 * r;
  const parts = [];

  if (fillGray !== null) parts.push(`${fillGray.toFixed(3)} g`);
  if (strokeGray !== null) parts.push(`${strokeGray.toFixed(3)} G ${lineWidth.toFixed(2)} w`);

  parts.push([
    `${(x + r).toFixed(2)} ${y.toFixed(2)} m`,
    `${(x + width - r).toFixed(2)} ${y.toFixed(2)} l`,
    `${(x + width - r + c).toFixed(2)} ${y.toFixed(2)} ${(x + width).toFixed(2)} ${(y + r - c).toFixed(2)} ${(x + width).toFixed(2)} ${(y + r).toFixed(2)} c`,
    `${(x + width).toFixed(2)} ${(y + height - r).toFixed(2)} l`,
    `${(x + width).toFixed(2)} ${(y + height - r + c).toFixed(2)} ${(x + width - r + c).toFixed(2)} ${(y + height).toFixed(2)} ${(x + width - r).toFixed(2)} ${(y + height).toFixed(2)} c`,
    `${(x + r).toFixed(2)} ${(y + height).toFixed(2)} l`,
    `${(x + r - c).toFixed(2)} ${(y + height).toFixed(2)} ${x.toFixed(2)} ${(y + height - r + c).toFixed(2)} ${x.toFixed(2)} ${(y + height - r).toFixed(2)} c`,
    `${x.toFixed(2)} ${(y + r).toFixed(2)} l`,
    `${x.toFixed(2)} ${(y + r - c).toFixed(2)} ${(x + r - c).toFixed(2)} ${y.toFixed(2)} ${(x + r).toFixed(2)} ${y.toFixed(2)} c`
  ].join(' '));

  if (fillGray !== null && strokeGray !== null) parts.push('b');
  else if (fillGray !== null) parts.push('f');
  else parts.push('s');

  return parts.join(' ');
}

function clipRoundedRectImage({ x, y, width, height, radius, imageName }) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const c = 0.552284749831 * r;

  return [
    'q',
    `${(x + r).toFixed(2)} ${y.toFixed(2)} m`,
    `${(x + width - r).toFixed(2)} ${y.toFixed(2)} l`,
    `${(x + width - r + c).toFixed(2)} ${y.toFixed(2)} ${(x + width).toFixed(2)} ${(y + r - c).toFixed(2)} ${(x + width).toFixed(2)} ${(y + r).toFixed(2)} c`,
    `${(x + width).toFixed(2)} ${(y + height - r).toFixed(2)} l`,
    `${(x + width).toFixed(2)} ${(y + height - r + c).toFixed(2)} ${(x + width - r + c).toFixed(2)} ${(y + height).toFixed(2)} ${(x + width - r).toFixed(2)} ${(y + height).toFixed(2)} c`,
    `${(x + r).toFixed(2)} ${(y + height).toFixed(2)} l`,
    `${(x + r - c).toFixed(2)} ${(y + height).toFixed(2)} ${x.toFixed(2)} ${(y + height - r + c).toFixed(2)} ${x.toFixed(2)} ${(y + height - r).toFixed(2)} c`,
    `${x.toFixed(2)} ${(y + r).toFixed(2)} l`,
    `${x.toFixed(2)} ${(y + r - c).toFixed(2)} ${(x + r - c).toFixed(2)} ${y.toFixed(2)} ${(x + r).toFixed(2)} ${y.toFixed(2)} c`,
    'W n',
    `${width.toFixed(2)} 0 0 ${height.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /${imageName} Do`,
    'Q'
  ].join(' ');
}

function drawBrandBadge(x, y, size, initials = 'VDS') {
  const radius = size * 0.28;
  const commands = [];
  commands.push(drawRoundedRect(x, y, size, size, radius, PDF_STYLE.brandFill, null, 0));
  commands.push(drawText({
    text: initials,
    x: x + size * 0.18,
    y: y + size * 0.33,
    fontKey: 'F2',
    fontSize: size * 0.26,
    color: 1
  }));
  return commands;
}

function drawMetaChip(x, y, text) {
  const fontSize = PDF_STYLE.chipSize;
  const paddingX = 10;
  const height = 21;
  const width = measureText(text, fontSize, 'bold') + paddingX * 2;

  return {
    width,
    height,
    commands: [
      drawRoundedRect(x, y, width, height, 10.5, PDF_STYLE.chipFill, null, 0),
      drawText({
        text,
        x: x + paddingX,
        y: y + 6.5,
        fontKey: 'F2',
        fontSize,
        color: PDF_STYLE.chipText
      })
    ]
  };
}

function truncateText(text = '', max = 64) {
  const value = String(text || '').trim();
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trim()}…`;
}

function base64ToBytes(base64) {
  if (typeof atob === 'function') {
    return latin1StringToBytes(atob(base64));
  }
  throw new Error('base64ToBytes richiede atob nel browser.');
}

async function loadImageAsJpegBytes(src, options = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return null;
  }

  const baseUrl = options.currentUrl || window.location.href;
  const absoluteUrl = new URL(src, baseUrl).href;
  const response = await fetch(absoluteUrl, { cache: 'force-cache' });
  if (!response.ok) throw new Error(`Immagine non disponibile: ${absoluteUrl}`);
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  try {
    const image = await new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Impossibile caricare immagine: ${absoluteUrl}`));
      img.src = objectUrl;
    });

    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    if (!width || !height) return null;

    const maxCanvasWidth = Math.min(1800, width);
    const scale = Math.min(1, maxCanvasWidth / width);
    const canvasWidth = Math.max(1, Math.round(width * scale));
    const canvasHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const context = canvas.getContext('2d', { alpha: false });
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvasWidth, canvasHeight);
    context.drawImage(image, 0, 0, canvasWidth, canvasHeight);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const base64 = dataUrl.split(',')[1] || '';

    return {
      src,
      absoluteUrl,
      width: canvasWidth,
      height: canvasHeight,
      jpegBytes: base64ToBytes(base64)
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function loadDocumentImages(post, options = {}) {
  const orderedSources = [];
  if (post.heroImage) orderedSources.push(post.heroImage);

  for (const source of post.inlineImageSources || []) {
    if (source && !orderedSources.includes(source)) {
      orderedSources.push(source);
    }
  }

  const assets = new Map();
  for (const source of orderedSources) {
    try {
      const asset = await loadImageAsJpegBytes(source, options);
      if (asset) assets.set(source, asset);
    } catch (error) {
      console.warn('[VDS PDF] Immagine saltata:', source, error);
    }
  }

  return assets;
}

function createPage(kind = 'body') {
  return {
    kind,
    commands: [],
    imageNames: new Set()
  };
}

function buildDocumentLayout(post, images, options = {}) {
  const pageWidth = clampNumber(options.pageWidth, A4.width);
  const pageHeight = clampNumber(options.pageHeight, A4.height);
  const marginLeft = clampNumber(options.marginLeft, A4.marginLeft);
  const marginRight = clampNumber(options.marginRight, A4.marginRight);
  const marginTop = clampNumber(options.marginTop, A4.marginTop);
  const marginBottom = clampNumber(options.marginBottom, A4.marginBottom);
  const contentWidth = pageWidth - marginLeft - marginRight;
  const pages = [];

  let currentPage = null;
  let cursorY = 0;
  let inlineImageCursor = 0;
  const heroAsset = post.heroImage ? images.get(post.heroImage) : null;

  const startPage = (kind = 'body') => {
    currentPage = createPage(kind);
    pages.push(currentPage);
    cursorY = pageHeight - (kind === 'cover' ? marginTop : PDF_STYLE.continuationTop);
  };

  const ensureSpace = (requiredHeight) => {
    if (cursorY - requiredHeight >= marginBottom) return;
    startPage('body');
    drawBodyPageHeader();
  };

  const addWrappedLines = ({
    lines,
    x,
    y,
    fontKey,
    fontSize,
    leading,
    color,
    style,
    justify = false,
    justifyWidth = contentWidth
  }) => {
    let currentY = y;

    lines.forEach((line, index) => {
      const isLast = index === lines.length - 1;
      const spaces = (line.match(/ /g) || []).length;
      const shouldJustify = justify && !isLast && spaces > 1 && line.length > 30;

      if (shouldJustify) {
        const width = measureText(line, fontSize, style);
        const extra = Math.max(0, justifyWidth - width) / spaces;

        currentPage.commands.push(drawTextJustified({
          text: line,
          x,
          y: currentY,
          fontKey,
          fontSize,
          color,
          extraWordSpacing: extra
        }));
      } else {
        currentPage.commands.push(drawText({
          text: line,
          x,
          y: currentY,
          fontKey,
          fontSize,
          color
        }));
      }

      currentY -= leading;
    });

    return currentY;
  };

  const addTextBlock = ({
    text,
    fontKey,
    fontSize,
    leading,
    color,
    style,
    afterGap = 0,
    x = marginLeft,
    maxWidth = contentWidth,
    firstLineX = x,
    justify = false
  }) => {
    const firstLineMaxWidth = maxWidth - (firstLineX - x);
    const lines = wrapText(text, fontSize, maxWidth, style, firstLineMaxWidth);
    const requiredHeight = lines.length * leading + afterGap;
    ensureSpace(requiredHeight);

    const nextY = addWrappedLines({
      lines,
      x,
      y: cursorY,
      fontKey,
      fontSize,
      leading,
      color,
      style,
      justify,
      justifyWidth: maxWidth
    });

    cursorY = nextY - afterGap;
  };

  const addParagraph = (text) => {
    addTextBlock({
      text,
      fontKey: 'F1',
      fontSize: PDF_STYLE.bodySize,
      leading: PDF_STYLE.bodyLeading,
      color: PDF_STYLE.text,
      style: 'regular',
      afterGap: PDF_STYLE.paragraphGap,
      justify: true
    });
  };

  const addHeading = (text, level = 2) => {
    const fontSize = level <= 2 ? PDF_STYLE.headingSize : PDF_STYLE.headingSize - 1.4;
    const leading = level <= 2 ? PDF_STYLE.headingLeading : PDF_STYLE.headingLeading - 1.6;
    ensureSpace(leading * 2 + 14);

    addTextBlock({
      text,
      fontKey: 'F2',
      fontSize,
      leading,
      color: PDF_STYLE.text,
      style: 'bold',
      afterGap: 6,
      justify: false
    });
  };

  const addQuote = (text) => {
    ensureSpace(PDF_STYLE.quoteLeading * 2 + 18);
    currentPage.commands.push(drawLine(marginLeft, cursorY + 2, marginLeft, cursorY - 40, 0.78, 2.2));

    addTextBlock({
      text,
      fontKey: 'F3',
      fontSize: PDF_STYLE.quoteSize,
      leading: PDF_STYLE.quoteLeading,
      color: PDF_STYLE.soft,
      style: 'italic',
      x: marginLeft + 16,
      maxWidth: contentWidth - 16,
      afterGap: PDF_STYLE.quoteGap,
      justify: false
    });
  };

  const addListItem = (bullet, text) => {
    const bulletX = marginLeft;
    const textX = marginLeft + 16;
    ensureSpace(PDF_STYLE.bodyLeading + PDF_STYLE.listGap + 2);

    currentPage.commands.push(drawText({
      text: bullet || '•',
      x: bulletX,
      y: cursorY,
      fontKey: 'F2',
      fontSize: PDF_STYLE.bodySize,
      color: PDF_STYLE.soft
    }));

    addTextBlock({
      text,
      fontKey: 'F1',
      fontSize: PDF_STYLE.bodySize,
      leading: PDF_STYLE.bodyLeading,
      color: PDF_STYLE.text,
      style: 'regular',
      x: textX,
      firstLineX: textX,
      maxWidth: contentWidth - 16,
      afterGap: PDF_STYLE.listGap,
      justify: true
    });
  };

  const addImage = (asset, imageName, maxHeight, radius) => {
    if (!asset) return;

    const drawWidth = contentWidth;
    const drawHeight = Math.min(maxHeight, drawWidth * (asset.height / asset.width));
    ensureSpace(drawHeight + 18);

    currentPage.imageNames.add(imageName);
    currentPage.commands.push(clipRoundedRectImage({
      x: marginLeft,
      y: cursorY - drawHeight,
      width: drawWidth,
      height: drawHeight,
      radius,
      imageName
    }));

    currentPage.commands.push(drawRoundedRect(
      marginLeft,
      cursorY - drawHeight,
      drawWidth,
      drawHeight,
      radius,
      null,
      PDF_STYLE.heroBorder,
      0.7
    ));

    cursorY -= drawHeight + 16;
  };

  const drawCoverHeader = () => {
    currentPage.commands.push(...drawBrandBadge(marginLeft, pageHeight - 42, 22, post.brandInitials));

    currentPage.commands.push(drawText({
      text: post.siteName,
      x: marginLeft + 30,
      y: pageHeight - 27,
      fontKey: 'F2',
      fontSize: 10.2,
      color: PDF_STYLE.soft
    }));

    const rightLabel = post.date || 'Articolo';
    currentPage.commands.push(drawText({
      text: rightLabel,
      x: pageWidth - marginRight - measureText(rightLabel, 10.2, 'regular'),
      y: pageHeight - 27,
      fontKey: 'F1',
      fontSize: 10.2,
      color: PDF_STYLE.muted
    }));

    currentPage.commands.push(drawLine(
      marginLeft,
      pageHeight - 52,
      pageWidth - marginRight,
      pageHeight - 52,
      PDF_STYLE.divider,
      0.85
    ));
  };

  const drawBodyPageHeader = () => {
    currentPage.commands.push(...drawBrandBadge(marginLeft, pageHeight - 40, 18, post.brandInitials));

    currentPage.commands.push(drawText({
      text: truncateText(post.title, 54),
      x: marginLeft + 26,
      y: pageHeight - 27,
      fontKey: 'F1',
      fontSize: PDF_STYLE.headerSize,
      color: PDF_STYLE.muted
    }));

    currentPage.commands.push(drawLine(
      marginLeft,
      pageHeight - 48,
      pageWidth - marginRight,
      pageHeight - 48,
      PDF_STYLE.divider,
      0.8
    ));
  };

  const drawFooter = (page, index, total) => {
    const lineY = 34;
    const footerY = 18;
    const pageLabel = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

    const email = truncateText(post.contactEmail || '', 44);
    const phone = truncateText(post.contactPhone || '', 24);

    page.commands.push(drawLine(
      marginLeft,
      lineY,
      pageWidth - marginRight,
      lineY,
      PDF_STYLE.divider,
      0.8
    ));

    if (email) {
      page.commands.push(drawText({
        text: email,
        x: marginLeft,
        y: footerY,
        fontKey: 'F1',
        fontSize: PDF_STYLE.footerSize,
        color: PDF_STYLE.muted
      }));
    }

    if (phone) {
      const phoneWidth = measureText(phone, PDF_STYLE.footerSize, 'regular');
      const phoneX = (pageWidth - phoneWidth) / 2;

      page.commands.push(drawText({
        text: phone,
        x: phoneX,
        y: footerY,
        fontKey: 'F1',
        fontSize: PDF_STYLE.footerSize,
        color: PDF_STYLE.muted
      }));
    }

    page.commands.push(drawText({
      text: pageLabel,
      x: pageWidth - marginRight - measureText(pageLabel, PDF_STYLE.footerSize, 'regular'),
      y: footerY,
      fontKey: 'F1',
      fontSize: PDF_STYLE.footerSize,
      color: PDF_STYLE.muted
    }));
  };

  startPage('cover');
  drawCoverHeader();

  if (post.category) {
    const chip = drawMetaChip(marginLeft, cursorY - 18, post.category);
    currentPage.commands.push(...chip.commands);
  }

  cursorY -= 42;

  addTextBlock({
    text: post.title,
    fontKey: 'F2',
    fontSize: PDF_STYLE.coverTitleSize,
    leading: PDF_STYLE.coverTitleLeading,
    color: PDF_STYLE.text,
    style: 'bold',
    afterGap: 12,
    justify: false
  });

  if (post.excerpt) {
    addTextBlock({
      text: post.excerpt,
      fontKey: 'F1',
      fontSize: PDF_STYLE.coverExcerptSize,
      leading: PDF_STYLE.coverExcerptLeading,
      color: PDF_STYLE.soft,
      style: 'regular',
      afterGap: 14,
      justify: false
    });
  }

  const metaRow = [post.date, post.author].filter(Boolean).join(' · ');
  if (metaRow) {
    addTextBlock({
      text: metaRow,
      fontKey: 'F1',
      fontSize: PDF_STYLE.metaSize,
      leading: 14,
      color: PDF_STYLE.muted,
      style: 'regular',
      afterGap: 18,
      justify: false
    });
  }

  if (heroAsset) {
    addImage(heroAsset, 'ImHero', PDF_STYLE.coverHeroMaxHeight, PDF_STYLE.heroRadius);
  }

  currentPage.commands.push(drawLine(
    marginLeft,
    cursorY,
    pageWidth - marginRight,
    cursorY,
    PDF_STYLE.divider,
    0.8
  ));
  cursorY -= 18;

  const introParagraph = post.excerpt && post.excerpt.length < (post.contentBlocks?.[0]?.text || '').length
    ? post.contentBlocks?.find((block) => block.type === 'paragraph')
    : null;

  if (introParagraph?.text) {
    addParagraph(introParagraph.text);
  }

  startPage('body');
  drawBodyPageHeader();

  const blocks = Array.isArray(post.contentBlocks) && post.contentBlocks.length
    ? post.contentBlocks.slice(introParagraph ? 1 : 0)
    : [{ type: 'paragraph', text: post.contentText || 'Contenuto non disponibile.' }];

  for (const block of blocks) {
    if (block.type === 'image') {
      const asset = images.get(block.src);
      if (asset) {
        inlineImageCursor += 1;
        addImage(asset, `ImInline${inlineImageCursor}`, PDF_STYLE.bodyHeroMaxHeight, PDF_STYLE.inlineRadius);
      }
      continue;
    }

    if (block.type === 'heading') {
      addHeading(block.text, block.level || 3);
      continue;
    }

    if (block.type === 'quote') {
      addQuote(block.text);
      continue;
    }

    if (block.type === 'listItem') {
      addListItem(block.bullet, block.text);
      continue;
    }

    addParagraph(block.text);
  }

  pages.forEach((page, index) => drawFooter(page, index, pages.length));
  return pages;
}

function buildStringObject(content) {
  return asciiBytes(content);
}

function buildStreamObject(dict, streamBytes) {
  return concatBytes([
    asciiBytes(`${dict}\nstream\n`),
    streamBytes,
    asciiBytes('\nendstream')
  ]);
}

function buildPdfBytesFromLayout(post, pages, images, options = {}) {
  const pageWidth = clampNumber(options.pageWidth, A4.width);
  const pageHeight = clampNumber(options.pageHeight, A4.height);
  const title = post.title || 'Post';
  const creationDate = formatPdfDate(new Date());

  const objects = [];
  const pushObject = (contentBytes) => {
    objects.push(contentBytes);
    return objects.length;
  };

  const catalogId = pushObject(buildStringObject(''));
  const pagesId = pushObject(buildStringObject(''));
  const pageIds = pages.map(() => pushObject(buildStringObject('')));
  const contentIds = pages.map(() => pushObject(buildStringObject('')));
  const fontIds = FONT_RESOURCES.map((font) =>
    pushObject(buildStringObject(`<< /Type /Font /Subtype /Type1 /BaseFont /${font.baseFont} /Encoding /WinAnsiEncoding >>`))
  );

  const imageEntries = [];
  if (post.heroImage) {
    const asset = images.get(post.heroImage);
    if (asset) imageEntries.push({ name: 'ImHero', asset, objectId: pushObject(buildStringObject('')) });
  }

  let inlineIndex = 0;
  for (const source of post.inlineImageSources || []) {
    const asset = images.get(source);
    if (!asset) continue;
    inlineIndex += 1;
    imageEntries.push({ name: `ImInline${inlineIndex}`, asset, objectId: pushObject(buildStringObject('')) });
  }

  const infoId = pushObject(buildStringObject(
    `<< /Title (${pdfEscapeText(toWinAnsi(title))}) /Producer (${pdfEscapeText(toWinAnsi('VDS Vanilla Engine Editorial PDF Exporter'))}) /CreationDate (${creationDate}) >>`
  ));

  objects[catalogId - 1] = buildStringObject(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  objects[pagesId - 1] = buildStringObject(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`);

  const fontDict = FONT_RESOURCES.map((font, index) => `/${font.key} ${fontIds[index]} 0 R`).join(' ');
  const imageMap = new Map(imageEntries.map((entry) => [entry.name, entry]));

  imageEntries.forEach((entry) => {
    const { asset, objectId } = entry;
    const dict = `<< /Type /XObject /Subtype /Image /Width ${asset.width} /Height ${asset.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${asset.jpegBytes.length} >>`;
    objects[objectId - 1] = buildStreamObject(dict, asset.jpegBytes);
  });

  pageIds.forEach((pageId, index) => {
    const page = pages[index];
    const streamBytes = asciiBytes(page.commands.join('\n'));
    objects[contentIds[index] - 1] = buildStreamObject(`<< /Length ${streamBytes.length} >>`, streamBytes);

    const xObjectNames = Array.from(page.imageNames).filter((name) => imageMap.has(name));
    const xObjectDict = xObjectNames.length
      ? `/XObject << ${xObjectNames.map((name) => `/${name} ${imageMap.get(name).objectId} 0 R`).join(' ')} >>`
      : '';

    objects[pageId - 1] = buildStringObject(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth.toFixed(2)} ${pageHeight.toFixed(2)}] /Resources << /Font << ${fontDict} >> ${xObjectDict} >> /Contents ${contentIds[index]} 0 R >>`
    );
  });

  const objectBodies = objects.map((objectBytes, index) => concatBytes([
    asciiBytes(`${index + 1} 0 obj\n`),
    objectBytes,
    asciiBytes('\nendobj\n')
  ]));

  const header = asciiBytes('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const offsets = [0];
  let runningOffset = header.length;

  objectBodies.forEach((body) => {
    offsets.push(runningOffset);
    runningOffset += body.length;
  });

  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index < offsets.length; index += 1) {
    xref += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
  }

  const xrefBytes = asciiBytes(xref);
  const trailerBytes = asciiBytes(
    `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${runningOffset}\n%%EOF`
  );

  return concatBytes([header, ...objectBodies, xrefBytes, trailerBytes]);
}

export async function buildPostPdfBytes(postInput, options = {}) {
  const normalizedPost = normalizePostForPdf(postInput, options);
  const images = await loadDocumentImages(normalizedPost, options);
  const pages = buildDocumentLayout(normalizedPost, images, options);
  const bytes = buildPdfBytesFromLayout(normalizedPost, pages, images, options);

  return {
    bytes,
    fileName: normalizedPost.fileName,
    normalizedPost
  };
}

export async function downloadPostPdf(postInput, options = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('downloadPostPdf richiede un ambiente browser.');
  }

  const { bytes, fileName, normalizedPost } = await buildPostPdfBytes(postInput, options);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  anchor.href = href;
  anchor.download = fileName;
  anchor.rel = 'noopener';

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => URL.revokeObjectURL(href), 1500);

  return { fileName, normalizedPost };
}

export function createPdfIconSvg() {
  return `
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"></path>
      <path d="M14 2v5h5"></path>
      <path d="M12 11v6"></path>
      <path d="M9.5 14.5 12 17l2.5-2.5"></path>
    </svg>
  `.trim();
}

export function createPostPdfButton({ label = 'PDF', className = 'post-pdf-download', title = 'Download PDF' } = {}) {
  if (typeof document === 'undefined') {
    throw new Error('createPostPdfButton richiede un ambiente browser.');
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', title);
  button.setAttribute('title', title);
  button.innerHTML = `${createPdfIconSvg()}<span>${label}</span>`;
  return button;
}