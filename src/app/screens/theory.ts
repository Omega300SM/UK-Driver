import { h, type Screen } from '../router';
import type { LessonSession } from '../session';
import { lessonTop, ruleChips } from './common';
import { SpeechBubble } from '../../instructor/bubble';
import { goHome, next } from '../nav';
import { sfx } from '../../platform/audio';
import { signSvg } from '../../world/signSvg';
import { theoryBank, pickQuestions } from '../../content/theoryBank';
import { app, persist } from '../state';

/**
 * Mock theory test: multiple-choice questions drawn from every lesson's quiz,
 * against the clock, with no feedback until the end (like the real test).
 * Then a review of anything you got wrong.
 */
export function theoryScreen(s: LessonSession): Screen {
  const spec = s.lesson.theory!;
  const qs = pickQuestions(theoryBank(s.lesson.day), spec.count, app.e2e ? 1 : Date.now());
  const answers: number[] = new Array(qs.length).fill(-1);
  let i = 0;
  let deadline = 0;
  let timer = 0;
  let finished = false;
  const bubble = new SpeechBubble({ size: 48 });
  const clock = h('div', { class: 'theory-clock', 'data-testid': 'theory-clock' });
  const body = h('div', { class: 'scroll', style: { flex: '1', minHeight: '0', display: 'flex', flexDirection: 'column', gap: '12px' } });

  const tick = () => {
    const left = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
    clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left`;
    clock.classList.toggle('low', left < 120);
    if (left <= 0 && !finished) finish(true);
  };

  const render = () => {
    const q = qs[i];
    const opts = h('div', { class: 'options' });
    q.options.forEach((o, k) => {
      const b = h('button', { class: `opt${answers[i] === k ? ' chosen' : ''}`, 'data-testid': `opt-${k}`, 'data-correct': String(k === q.answer) }, o);
      b.addEventListener('click', () => {
        sfx.tap();
        answers[i] = k;
        // On to the next question you haven't answered (after this one first, then any skipped).
        const after = answers.findIndex((a, j) => j > i && a < 0);
        const next = after >= 0 ? after : answers.findIndex((a) => a < 0);
        if (next >= 0) {
          i = next;
          render();
        } else finish(false);
      });
      opts.append(b);
    });
    const sign = q.sign ? h('div', { class: 'quiz-sign', html: signSvg({ kind: q.sign.kind, value: q.sign.value, map: q.sign.map, text: q.sign.text }, 96, 'Road sign for this question') }) : null;
    const nav = h(
      'div',
      { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
      i > 0 ? h('button', { class: 'btn secondary small', onclick: () => (i--, render()) }, '‹ Back') : null,
      h('button', { class: 'btn secondary small', 'data-testid': 'theory-skip', onclick: () => (i < qs.length - 1 ? (i++, render()) : finish(false)) }, i < qs.length - 1 ? 'Skip for now ›' : 'Finish test')
    );
    body.replaceChildren(
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' } }, h('div', { class: 'muted', style: { fontWeight: '800' } }, `Question ${i + 1} of ${qs.length}`), clock),
      h('div', { class: 'q-row' }, sign, h('div', { class: 'q' }, q.question)),
      opts,
      nav
    );
    tick();
  };

  /** Mark the test; unanswered questions (skipped or out of time) are wrong. */
  function finish(outOfTime: boolean) {
    // Skipped questions come back once before marking, as on the real test.
    const firstSkipped = answers.findIndex((a) => a < 0);
    if (!outOfTime && firstSkipped >= 0 && firstSkipped !== i) {
      i = firstSkipped;
      bubble.say('You skipped a question or two. Have another look before you finish.');
      return render();
    }
    finished = true;
    clearInterval(timer);
    const correct = qs.filter((q, k) => answers[k] === q.answer).length;
    s.theoryCorrect = correct;
    s.theoryTotal = qs.length;
    const passed = correct >= spec.passMark;
    if (s.practice) {
      app.save.mockTheoryBest = Math.max(app.save.mockTheoryBest ?? 0, correct);
      persist();
    }
    if (passed) sfx.good();
    else sfx.fault();
    const wrong = qs.map((q, k) => ({ q, a: answers[k] })).filter(({ q, a }) => a !== q.answer);
    bubble.say(
      `${outOfTime ? 'Time’s up. ' : ''}You scored ${correct} out of ${qs.length}. The pass mark is ${spec.passMark}. ${passed ? 'That’s a pass, well done.' : 'Not a pass this time.'} ${s.lesson.hazards ? 'Now the hazard perception part.' : ''}`,
      passed ? 'proud' : 'neutral'
    );
    body.replaceChildren(
      h(
        'div',
        { class: 'theory-result', 'data-testid': 'theory-result', 'data-passed': String(passed) },
        h('div', { class: 'score-big' }, `${correct}/${qs.length}`),
        h('div', { class: 'muted' }, `Pass mark ${spec.passMark}. ${passed ? 'Pass' : 'Not yet'}.`)
      ),
      ...(wrong.length ? [h('h3', {}, 'To review')] : []),
      ...wrong.map(({ q, a }) =>
        h(
          'div',
          { class: 'explain' },
          h('b', {}, q.question),
          h('div', {}, a >= 0 ? `You said: ${q.options[a]}` : 'Not answered'),
          h('div', {}, `Answer: ${q.options[q.answer]}`),
          h('div', { class: 'muted' }, q.explain),
          h('div', { style: { marginTop: '6px' } }, ruleChips(q.rules))
        )
      ),
      h(
        'button',
        { class: 'btn', 'data-testid': 'theory-next', onclick: () => (sfx.tap(), s.practice ? goHome() : next(s)) },
        s.practice ? 'Back to the map' : s.lesson.hazards ? 'On to hazard perception' : 'See my result'
      )
    );
  }

  const el = h('div', { class: 'screen quiz theory', 'data-testid': 'theory' }, lessonTop(s, goHome), bubble.el, body);
  return {
    el,
    onShow: () => {
      deadline = performance.now() + spec.minutes * 60_000;
      timer = window.setInterval(tick, 1000);
      bubble.say(spec.intro);
      render();
    },
    destroy: () => {
      clearInterval(timer);
      bubble.stop();
    }
  };
}
