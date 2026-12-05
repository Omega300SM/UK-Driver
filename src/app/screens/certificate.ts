import { h, type Screen } from '../router';
import type { LessonSession } from '../session';
import { app, now, persist } from '../state';
import { tally } from '../../scoring/dvsa';
import { scoreLesson } from '../../scoring/lessonScore';
import { recordResult } from '../../scoring/progress';
import { SpeechBubble } from '../../instructor/bubble';
import { maggieSvg } from '../../instructor/maggie';
import { badge } from '../../content/badges';
import { CURRICULUM } from '../../content/curriculum';
import { goHome, runStage } from '../nav';
import { confetti } from '../../ui/confetti';
import { sfx } from '../../platform/audio';
import { toast } from './common';

const NAME_KEY = 'drive-england.certName';

/**
 * Day 30: graduation. Records the day, then shows a certificate the player
 * can save or share as a PNG (drawn on a canvas, so it works offline).
 */
export function certificateScreen(s: LessonSession): Screen {
  const prevPassed = !!app.save.days[s.lesson.day]?.passed;
  const result = scoreLesson({ tally: tally([]), quizCorrect: s.quizCorrect, quizTotal: s.quizTotal, guidedCompletion: 1 }, !prevPassed);
  const outcome = recordResult(app.save, s.lesson.day, result, [], now(), s.lesson.badge);
  persist();

  const passedDays = CURRICULUM.filter((d) => app.save.days[d.day]?.passed).length;
  const stars = CURRICULUM.reduce((a, d) => a + (app.save.days[d.day]?.stars ?? 0), 0);
  const graduated = result.passed;
  let name = readName();

  const bubble = new SpeechBubble({ size: 56, mood: graduated ? 'proud' : 'concerned' });
  const canvas = h('canvas', { class: 'cert-canvas', width: 1200, height: 850, 'data-testid': 'certificate', 'data-graduated': String(graduated) }) as HTMLCanvasElement;
  const input = h('input', { class: 'cert-name', type: 'text', maxLength: 32, placeholder: 'Your name for the certificate', value: name, 'aria-label': 'Your name' }) as HTMLInputElement;
  input.addEventListener('input', () => {
    name = input.value.trim();
    try {
      localStorage.setItem(NAME_KEY, name);
    } catch {
      /* private mode: fine, it just won't be remembered */
    }
    void draw();
  });

  const draw = async () => {
    await drawCertificate(canvas, { name, passedDays, totalDays: CURRICULUM.length, stars, xp: app.save.xp, badges: app.save.badges.length, date: now(), graduated });
  };

  const share = h(
    'button',
    {
      class: 'btn',
      'data-testid': 'cert-share',
      onclick: async () => {
        sfx.tap();
        const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
        if (!blob) return toast('Couldn’t make the picture. Try a screenshot instead.');
        const file = new File([blob], 'drive-england-certificate.png', { type: 'image/png' });
        const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
        if (nav.canShare?.({ files: [file] })) {
          try {
            await nav.share({ files: [file], title: 'Drive England: 30 Days to Expert' });
            return;
          } catch {
            /* cancelled: fall through to saving */
          }
        }
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }
    },
    graduated ? 'Save or share certificate' : 'Save picture'
  );

  const newBadges = outcome.newBadges.map((id) => badge(id)).filter((b) => !!b);
  const el = h(
    'div',
    { class: 'screen debrief certificate scroll', 'data-testid': 'graduation', 'data-passed': String(graduated) },
    h('h1', { style: { fontSize: '22px', margin: '0' } }, graduated ? 'You’ve graduated!' : 'Nearly there'),
    bubble.el,
    input,
    canvas,
    ...newBadges.map((b) => h('div', { class: 'badge-earned' }, h('span', { class: 'ico' }, b!.icon), h('div', {}, h('div', {}, `Badge earned: ${b!.name}`), h('small', { class: 'muted' }, b!.description)))),
    h(
      'p',
      { class: 'small-print' },
      'This certificate is for fun. To drive on the road you need a provisional licence, lessons with a DVSA-approved instructor, and to pass the real theory and practical tests. Book them on gov.uk.'
    ),
    h(
      'div',
      { class: 'footer-row', style: { padding: '6px 0 24px', flexWrap: 'wrap' } },
      share,
      graduated ? null : h('button', { class: 'btn secondary', 'data-testid': 'retry', onclick: () => (sfx.tap(), s.resetForRetest(), runStage(s)) }, 'Have another go'),
      h('button', { class: 'btn secondary', 'data-testid': 'debrief-home', onclick: () => (sfx.tap(), goHome()) }, 'Back to the map')
    )
  );

  return {
    el,
    onShow: () => {
      void draw();
      if (graduated) {
        sfx.fanfare();
        setTimeout(() => confetti(4000, 200), 300);
        bubble.say(
          passedDays >= CURRICULUM.length
            ? 'Thirty days. You came to me not knowing which pedal was which, and now look at you. Book your real lessons and your test, and drive like I’m still sitting next to you.'
            : `That’s graduation day done. You’ve passed ${passedDays} of the ${CURRICULUM.length} days, so go back and finish the rest when you can.`,
          'proud',
          app.save.settings.voice
        );
      } else {
        sfx.fault();
        bubble.say(`A few of the questions caught you out: ${s.quizCorrect} of ${s.quizTotal}. Have another go and the certificate’s yours.`, 'concerned', app.save.settings.voice);
      }
    },
    destroy: () => bubble.stop()
  };
}

function readName(): string {
  try {
    return localStorage.getItem(NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

interface CertInfo {
  name: string;
  passedDays: number;
  totalDays: number;
  stars: number;
  xp: number;
  badges: number;
  date: Date;
  graduated: boolean;
}

/** Draw the certificate. Kept plain: cream card, green border, Maggie's signature. */
export async function drawCertificate(c: HTMLCanvasElement, info: CertInfo): Promise<void> {
  const g = c.getContext('2d');
  if (!g) return;
  const W = c.width;
  const H = c.height;
  g.fillStyle = '#fbf6e9';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#1f6b45';
  g.lineWidth = 18;
  g.strokeRect(24, 24, W - 48, H - 48);
  g.strokeStyle = '#d9b44a';
  g.lineWidth = 4;
  g.strokeRect(50, 50, W - 100, H - 100);

  g.textAlign = 'center';
  g.fillStyle = '#1f6b45';
  g.font = '800 30px system-ui, sans-serif';
  g.fillText('DRIVE ENGLAND · 30 DAYS TO EXPERT', W / 2, 130);
  g.fillStyle = '#222';
  g.font = '700 64px Georgia, serif';
  g.fillText(info.graduated ? 'Certificate of Graduation' : 'Certificate of Progress', W / 2, 220);
  g.font = 'italic 28px Georgia, serif';
  g.fillStyle = '#555';
  g.fillText('This is to certify that', W / 2, 290);
  g.font = '700 58px Georgia, serif';
  g.fillStyle = '#1b2a4a';
  g.fillText(info.name || 'A Very Good Learner', W / 2, 370, W - 240);
  g.strokeStyle = '#bbb';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(300, 392);
  g.lineTo(W - 300, 392);
  g.stroke();
  g.font = '26px system-ui, sans-serif';
  g.fillStyle = '#333';
  g.fillText(
    info.graduated ? 'has completed thirty days of lessons on the roads of England, from the car park to the motorway,' : 'is working through thirty days of lessons on the roads of England,',
    W / 2,
    446,
    W - 200
  );
  g.fillText('with Maggie Hale, retired DVSA examiner.', W / 2, 484);

  const stats: Array<[string, string]> = [
    [`${info.passedDays}/${info.totalDays}`, 'days passed'],
    [`${info.stars}`, 'stars'],
    [`${info.xp}`, 'XP'],
    [`${info.badges}`, 'badges']
  ];
  stats.forEach(([v, k], i) => {
    const x = W / 2 + (i - 1.5) * 220;
    g.fillStyle = '#1f6b45';
    g.font = '800 44px system-ui, sans-serif';
    g.fillText(v, x, 578);
    g.fillStyle = '#666';
    g.font = '20px system-ui, sans-serif';
    g.fillText(k, x, 608);
  });

  // Maggie's face and signature.
  try {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(maggieSvg('proud', 120).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
    await img.decode();
    g.drawImage(img, 150, 640, 120, 120);
  } catch {
    /* no image: the signature is enough */
  }
  g.textAlign = 'left';
  g.fillStyle = '#1b2a4a';
  g.font = 'italic 44px "Brush Script MT", "Snell Roundhand", cursive';
  g.fillText('Maggie Hale', 290, 714);
  g.font = '18px system-ui, sans-serif';
  g.fillStyle = '#666';
  g.fillText('Instructor', 292, 742);
  g.textAlign = 'right';
  g.font = '22px system-ui, sans-serif';
  g.fillStyle = '#333';
  g.fillText(info.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), W - 150, 714);
  g.font = '18px system-ui, sans-serif';
  g.fillStyle = '#666';
  g.fillText('Date', W - 150, 742);
  g.textAlign = 'center';
  g.font = '15px system-ui, sans-serif';
  g.fillStyle = '#999';
  g.fillText('A learning game, not a qualification. The Highway Code is the legal reference.', W / 2, H - 70);
}
