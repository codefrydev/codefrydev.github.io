/** data-demo="quiz": answer first, then read why. Questions come from layouts/shortcodes/quiz.html. */
import { startDemos } from '../demos/start.js';
import { h } from '../demos/dom.js';
import { shareRow } from '../share.js';

function mountQuiz(el) {
  const items = [...el.querySelectorAll('.q-item')];
  const end = el.querySelector('.q-end');
  const tally = h('p', { class: 'q-tally', role: 'status' }, `${items.length} questions`);
  let done = 0;
  let right = 0;
  end.append(tally);

  function finish() {
    const share = result();
    const levels = (el.dataset.verdicts || '').split('|').map((s) => s.trim());
    const level = right === items.length ? 2 : right >= items.length * 0.6 ? 1 : 0;
    tally.replaceChildren(h('b', {}, `${right} out of ${items.length}`), levels[level] ? ` ${levels[level]}` : '');
    end.append(shareRow(share, 'quiz'));
    window.cfdTrack?.('quiz_done', { score: right, total: items.length, event_category: 'engagement' });
  }
  const result = () => (el.dataset.share || 'I got {score} out of {total} on this quiz.').replace('{score}', right).replace('{total}', items.length);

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
          lead.textContent = `${good ? 'Right.' : 'Not this time.'} ${lead.textContent}`;
          row.remove();
          why.hidden = false;
          why.focus({ preventScroll: true });
          tally.textContent = `${right} right so far, ${items.length - done} to go`;
          if (done === items.length) finish();
        },
      }, choice)));
    why.before(row);
  });
}

startDemos({ quiz: mountQuiz });
