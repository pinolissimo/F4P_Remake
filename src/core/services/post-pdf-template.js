function decodeEntities(text = '') {
  return String(text)
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)));
}

function firstDefined(...values) {
  return values.find((value) => value !== undefined && value !== null && String(value).trim() !== '');
}

function normalizeDate(value) {
  if (!value) return '';

  if (typeof value === 'string') {
    const trimmed = value.trim();
    const date = new Date(trimmed);
    if (!Number.isNaN(date.getTime())) {
      return new Intl.DateTimeFormat('it-IT', {
        year: 'numeric',
        month: 'long',
        day: '2-digit'
      }).format(date);
    }
    return trimmed;
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return new Intl.DateTimeFormat('it-IT', {
      year: 'numeric',
      month: 'long',
      day: '2-digit'
    }).format(value);
  }

  return String(value);
}

function sanitizeFilenamePart(value, fallback = 'post') {
  return String(value || fallback)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || fallback;
}

function normalizeWhitespace(value = '') {
  return decodeEntities(String(value))
    .replace(/\r/g, '')
    .replace(/[\t\f\v]+/g, ' ')
    .replace(/\u00A0/g, ' ')
    .replace(/[ ]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function cleanTextForPdf(value = '') {
  return normalizeWhitespace(value)
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
    .replace(/[\u2600-\u27BF]/gu, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[ ]+([,.;:!?])/g, '$1')
    .replace(/\s*\n\s*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function splitLines(text = '') {
  return cleanTextForPdf(text)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function htmlToPlainText(html = '') {
  return cleanTextForPdf(
    String(html)
      .replace(/<\s*br\s*\/?\s*>/gi, '\n')
      .replace(/<\/(p|div|section|article|li|blockquote|h1|h2|h3|h4|h5|h6)>/gi, '\n')
      .replace(/<li[^>]*>/gi, '• ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\n\s+\n/g, '\n\n')
  );
}

function extractImageSources(html = '') {
  const sources = [];
  String(html).replace(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi, (_, src) => {
    if (src && !sources.includes(src.trim())) {
      sources.push(src.trim());
    }
    return _;
  });
  return sources;
}

function deriveInitials(value = 'VDS') {
  const initials = String(value || 'VDS')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();

  return initials || 'VDS';
}

function normalizeUrl(value = '') {
  const url = String(value || '').trim();
  if (!url) return '';
  if (/localhost|127\.0\.0\.1/i.test(url)) return '';
  return url;
}

function toDisplayUrl(value = '') {
  return normalizeUrl(value).replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

function pushTextBlocks(blocks, type, text, extra = {}) {
  for (const line of splitLines(text)) {
    blocks.push({ type, text: line, ...extra });
  }
}

function looksLikeHeading(text = '') {
  const value = cleanTextForPdf(text);
  if (!value) return false;
  if (value.length > 90) return false;
  if (/^[A-Z0-9\s'’“”\-–—,:;!?]+$/.test(value) && value.length >= 6) return true;
  if (/[:?]$/.test(value) && !/[.!]$/.test(value)) return true;
  return false;
}

function parseHtmlToBlocks(html = '') {
  const source = String(html || '').trim();
  if (!source) return [];

  const blocks = [];

  if (typeof DOMParser !== 'undefined') {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(`<body>${source}</body>`, 'text/html');
      const root = doc.body;

      const walk = (node) => {
        if (!node) return;
        if (node.nodeType !== 1) return;

        const tag = node.tagName.toLowerCase();

        if (/^h[1-6]$/.test(tag)) {
          pushTextBlocks(blocks, 'heading', node.textContent || '', { level: Number(tag.slice(1)) });
          return;
        }

        if (tag === 'img') {
          const src = node.getAttribute('src');
          if (src) blocks.push({ type: 'image', src: src.trim() });
          return;
        }

        if (tag === 'ul' || tag === 'ol') {
          Array.from(node.children).forEach((child, index) => {
            if (child.tagName?.toLowerCase() !== 'li') return;
            const prefix = tag === 'ol' ? `${index + 1}.` : '•';
            pushTextBlocks(blocks, 'listItem', child.textContent || '', { bullet: prefix });
            Array.from(child.querySelectorAll('img')).forEach((image) => {
              const src = image.getAttribute('src');
              if (src) blocks.push({ type: 'image', src: src.trim() });
            });
          });
          return;
        }

        if (tag === 'blockquote') {
          pushTextBlocks(blocks, 'quote', node.textContent || '');
          Array.from(node.querySelectorAll(':scope img')).forEach((image) => {
            const src = image.getAttribute('src');
            if (src) blocks.push({ type: 'image', src: src.trim() });
          });
          return;
        }

        if (['p', 'div', 'section', 'article', 'figcaption'].includes(tag)) {
          const clone = node.cloneNode(true);
          clone.querySelectorAll('br').forEach((item) => item.replaceWith('\n'));
          const text = cleanTextForPdf(clone.textContent || '');
          if (text) {
            if (looksLikeHeading(text)) {
              blocks.push({ type: 'heading', text, level: 3 });
            } else {
              blocks.push({ type: 'paragraph', text });
            }
          }
          Array.from(node.querySelectorAll(':scope > img')).forEach((image) => {
            const src = image.getAttribute('src');
            if (src) blocks.push({ type: 'image', src: src.trim() });
          });
          return;
        }

        Array.from(node.children).forEach(walk);
      };

      Array.from(root.children).forEach(walk);
    } catch (_) {
      // fallback sotto
    }
  }

  if (!blocks.length) {
    const segments = htmlToPlainText(source)
      .split(/\n{2,}/)
      .map((line) => line.trim())
      .filter(Boolean);

    for (const segment of segments) {
      const listMatch = segment.match(/^([•\-]|\d+\.)\s+(.*)$/);
      if (listMatch) {
        blocks.push({ type: 'listItem', bullet: listMatch[1], text: listMatch[2] });
        continue;
      }

      if (looksLikeHeading(segment)) {
        blocks.push({ type: 'heading', text: segment, level: 3 });
        continue;
      }

      blocks.push({ type: 'paragraph', text: segment });
    }
  }

  return blocks
    .filter((block, index, items) => {
      if (block.type === 'image') {
        return Boolean(block.src) && items.findIndex((item) => item.type === 'image' && item.src === block.src) === index;
      }
      return Boolean(cleanTextForPdf(block.text || ''));
    })
    .map((block) => ({
      ...block,
      text: block.text ? cleanTextForPdf(block.text) : block.text
    }));
}

function deriveExcerpt(contentBlocks, fallback = '') {
  if (fallback) return cleanTextForPdf(fallback);
  const firstParagraph = (contentBlocks || []).find((block) => block.type === 'paragraph' && block.text);
  if (!firstParagraph) return '';
  const text = cleanTextForPdf(firstParagraph.text);
  if (text.length <= 220) return text;
  return `${text.slice(0, 217).trim()}…`;
}

export function normalizePostForPdf(post = {}, options = {}) {
  const title = cleanTextForPdf(firstDefined(post.title, post.name, post.headline, options.fallbackTitle, 'Post'));
  const category = cleanTextForPdf(firstDefined(
    post.categoryLabel,
    post.category_name,
    post.category,
    post.section,
    post.topic,
    ''
  ));
  const date = normalizeDate(firstDefined(post.dateDisplay, post.publishedAt, post.date, post.createdAt, ''));
  const htmlContent = firstDefined(post.contentHtml, post.html, post.content, post.body, post.text, '');
  const contentBlocks = parseHtmlToBlocks(htmlContent);
  const excerpt = deriveExcerpt(contentBlocks, firstDefined(post.excerpt, post.summary, post.description, ''));
  const contentText = htmlToPlainText(htmlContent);
  const currentUrl = normalizeUrl(firstDefined(options.currentUrl, ''));
  const siteUrl = normalizeUrl(firstDefined(options.siteUrl, currentUrl, 'https://www.visualdesignstudio.es'));
  const contactEmail = cleanTextForPdf(firstDefined(options.contactEmail, post.contactEmail, 'info@visualdesignstudio.es'));
  const contactPhone = cleanTextForPdf(firstDefined(options.contactPhone, post.contactPhone, '+34 646 457 747'));
  const author = cleanTextForPdf(firstDefined(post.author, post.authorName, options.author, ''));
  const siteName = cleanTextForPdf(firstDefined(options.siteName, 'Visual Design Studio')) || 'Visual Design Studio';
  const generatedAt = normalizeDate(new Date());
  const safeTitle = sanitizeFilenamePart(title, 'post');
  const safeDate = sanitizeFilenamePart(date || new Date().toISOString().slice(0, 10), 'date');
  const heroImage = String(firstDefined(post.image, post.coverImage, post.thumbnail, post.featuredImage, '') || '').trim();
  const inlineImageSources = extractImageSources(htmlContent).filter((src) => src !== heroImage);
  const brandInitials = cleanTextForPdf(firstDefined(options.brandInitials, deriveInitials(siteName), 'VDS'));

  return {
    title,
    category,
    date,
    excerpt,
    contentText,
    contentBlocks,
    heroImage,
    inlineImageSources,
    currentUrl,
    siteUrl,
    siteUrlLabel: toDisplayUrl(siteUrl),
    contactEmail,
    contactPhone,
    author,
    siteName,
    brandInitials,
    generatedAt,
    fileName: `${safeDate}-${safeTitle}.pdf`
  };
}