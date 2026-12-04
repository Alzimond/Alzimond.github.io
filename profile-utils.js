/* Display helpers only; no editing or draft functionality. */
(() => {
'use strict';
const clone=value=>JSON.parse(JSON.stringify(value));
const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function safeUrl(value, image = false) {
    const raw = String(value || '').trim();
    if (!raw || /[\u0000-\u001f\u007f]/.test(raw)) return '';
    if (image && /^data:image\/(png|jpe?g|webp|gif);base64,[a-z\d+/=\s]+$/i.test(raw)) return raw;
    try {
      const url = new URL(raw, location.href);
      if (['http:','https:'].includes(url.protocol) || (!image && url.protocol === 'mailto:')) return raw;
      if (url.protocol === 'file:' && !/^[a-z][\w+.-]*:/i.test(raw) && !raw.startsWith('//')) return raw;
    } catch { /* Invalid input is omitted. */ }
    return '';
  }

  function interpolate(value, profile, asHtml = false) {
    return String(value || '').replace(/\{\{(name|role|affiliation|email|address)\}\}/g, (_, key) => asHtml ? escape(profile[key]) : String(profile[key] || ''));
  }
  function cleanHtml(html, profile) {
    const doc = new DOMParser().parseFromString(interpolate(html, profile, true), 'text/html');
    const tags = new Set('p a b strong i em u s del sup sub span br ul ol li dl dt dd blockquote code pre figure figcaption img div table thead tbody tfoot tr th td caption abbr details summary math mrow mi mn mo mtext mfrac msqrt mroot msup msub msubsup munderover munder mover mtable mtr mtd mspace mfenced semantics annotation'.split(' '));
    const attrs = new Set('href src alt width height title class colspan rowspan scope display xmlns mathvariant encoding open start'.split(' '));
    for (const el of [...doc.body.querySelectorAll('*')]) {
      if (!tags.has(el.localName)) { el.remove(); continue; }
      for (const attr of [...el.attributes]) {
        if (!attrs.has(attr.name)) el.removeAttribute(attr.name);
      }
      if (el.hasAttribute('href')) {
        const url = safeUrl(el.getAttribute('href'));
        if (url) el.setAttribute('href', url); else el.removeAttribute('href');
      }
      if (el.hasAttribute('src')) {
        const url = safeUrl(el.getAttribute('src'), true);
        if (url) el.setAttribute('src', url); else el.removeAttribute('src');
      }
      if (el.localName === 'img') { el.setAttribute('loading','lazy'); if (!el.hasAttribute('alt')) el.setAttribute('alt',''); }
      if (el.localName === 'a' && el.getAttribute('href')?.startsWith('http')) el.setAttribute('rel','noopener noreferrer');
    }
    return doc.body.innerHTML;
  }


window.MathWikiContent={clone,escape,safeUrl,interpolate,cleanHtml};
})();
