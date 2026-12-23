import { h, uid } from './dom.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
// The published RFC 6238 test secret ("12345678901234567890"). Never use it for a real account.
const SAMPLE = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';

export function base32(text) {
  const clean = text.toUpperCase().replace(/[\s=-]/g, '');
  let bits = 0;
  let value = 0;
  const out = [];
  for (const ch of clean) {
    const v = ALPHABET.indexOf(ch);
    if (v < 0) throw new Error(`“${ch}” is not a Base32 character`);
    value = (value << 5) | v;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((value >>> bits) & 255);
      value &= (1 << bits) - 1;
    }
  }
  if (!out.length) throw new Error('Type a secret key');
  return new Uint8Array(out);
}

export async function totp(secret, unixSeconds, { period = 30, digits = 6 } = {}) {
  const counter = Math.floor(unixSeconds / period);
  const message = new DataView(new ArrayBuffer(8));
  message.setUint32(0, Math.floor(counter / 2 ** 32));
  message.setUint32(4, counter >>> 0);
  const key = await crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, message.buffer));
  const offset = mac[19] & 15;
  const number = ((mac[offset] & 127) << 24) | (mac[offset + 1] << 16) | (mac[offset + 2] << 8) | mac[offset + 3];
  return { counter, mac, offset, number, code: String(number % 10 ** digits).padStart(digits, '0') };
}

const hex = (b) => b.toString(16).padStart(2, '0');

/** data-demo="totp": a live code with every step of the sum shown. */
export function mountTotp(el) {
  const id = uid('d');
  const input = h('input', { id, type: 'text', value: SAMPLE, spellcheck: 'false', autocomplete: 'off', autocapitalize: 'characters' });
  const error = h('p', { class: 'd-error', role: 'alert', hidden: true });
  const code = h('output', { class: 'totp-code', for: id });
  const next = h('span', { class: 'totp-next' });
  const ring = h('div', { class: 'totp-ring', 'aria-hidden': 'true' }, h('span'));
  const step = (title) => {
    const value = h('div', { class: 'totp-step__value' });
    return { value, el: h('li', {}, h('p', { class: 'totp-step__title' }, title), value) };
  };
  const s1 = step('Clock ÷ 30 seconds');
  const s2 = step('HMAC-SHA-1 of the secret and that counter');
  const s3 = step('Last hex digit says where to read four bytes');
  const s4 = step('Keep the last six digits');
  let shown = '';
  let secret;

  async function draw() {
    const now = Date.now() / 1000;
    const left = 30 - (now % 30);
    ring.style.setProperty('--left', (left / 30).toFixed(3));
    ring.firstChild.textContent = Math.ceil(left);
    const key = Math.floor(now / 30) + input.value;
    if (key === shown) return;
    shown = key;
    try {
      secret = base32(input.value);
      error.hidden = true;
    } catch (e) {
      error.textContent = e.message + '.';
      error.hidden = false;
      code.textContent = '––– –––';
      return;
    }
    const a = await totp(secret, now);
    const b = await totp(secret, now + 30);
    code.textContent = a.code.slice(0, 3) + ' ' + a.code.slice(3);
    next.textContent = 'Next code: ' + b.code.slice(0, 3) + ' ' + b.code.slice(3);
    s1.value.textContent = `${Math.floor(now).toLocaleString('en-US')} ÷ 30 = ${a.counter.toLocaleString('en-US')}`;
    s2.value.replaceChildren(...Array.from(a.mac, (v, i) => h('span', { class: i >= a.offset && i < a.offset + 4 ? 'is-picked' : i === 19 ? 'is-pointer' : null }, hex(v))));
    const four = Array.from(a.mac.slice(a.offset, a.offset + 4), hex).join(' ');
    s3.value.textContent = `${hex(a.mac[19])} → position ${a.offset} → ${four} → ${a.number.toLocaleString('en-US')} (top bit dropped)`;
    s4.value.replaceChildren(String(a.number).slice(0, -6), h('b', {}, String(a.number).padStart(6, '0').slice(-6)));
  }

  el.querySelector('.d-stage').replaceChildren(
    h('div', { class: 'totp-top' }, h('div', {}, code, next), ring),
    h('div', { class: 'd-text' }, h('label', { for: id }, 'Secret key (Base32)'), input, error),
    h('ol', { class: 'totp-steps' }, s1.el, s2.el, s3.el, s4.el),
  );
  input.addEventListener('input', () => { shown = ''; draw(); });
  draw();
  setInterval(() => { if (!document.hidden) draw(); }, 250);
}
