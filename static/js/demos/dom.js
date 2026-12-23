/** Small helpers shared by the article demos. */

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** h('button', { class: 'x', onclick: fn }, 'text', childNode) */
export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'text') el.textContent = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) if (child !== null && child !== undefined) el.append(child);
  return el;
}

export function svg(tag, props, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(props || {})) if (value !== undefined) el.setAttribute(key, value);
  for (const child of children.flat()) el.append(child);
  return el;
}

let ids = 0;
export const uid = (prefix) => prefix + '-' + ++ids;

/** A labelled slider that prints its own value. Returns { el, input, set }. */
export function slider({ label, min, max, step = 1, value, format = String, oninput }) {
  const id = uid('d');
  const out = h('output', { class: 'd-field__value', for: id });
  const input = h('input', { type: 'range', id, min, max, step, value });
  const show = () => {
    out.textContent = format(+input.value);
    input.setAttribute('aria-valuetext', out.textContent);
  };
  input.addEventListener('input', () => { show(); oninput(); });
  show();
  return {
    input,
    el: h('div', { class: 'd-field' }, h('label', { for: id, class: 'd-field__label' }, label), out, input),
    get value() { return +input.value; },
    set(v) { input.value = v; show(); },
  };
}

/** A labelled number box. */
export function numberBox({ label, value, min = 0, step = 1, suffix = '', oninput }) {
  const id = uid('d');
  const input = h('input', { type: 'number', id, min, step, value, inputmode: 'decimal' });
  input.addEventListener('input', oninput);
  return {
    input,
    el: h('div', { class: 'd-num' }, h('label', { for: id }, label), h('span', { class: 'd-num__box' }, input, suffix && h('span', {}, suffix))),
    get value() { return Math.max(min, parseFloat(input.value) || 0); },
  };
}

/** A row of mutually exclusive choices. */
export function choice({ label, options, value, onchange }) {
  const name = uid('d');
  const group = h('fieldset', { class: 'd-choice' }, h('legend', {}, label));
  options.forEach(([key, text]) => {
    const id = uid('d');
    const input = h('input', { type: 'radio', name, id, value: key, checked: key === value });
    input.addEventListener('change', () => onchange(key));
    group.append(h('span', { class: 'd-choice__item' }, input, h('label', { for: id }, text)));
  });
  return {
    el: group,
    get value() { return group.querySelector('input:checked').value; },
  };
}

export const money = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
export const count = (n) => Math.round(n).toLocaleString('en-IN');
