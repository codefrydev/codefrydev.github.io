/** data-demo="quiz": answer first, then read why. Questions come from layouts/shortcodes/quiz.html. */
import { startDemos } from '../demos/start.js';
import { h } from '../demos/dom.js';
import { shareRow } from '../share.js';
import { tr, fill } from '../text.js';

function mountQuiz(el) {
  const items = [...el.querySelectorAll('.q-item')];
  const end = el.querySelector('.q-end');
  const tally = h('p', { class: 'q-tally', role: 'status' }, tr('quiz_start', { n: items.length }));
  let done = 0;
  let right = 0;
  end.append(tally);

  function finish() {
    const share = result();
    const levels = (el.dataset.verdicts || '').split('|').map((s) => s.trim());
    const level = right === items.length ? 2 : right >= items.length * 0.6 ? 1 : 0;
    tally.replaceChildren(h('b', {}, tr('quiz_score', score())), levels[level] ? ` ${levels[level]}` : '');
    end.append(shareRow(share, 'quiz'));
    window.cfdTrack?.('quiz_done', { score: right, total: items.length, event_category: 'engagement' });
  }
  const score = () => ({ score: right, total: items.length });
  const result = () => (el.dataset.share ? fill(el.dataset.share, score()) : tr('quiz_share', score()));

  items.forEach((item) => {
    const why = item.querySelector('.q-why');
    const lead = why.querySelector('b');
    why.hidden = true;
    why.tabIndex = -1; // the buttons go away once used, so the reason takes the focus
    const row = h('div', { class: 'd-row q-row' }, item.dataset.choices.split('|').map((choice) =>
      h('button', {
        type: 'button',
        class: 'd-btn',
        onclick: () => {
          const good = choice === item.dataset.answer;
          done += 1;
          right += good;
          item.dataset.result = good ? 'good' : 'bad';
          lead.textContent = `${tr(good ? 'quiz_right' : 'quiz_wrong')} ${lead.textContent}`;
          row.remove();
          why.hidden = false;
          why.focus({ preventScroll: true });
          tally.textContent = tr('quiz_so_far', { right, left: items.length - done });
          if (done === items.length) finish();
        },
      }, choice)));
    why.before(row);
  });
}

startDemos({ quiz: mountQuiz });
