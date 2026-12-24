/**
 * Share buttons that load nothing from anyone else: plain links, plus the phone's own share sheet.
 * Used after every article (blog.js) and for quiz and planner results.
 */
import { tr } from './text.js';

const pageUrl = () => (document.querySelector('link[rel="canonical"]') || location).href.split('#')[0];

function button(tag, label, props) {
  const el = document.createElement(tag);
  el.className = 'b-share__btn';
  el.textContent = label;
  Object.assign(el, props);
  return el;
}

/** Opens the phone's share sheet, or copies the link where there isn't one. Answers "native", "copy" or, if nothing was shared, null. */
export async function shareLink(text, url, place) {
  const used = (method) => { window.cfdTrack?.('share', { method, content_type: place, item_id: new URL(url).pathname }); return method; };
  try {
    if (navigator.share) {
      await navigator.share({ text, url });
      return used('native');
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    return used('copy');
  } catch (e) {
    return null;   // closed without sharing, or not allowed
  }
}

/** text: what goes with the link. place: where the row sits, for the usage count. */
export function shareRow(text, place) {
  const url = pageUrl();
  const row = document.createElement('div');
  row.className = 'b-share';
  const used = (method) => window.cfdTrack?.('share', { method, content_type: place, item_id: location.pathname });
  const link = (label, method, href) => button('a', label, { href, target: '_blank', rel: 'noopener noreferrer', onclick: () => used(method) });

  row.append(link('WhatsApp', 'whatsapp', `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`));
  if (navigator.share) {
    row.append(button('button', tr('share'), {
      type: 'button',
      onclick: () => { used('native'); navigator.share({ text, url }).catch(() => { /* closed without sharing */ }); },
    }));
  } else {
    row.append(link('X', 'x', `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`));
    row.append(link('Facebook', 'facebook', `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`));
  }
  if (navigator.clipboard) {
    const copy = button('button', tr('copy_link'), {
      type: 'button',
      onclick: () => navigator.clipboard.writeText(`${text} ${url}`).then(() => {
        used('copy');
        copy.textContent = tr('copied');
        setTimeout(() => { copy.textContent = tr('copy_link'); }, 1800);
      }),
    });
    row.append(copy);
  }
  return row;
}
