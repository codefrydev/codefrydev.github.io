/**
 * The words our blog scripts put on the page. They live in i18n/<language>.yaml, in the entries whose
 * id starts with "js_". English is built in: scripts/bundle-site-js.mjs replaces ENGLISH with it.
 * A page in another language brings its own in #b-text (layouts/partials/blog/script-text.html).
 */
const own = document.getElementById('b-text');
const words = { ...ENGLISH, ...(own ? JSON.parse(own.textContent) : {}) };

export const fill = (line, values) => line.replace(/\{(\w+)\}/g, (_, key) => values[key]);

/** tr('copied'), or tr('articles', { n: 5 }). An entry with "one" and "other" picks by n. */
export function tr(id, values = {}) {
  const entry = words[id];
  return fill(entry.other ? (values.n === 1 ? entry.one : entry.other) : entry, values);
}

/** A place or holiday from data/holidays_2027.json, in the page's language. */
export const named = (name) => (words.names && words.names[name]) || name;
