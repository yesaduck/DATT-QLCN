import { useEffect } from 'react';
import { useTranslation } from '../config/i18n';
import { translateUiPhrase } from '../config/uiPhrases';
import { APP_UI_PHRASES } from '../config/appUiPhrases';

const VIETNAMESE_CHAR_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'TEXTAREA', 'INPUT', 'CODE', 'PRE']);
const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label'];

const GOOGLE_LANG_MAP = {
  zh: 'zh-CN',
};

const sourceTextMap = new WeakMap();
const lastWrittenTextMap = new WeakMap();
const sourceAttrMap = new WeakMap();
const lastWrittenAttrMap = new WeakMap();

const memCache = new Map(); // lang -> Map<source, translated>
const inflightRequests = new Map(); // `${lang}::${text}` -> Promise<string|null>
const prewarmedLangs = new Set();
const prewarmPromises = new Map();

function getCacheForLang(lang) {
  if (memCache.has(lang)) return memCache.get(lang);
  const map = new Map();
  try {
    const raw = localStorage.getItem(`taskflow_tr_v1_${lang}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        for (const [k, v] of Object.entries(parsed)) {
          if (typeof v === 'string') map.set(k, v);
        }
      }
    }
  } catch {
    // ignore storage errors
  }
  memCache.set(lang, map);
  return map;
}

let persistTimer = null;
function schedulePersistCache(lang) {
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    try {
      const map = memCache.get(lang);
      if (!map) return;
      // Store up to 1500 cached phrases per language so whole-app UI + tasks stay cached
      const entries = Array.from(map.entries()).slice(-1500);
      localStorage.setItem(`taskflow_tr_v1_${lang}`, JSON.stringify(Object.fromEntries(entries)));
    } catch {
      // ignore quota errors
    }
  }, 250);
}

function isSkippedElement(el) {
  if (!el) return true;
  if (el.closest?.('[data-no-translate="true"]')) return true;
  if (el.isContentEditable) return true;
  return SKIP_TAGS.has(el.tagName);
}

function shouldAutoTranslate(trimmed) {
  if (!trimmed || trimmed.length < 2 || trimmed.length > 500) return false;
  if (!VIETNAMESE_CHAR_RE.test(trimmed)) return false;
  if (/^\S+@\S+\.\S+$/.test(trimmed)) return false;
  if (/^https?:\/\//i.test(trimmed)) return false;
  return true;
}

function getSourceText(node) {
  const current = node.nodeValue ?? '';
  if (!sourceTextMap.has(node)) {
    sourceTextMap.set(node, current);
    return current;
  }
  if (lastWrittenTextMap.has(node) && current !== lastWrittenTextMap.get(node)) {
    sourceTextMap.set(node, current);
    lastWrittenTextMap.delete(node);
    return current;
  }
  return sourceTextMap.get(node);
}

function getSourceAttr(el, attr) {
  let attrMap = sourceAttrMap.get(el);
  if (!attrMap) {
    attrMap = {};
    sourceAttrMap.set(el, attrMap);
  }
  let writtenMap = lastWrittenAttrMap.get(el);
  if (!writtenMap) {
    writtenMap = {};
    lastWrittenAttrMap.set(el, writtenMap);
  }
  const current = el.getAttribute(attr);
  if (current === null) return null;
  if (!(attr in attrMap)) {
    attrMap[attr] = current;
    return current;
  }
  if (attr in writtenMap && current !== writtenMap[attr]) {
    attrMap[attr] = current;
    delete writtenMap[attr];
    return current;
  }
  return attrMap[attr];
}

async function fetchSingleTranslation(trimmedText, lang) {
  const cache = getCacheForLang(lang);
  if (cache.has(trimmedText)) return cache.get(trimmedText);

  const key = `${lang}::${trimmedText}`;
  if (inflightRequests.has(key)) return inflightRequests.get(key);

  const target = GOOGLE_LANG_MAP[lang] || lang;
  const promise = (async () => {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=vi&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(trimmedText)}`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      const translated = Array.isArray(data?.[0])
        ? data[0].map((part) => (Array.isArray(part) ? part[0] : '')).join('')
        : null;
      if (translated && typeof translated === 'string') {
        const clean = translated.trim();
        if (clean) {
          cache.set(trimmedText, clean);
          schedulePersistCache(lang);
          return clean;
        }
      }
    } catch {
      // fail silently offline or blocked
    } finally {
      inflightRequests.delete(key);
    }
    return null;
  })();

  inflightRequests.set(key, promise);
  return promise;
}

async function fetchBatchTranslations(phrases, lang) {
  if (!phrases || phrases.length === 0 || lang === 'vi') return;
  const cache = getCacheForLang(lang);
  const target = GOOGLE_LANG_MAP[lang] || lang;

  const singleLine = [];
  const multiLine = [];

  for (const raw of phrases) {
    const p = raw?.trim();
    if (!p || cache.has(p) || translateUiPhrase(p, lang) !== null || !shouldAutoTranslate(p)) continue;
    if (p.includes('\n') || p.includes('\r')) {
      multiLine.push(p);
    } else {
      singleLine.push(p);
    }
  }

  // Pack single-line phrases into chunks of up to 24 lines / 1400 chars
  const chunks = [];
  let current = [];
  let currentLen = 0;
  for (const p of singleLine) {
    if (current.length >= 24 || (currentLen + p.length + 1 > 1400 && current.length > 0)) {
      chunks.push(current);
      current = [];
      currentLen = 0;
    }
    current.push(p);
    currentLen += p.length + 1;
  }
  if (current.length > 0) chunks.push(current);

  const runChunk = async (chunk) => {
    if (chunk.length === 1) {
      await fetchSingleTranslation(chunk[0], lang);
      return;
    }
    try {
      const joined = chunk.join('\n');
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=vi&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(joined)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const translatedFull = Array.isArray(data?.[0])
        ? data[0].map((part) => (Array.isArray(part) ? part[0] : '')).join('')
        : '';
      const lines = translatedFull.split('\n').map((s) => s.trim());
      if (lines.length === chunk.length && lines.every(Boolean)) {
        chunk.forEach((src, idx) => cache.set(src, lines[idx]));
        schedulePersistCache(lang);
        return;
      }
    } catch {
      // fall back below
    }
    await Promise.all(chunk.map((src) => fetchSingleTranslation(src, lang)));
  };

  const CONCURRENCY = 8;
  for (let i = 0; i < chunks.length; i += CONCURRENCY) {
    await Promise.all(chunks.slice(i, i + CONCURRENCY).map(runChunk));
  }
  if (multiLine.length > 0) {
    await Promise.all(multiLine.map((src) => fetchSingleTranslation(src, lang)));
  }
}

function collectVisibleBodyVietnameseStrings() {
  const found = new Set();
  if (typeof document === 'undefined' || !document.body) return [];

  if (document.title && shouldAutoTranslate(document.title.trim())) {
    found.add(document.title.trim());
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let node = walker.nextNode();
  while (node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!isSkippedElement(node.parentElement)) {
        const src = getSourceText(node).trim();
        if (shouldAutoTranslate(src)) found.add(src);
      }
    } else if (node instanceof Element && !node.closest?.('[data-no-translate="true"]')) {
      for (const attr of TRANSLATABLE_ATTRS) {
        if (!node.hasAttribute(attr)) continue;
        const src = getSourceAttr(node, attr)?.trim();
        if (src && shouldAutoTranslate(src)) found.add(src);
      }
    }
    node = walker.nextNode();
  }
  return Array.from(found);
}

/**
 * Pre-translates all static app UI strings + all currently visible page text for `lang`
 * so switching language synchronizes the entire application simultaneously without gradual delay.
 */
export async function prewarmLanguage(lang, timeoutMs = 4000) {
  if (!lang || lang === 'vi') return;
  if (prewarmedLangs.has(lang) && collectVisibleBodyVietnameseStrings().every((s) =>
    translateUiPhrase(s, lang) !== null || getCacheForLang(lang).has(s)
  )) {
    return;
  }

  if (prewarmPromises.has(lang)) {
    await Promise.race([
      prewarmPromises.get(lang),
      new Promise((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
    return;
  }

  const visibleStrings = collectVisibleBodyVietnameseStrings();
  const combined = Array.from(new Set([...visibleStrings, ...APP_UI_PHRASES]));

  const work = fetchBatchTranslations(combined, lang).then(() => {
    prewarmedLangs.add(lang);
  }).finally(() => {
    prewarmPromises.delete(lang);
  });

  prewarmPromises.set(lang, work);
  await Promise.race([
    work,
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

export default function GlobalTranslator() {
  const { lang } = useTranslation();

  useEffect(() => {
    let active = true;
    const pendingAsyncTargets = new Set();
    let flushScheduled = false;

    const writeTextNode = (node, value) => {
      lastWrittenTextMap.set(node, value);
      if (node.nodeValue === value) return;
      node.nodeValue = value;
    };

    const writeAttr = (el, attr, value) => {
      let writtenMap = lastWrittenAttrMap.get(el);
      if (!writtenMap) {
        writtenMap = {};
        lastWrittenAttrMap.set(el, writtenMap);
      }
      writtenMap[attr] = value;
      if (el.getAttribute(attr) === value) return;
      el.setAttribute(attr, value);
    };

    const translateRaw = (rawText) => {
      if (!rawText || !rawText.trim()) return { text: rawText, needsAsync: false };
      if (lang === 'vi') return { text: rawText, needsAsync: false };

      const direct = translateUiPhrase(rawText, lang);
      if (direct !== null) return { text: direct, needsAsync: false };

      const trimmed = rawText.trim();
      const cache = getCacheForLang(lang);
      if (cache.has(trimmed)) {
        return { text: rawText.replace(trimmed, cache.get(trimmed)), needsAsync: false };
      }

      if (shouldAutoTranslate(trimmed)) {
        return { text: rawText, needsAsync: true };
      }

      return { text: rawText, needsAsync: false };
    };

    const scheduleAsyncFlush = () => {
      if (flushScheduled || pendingAsyncTargets.size === 0 || lang === 'vi') return;
      flushScheduled = true;
      queueMicrotask(async () => {
        flushScheduled = false;
        if (!active || lang === 'vi') return;
        const items = Array.from(pendingAsyncTargets);
        pendingAsyncTargets.clear();

        const byPhrase = new Map();
        for (const item of items) {
          const raw = item.type === 'text'
            ? sourceTextMap.get(item.node)
            : sourceAttrMap.get(item.el)?.[item.attr];
          if (!raw) continue;
          const trimmed = raw.trim();
          if (!shouldAutoTranslate(trimmed)) continue;
          if (!byPhrase.has(trimmed)) byPhrase.set(trimmed, []);
          byPhrase.get(trimmed).push({ ...item, raw });
        }

        const uniquePhrases = Array.from(byPhrase.keys());
        if (uniquePhrases.length === 0) return;

        await fetchBatchTranslations(uniquePhrases, lang);
        if (!active || lang === 'vi') return;

        // Atomic DOM update: apply all translated nodes together in a single frame
        const cache = getCacheForLang(lang);
        for (const [phrase, targets] of byPhrase.entries()) {
          const translated = cache.get(phrase);
          if (!translated) continue;
          for (const t of targets) {
            const replaced = t.raw.replace(phrase, translated);
            if (t.type === 'text') {
              if (t.node.isConnected) writeTextNode(t.node, replaced);
            } else if (t.el.isConnected) {
              writeAttr(t.el, t.attr, replaced);
            }
          }
        }
      });
    };

    const processTextNode = (node) => {
      const parent = node.parentElement;
      if (isSkippedElement(parent)) return;
      const source = getSourceText(node);
      if (!source || !source.trim()) return;

      if (lang === 'vi') {
        writeTextNode(node, source);
        return;
      }

      const { text, needsAsync } = translateRaw(source);
      if (text !== node.nodeValue) {
        writeTextNode(node, text);
      } else {
        lastWrittenTextMap.set(node, text);
      }
      if (needsAsync) {
        pendingAsyncTargets.add({ type: 'text', node });
      }
    };

    const processElementAttrs = (el) => {
      if (!(el instanceof Element)) return;
      if (el.closest?.('[data-no-translate="true"]')) return;
      for (const attr of TRANSLATABLE_ATTRS) {
        if (!el.hasAttribute(attr)) continue;
        const source = getSourceAttr(el, attr);
        if (!source || !source.trim()) continue;
        if (lang === 'vi') {
          writeAttr(el, attr, source);
          continue;
        }
        const { text, needsAsync } = translateRaw(source);
        writeAttr(el, attr, text);
        if (needsAsync) {
          pendingAsyncTargets.add({ type: 'attr', el, attr });
        }
      }
    };

    const walkSubtree = (root) => {
      if (!root) return;
      if (root.nodeType === Node.TEXT_NODE) {
        processTextNode(root);
        return;
      }
      if (root instanceof Element) {
        if (isSkippedElement(root) && root.tagName !== 'BODY') {
          if (root.tagName === 'INPUT' || root.tagName === 'TEXTAREA') {
            processElementAttrs(root);
          }
          return;
        }
        processElementAttrs(root);
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
        let current = walker.nextNode();
        while (current) {
          if (current.nodeType === Node.TEXT_NODE) {
            processTextNode(current);
          } else if (current instanceof Element) {
            processElementAttrs(current);
          }
          current = walker.nextNode();
        }
      }
    };

    // Translate document.title
    const titleEl = document.querySelector('title');
    if (titleEl) {
      const currentTitle = document.title;
      if (!sourceTextMap.has(titleEl)) {
        sourceTextMap.set(titleEl, currentTitle);
      } else if (lastWrittenTextMap.has(titleEl) && currentTitle !== lastWrittenTextMap.get(titleEl)) {
        sourceTextMap.set(titleEl, currentTitle);
      }
      const sourceTitle = sourceTextMap.get(titleEl);
      if (lang === 'vi') {
        lastWrittenTextMap.set(titleEl, sourceTitle);
        document.title = sourceTitle;
      } else {
        const { text, needsAsync } = translateRaw(sourceTitle);
        lastWrittenTextMap.set(titleEl, text);
        if (text !== document.title) {
          document.title = text;
        }
        if (needsAsync) {
          fetchSingleTranslation(sourceTitle.trim(), lang).then((translated) => {
            if (active && translated) {
              lastWrittenTextMap.set(titleEl, translated);
              document.title = translated;
            }
          });
        }
      }
    }

    // Initial pass across entire document.body
    walkSubtree(document.body);
    scheduleAsyncFlush();

    // Pre-warm remaining hidden UI routes in background if page loaded directly in another language
    if (lang !== 'vi' && !prewarmedLangs.has(lang)) {
      prewarmLanguage(lang);
    }

    const observer = new MutationObserver((mutations) => {
      if (!active) return;
      for (const m of mutations) {
        if (m.type === 'characterData') {
          processTextNode(m.target);
        } else if (m.type === 'attributes') {
          if (TRANSLATABLE_ATTRS.includes(m.attributeName)) {
            processElementAttrs(m.target);
          }
        } else if (m.type === 'childList') {
          m.addedNodes.forEach((added) => walkSubtree(added));
        }
      }
      scheduleAsyncFlush();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: TRANSLATABLE_ATTRS,
    });

    return () => {
      active = false;
      observer.disconnect();
    };
  }, [lang]);

  return null;
}
