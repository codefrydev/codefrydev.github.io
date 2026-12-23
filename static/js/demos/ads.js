/** The two interactive parts of the article about adding ads to a website. Nothing here loads or requests an ad. */
import { h, choice, uid } from './dom.js';

const digits = (s) => s.replace(/\D/g, '');

const inHead = (id) => `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-${id}"
     crossorigin="anonymous"></script>`;

const FORMATS = {
  article: 'style="display:block; text-align:center;"\n         data-ad-layout="in-article"\n         data-ad-format="fluid"',
  display: 'style="display:block"\n         data-ad-format="auto"\n         data-full-width-responsive="true"',
  fixed: 'style="display:inline-block; width:300px; height:250px"',
};

const unit = (id, slot, format, label) => `<aside class="ad">
  <p class="ad-label">${label}</p>
  <ins class="adsbygoogle"
         ${FORMATS[format]}
         data-ad-client="ca-pub-${id}"
         data-ad-slot="${slot}"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
</aside>`;

const STYLE = `.ad {
  min-height: 300px;   /* holds the space, so the text doesn't jump */
  margin: 3rem 0;
  text-align: center;
}
.ad-label { font-size: 0.75rem; }
.ad:has(ins[data-ad-status="unfilled"]) { display: none; }   /* no ad, no gap */`;

/** data-demo="adcode": type two numbers, get the code for your pages. */
export function mountAdCode(el) {
  const field = (label, value, hint) => {
    const id = uid('d');
    const input = h('input', { type: 'text', id, value, inputmode: 'numeric', autocomplete: 'off', spellcheck: 'false', 'aria-describedby': id + 'h' });
    input.addEventListener('input', draw);
    const note = h('p', { class: 'ad-hint', id: id + 'h' }, hint);
    return { input, note, el: h('div', { class: 'd-text' }, h('label', { for: id }, label), input, note) };
  };
  const pub = field('Publisher ID', 'pub-1234567890123456', '');
  const slot = field('Ad unit number (data-ad-slot)', '1234567890', '');
  const format = choice({ label: 'Kind of ad unit', options: [['article', 'In-article'], ['display', 'Display, fits the space'], ['fixed', 'Display, 300 × 250']], value: 'article', onchange: draw });
  const label = choice({ label: 'Label above the ad', options: [['Advertisements', 'Advertisements'], ['Sponsored links', 'Sponsored links']], value: 'Advertisements', onchange: draw });
  const out = h('div', { class: 'ad-code' });

  function panel(title, code) {
    const copy = h('button', { type: 'button', class: 'd-btn', onclick: async () => {
      try { await navigator.clipboard.writeText(code); copy.textContent = 'Copied'; } catch { copy.textContent = 'Select and copy it'; }
      setTimeout(() => { copy.textContent = 'Copy'; }, 1800);
    } }, 'Copy');
    return h('section', {}, h('div', { class: 'ad-code__head' }, h('strong', {}, title), copy), h('pre', { tabindex: 0 }, h('code', {}, code)));
  }

  function draw() {
    const id = digits(pub.input.value);
    const number = digits(slot.input.value);
    pub.note.textContent = id.length === 16 ? 'In AdSense: Account, then Settings, then Account information.' : `A publisher ID has 16 digits. This one has ${id.length}.`;
    pub.note.classList.toggle('is-wrong', id.length !== 16);
    slot.note.textContent = number.length === 10 ? 'In AdSense: Ads, then By ad unit. It’s under the unit’s name.' : `An ad unit number has 10 digits. This one has ${number.length}.`;
    slot.note.classList.toggle('is-wrong', number.length !== 10);
    out.replaceChildren(
      panel('1. Once, between <head> and </head> on every page', inHead(id)),
      panel('2. Wherever this ad should appear', unit(id, number, format.value, label.value)),
      panel('3. In your stylesheet', STYLE),
      panel('4. In a file called ads.txt, at the top level of your site', `google.com, pub-${id}, DIRECT, f08c47fec0942fa0`));
  }

  el.querySelector('.d-stage').replaceChildren(h('div', { class: 'd-form' }, pub.el, slot.el), format.el, label.el);
  el.querySelector('.d-controls').replaceChildren(out);
  draw();
}

/** data-demo="adquiz": decide whether each page would pass before reading why. */
export function mountAdQuiz(el) {
  const items = [...el.querySelectorAll('.ad-quiz li')];
  const tally = el.querySelector('.ad-quiz__tally');
  let done = 0;
  let right = 0;
  tally.setAttribute('role', 'status');
  tally.textContent = 'Six pages. Which ones are fine?';
  items.forEach((item) => {
    const why = item.querySelector('.ad-quiz__why');
    const lead = why.querySelector('b');
    const verdict = lead.textContent;
    why.hidden = true;
    why.setAttribute('role', 'status');
    const answer = (fine) => {
      const good = fine === (item.dataset.verdict === 'fine');
      done++;
      right += good;
      lead.textContent = `${good ? 'Right.' : 'Not quite.'} ${verdict}`;
      why.dataset.tone = good ? 'good' : 'bad';
      why.hidden = false;
      row.remove();
      tally.textContent = done < items.length ? `${right} right so far, ${items.length - done} to go.` : `${right} out of ${items.length}. ${right === items.length ? 'Your ads are in safe hands.' : 'The ones that catch people out are the ones near things you press.'}`;
    };
    const row = h('div', { class: 'd-row' }, h('button', { type: 'button', class: 'd-btn', onclick: () => answer(true) }, 'Fine'), h('button', { type: 'button', class: 'd-btn', onclick: () => answer(false) }, 'A problem'));
    why.before(row);
  });
}
