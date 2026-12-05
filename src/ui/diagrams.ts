import type { DiagramId } from '../content/schema';
import { maggieSvg } from '../instructor/maggie';
import { signSvg } from '../world/signSvg';

/** Simple, original teaching diagrams as inline SVG. */
export function diagram(id: DiagramId): string {
  switch (id) {
    case 'dsssm':
      return dsssm();
    case 'pedals':
      return pedals();
    case 'mirrors':
    case 'msm':
      return msm();
    case 'moveoff':
      return moveoff();
    case 'normal-stop':
      return normalStop();
    case 'road-position':
      return roadPosition();
    case 'meeting':
      return meeting();
    case 'speed-limits':
      return speedLimits();
    case 'sign-shapes':
      return signShapes();
    case 'road-lines':
      return roadLines();
    case 'yellow-lines':
      return yellowLines();
    case 'giveway-stop':
      return givewayStop();
    case 'emerging':
      return emerging();
    case 'turn-right':
      return turnRight();
    case 'boss':
      return bossMap();
    case 'roundabout-giveway':
      return rbGiveway();
    case 'roundabout-signals':
      return rbSignals();
    case 'roundabout-lanes':
      return rbLanes();
    case 'magic':
      return magicDiagram();
    case 'zebra':
      return zebraDiagram();
    case 'signal-crossings':
      return signalCrossings();
    case 'lights-sequence':
      return lightsSequence();
    case 'box-junction':
      return boxJunction();
    case 'bus-lane':
      return busLaneDiagram();
    case 'bay-park':
      return bayPark();
    case 'hierarchy':
      return hierarchy();
    case 'rush-hour':
      return rushHourMap();
    case 'stopping-distances':
      return stoppingDistances();
    case 'two-second':
      return twoSecond();
    case 'lane-discipline':
      return laneDiscipline();
    case 'overtake':
      return overtakeDiagram();
    case 'motorway-join':
      return motorwayJoin();
    case 'smart-motorway':
      return smartMotorway();
    case 'night-lights':
      return nightLights();
    case 'devon-run':
      return devonRunMap();
    case 'passing-distances':
      return passingDistances();
    case 'h2-junction':
      return h2Junction();
    case 'parallel-park':
      return parallelPark();
    case 'hazard-perception':
      return hazardPerception();
    case 'level-crossing':
      return levelCrossing();
    case 'emergency-vehicle':
      return emergencyVehicle();
    case 'breakdown':
      return breakdown();
    case 'drink-drive':
      return drinkDrive();
    case 'new-drivers':
      return newDrivers();
    case 'eco-driving':
      return ecoDriving();
    case 'warning-lights':
      return warningLights();
    case 'satnav':
      return satnav();
    case 'theory-test':
      return theoryTest();
    case 'practical-test':
      return practicalTest();
    case 'grand-tour':
      return grandTour();
    case 'graduation':
      return graduation();
    default:
      return `<div style="display:grid;place-items:center;gap:8px">${maggieSvg('proud', 150)}<b>Maggie Hale</b><small class="muted">Ex-DVSA examiner · 31 years</small></div>`;
  }
}

function dsssm(): string {
  const items = [
    ['D', 'Doors', '#2f8a5f'],
    ['S', 'Seat', '#2e5c8a'],
    ['S', 'Steering', '#7a4f9a'],
    ['S', 'Seat belt', '#c8102e'],
    ['M', 'Mirrors', '#d9a22e']
  ];
  return `<svg viewBox="0 0 340 150" role="img" aria-label="Cockpit drill: Doors, Seat, Steering, Seat belt, Mirrors">
    ${items
      .map(
        ([l, w, c], i) => `<g transform="translate(${10 + i * 66},18)">
        <rect width="58" height="70" rx="14" fill="${c}"/>
        <text x="29" y="50" text-anchor="middle" font-size="40" font-weight="900" fill="#fff" font-family="system-ui">${l}</text>
        <text x="29" y="98" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1d2327" font-family="system-ui">${w}</text></g>`
      )
      .join('')}
    <text x="170" y="142" text-anchor="middle" font-size="12" fill="#4a5157" font-family="system-ui">Every time you get in. Rules 97 and 99.</text>
  </svg>`;
}

function pedals(): string {
  return `<svg viewBox="0 0 320 170" role="img" aria-label="Automatic car: brake pedal in the middle, accelerator on the right; gear selector P R D">
    <rect x="10" y="10" width="190" height="150" rx="16" fill="#2b3238"/>
    <rect x="40" y="60" width="70" height="60" rx="10" fill="#4a5157" stroke="#ffd23f" stroke-width="3"/>
    <text x="75" y="96" text-anchor="middle" fill="#fff" font-weight="900" font-size="15" font-family="system-ui">BRAKE</text>
    <rect x="130" y="40" width="44" height="90" rx="10" fill="#4a5157"/>
    <text x="152" y="90" text-anchor="middle" fill="#fff" font-weight="900" font-size="11" font-family="system-ui" transform="rotate(-90 152 90)">ACCELERATOR</text>
    <text x="105" y="152" text-anchor="middle" fill="#cfd5d1" font-size="11" font-family="system-ui">Right foot only</text>
    <g transform="translate(220,20)">
      <rect width="88" height="130" rx="14" fill="#fffdf8" stroke="#e3dccd" stroke-width="2"/>
      ${['P', 'R', 'N', 'D']
        .map(
          (g, i) =>
            `<text x="44" y="${32 + i * 28}" text-anchor="middle" font-size="22" font-weight="900" font-family="system-ui" fill="${g === 'D' ? '#1f6f4a' : '#1d2327'}">${g}</text>`
        )
        .join('')}
    </g>
  </svg>`;
}

function msm(): string {
  return `<svg viewBox="0 0 340 170" role="img" aria-label="Mirrors, signal, manoeuvre, with the blind spot shown over the right shoulder">
    <rect x="0" y="0" width="340" height="170" fill="#78a656" rx="12"/>
    <rect x="0" y="50" width="340" height="70" fill="#50545a"/>
    <rect x="0" y="40" width="340" height="10" fill="#b9b5aa"/>
    <path d="M150 105 L40 70 L40 140 Z" fill="#cfe4f0" opacity="0.55"/>
    <path d="M150 85 L40 52 L40 82 Z" fill="#cfe4f0" opacity="0.55"/>
    <path d="M140 92 L95 60 L120 52 Z" fill="#c8102e" opacity="0.45"/>
    <text x="96" y="47" font-size="11" font-weight="900" fill="#fff" font-family="system-ui">BLIND SPOT</text>
    <g transform="translate(150,72)">
      <rect width="62" height="30" rx="7" fill="#2f8a5f"/>
      <rect x="18" y="4" width="26" height="22" rx="3" fill="#9fc3d6"/>
      <rect x="58" y="2" width="5" height="6" fill="#f2a71b"/>
    </g>
    <path d="M220 87 Q260 87 290 70" stroke="#ffd23f" stroke-width="4" fill="none" stroke-dasharray="8 6"/>
    <g font-family="system-ui" font-weight="900" font-size="15" fill="#fff">
      <rect x="10" y="132" width="320" height="30" rx="10" fill="#1d2327" opacity="0.8"/>
      <text x="22" y="153">1 Mirrors</text><text x="104" y="153">2 Look round</text><text x="208" y="153">3 Signal</text><text x="270" y="153">4 Go</text>
    </g>
  </svg>`;
}

/**
 * Stylised England outline (original, simplified), viewBox 0 0 200 270.
 * Rough coastline only: not a map for navigation.
 */
export const ENGLAND_PATH =
  'M112 8 L124 14 L130 30 L134 50 L140 62 L148 80 L156 100 L158 116 L166 130 L170 142 L162 150 L176 148 L190 156 L196 170 L192 186 L182 196 L190 202 L198 214 L188 226 L170 230 L150 232 L128 236 L104 238 L86 242 L70 246 L54 248 L36 256 L18 264 L14 256 L30 244 L46 232 L60 220 L74 210 L82 200 L86 190 L80 176 L78 160 L80 146 L74 132 L70 116 L76 100 L72 86 L64 70 L68 54 L80 44 L88 34 L100 24 Z';

// ---- Week 1 diagrams ------------------------------------------------------
const F = 'font-family="system-ui" font-weight="800"';
const road = (y = 50, h = 70) => `<rect x="0" y="${y}" width="340" height="${h}" fill="#50545a"/><rect x="0" y="${y - 8}" width="340" height="8" fill="#b9b5aa"/><rect x="0" y="${y + h}" width="340" height="8" fill="#b9b5aa"/>`;
const centre = (y: number) => Array.from({ length: 12 }, (_, i) => `<rect x="${i * 30}" y="${y - 1.5}" width="14" height="3" fill="#eee"/>`).join('');
const car = (x: number, y: number, c = '#2f8a5f', rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot})"><rect x="-22" y="-11" width="44" height="22" rx="5" fill="${c}"/><rect x="-6" y="-9" width="16" height="18" rx="3" fill="#9fc3d6"/></g>`;
const svg = (body: string, label: string, h = 170) => `<svg viewBox="0 0 340 ${h}" role="img" aria-label="${label}"><rect width="340" height="${h}" rx="12" fill="#78a656"/>${body}</svg>`;

function moveoff(): string {
  return svg(
    `${road()}${centre(85)}${car(60, 102)}${car(150, 102, '#b8352f')}
    <path d="M85 100 Q120 72 190 68 L320 68" stroke="#ffd23f" stroke-width="4" fill="none" stroke-dasharray="8 6"/>
    <path d="M86 84 L40 60 L40 95 Z" fill="#cfe4f0" opacity="0.6"/>
    <text x="190" y="152" ${F} font-size="13" fill="#fff">Mirrors · look right · signal · go</text>`,
    'Moving off from behind a parked car: mirrors, blind spot, signal, then steer out with plenty of room'
  );
}

function normalStop(): string {
  return svg(
    `${road()}${centre(85)}${car(250, 104)}
    <path d="M40 68 Q150 70 220 102 L262 104" stroke="#ffd23f" stroke-width="4" fill="none" stroke-dasharray="8 6"/>
    <rect x="226" y="113" width="70" height="4" fill="#ffd23f"/>
    <text x="16" y="34" ${F} font-size="13" fill="#fff">Mirror · signal left · brake gently</text>
    <text x="196" y="150" ${F} font-size="12" fill="#fff">Close and parallel to the kerb</text>`,
    'A normal stop: mirror, signal left, brake gently and stop close and parallel to the kerb'
  );
}

function roadPosition(): string {
  return svg(
    `${road()}${centre(85)}${car(90, 103)}
    <rect x="160" y="108" width="44" height="12" fill="#3c3f44"/><rect x="214" y="108" width="44" height="12" fill="#d9a22e"/>
    <path d="M115 103 Q150 103 170 94 L250 94 Q275 94 300 103" stroke="#ffd23f" stroke-width="4" fill="none" stroke-dasharray="8 6"/>
    <text x="150" y="88" ${F} font-size="12" fill="#fff">a door’s width</text>
    <text x="14" y="36" ${F} font-size="13" fill="#fff">Keep left · about 1 m from the kerb</text>`,
    'Road position: keep left, about a metre from the kerb, and leave a door’s width when passing parked cars'
  );
}

function meeting(): string {
  return svg(
    `${road()}${centre(85)}${car(70, 103)}${car(270, 68, '#2e5c8a', 180)}
    <rect x="150" y="108" width="44" height="12" fill="#3c3f44"/><rect x="200" y="108" width="44" height="12" fill="#b8352f"/>
    <rect x="98" y="92" width="40" height="22" rx="6" fill="none" stroke="#ffd23f" stroke-width="3"/>
    <text x="16" y="36" ${F} font-size="13" fill="#fff">Parked cars on YOUR side → you wait (rule 163)</text>
    <text x="210" y="150" ${F} font-size="12" fill="#fff">Let them through first</text>`,
    'Meeting: when parked cars are on your side, give way to oncoming traffic'
  );
}

function speedLimits(): string {
  const item = (x: number, kind: 'limit' | 'nsl' | 'zone20', value: number | undefined, label: string, sub: string) =>
    `<g transform="translate(${x},16)">${signSvg({ kind, value }, 64).replace('<svg ', '<svg x="0" y="0" ')}<text x="32" y="88" ${F} font-size="12" text-anchor="middle" fill="#fff">${label}</text><text x="32" y="104" font-family="system-ui" font-size="10" text-anchor="middle" fill="#e8f3ec">${sub}</text></g>`;
  return `<svg viewBox="0 0 340 130" role="img" aria-label="Speed limits: 20 zone, 30 on lit roads, national speed limit 60 on single carriageways for cars"><rect width="340" height="130" rx="12" fill="#1f6f4a"/>
    ${item(20, 'zone20', undefined, '20 zone', 'set locally')}${item(110, 'limit', 30, '30 mph', 'street lights')}${item(200, 'nsl', undefined, 'National', '60 single c’way')}
    <g transform="translate(276,24)"><rect width="48" height="64" rx="6" fill="#fff"/><rect x="8" y="20" width="32" height="18" rx="3" fill="#111"/><circle cx="18" cy="29" r="4" fill="#fff"/></g>
    <text x="300" y="104" ${F} font-size="12" text-anchor="middle" fill="#fff">Cameras</text></svg>`;
}

function signShapes(): string {
  const g = (x: number, kind: 'limit' | 'giveway' | 'warn-tjunction' | 'name' | 'no-entry', value: number | undefined, label: string, w = 60) =>
    `<g transform="translate(${x},18)">${signSvg({ kind, value, text: 'Mill Lane' }, 56).replace('<svg ', `<svg x="${(w - 56 * (kind === 'name' ? 3.6 : 1)) / 2}" `)}<text x="${w / 2}" y="82" ${F} font-size="11" text-anchor="middle" fill="#fff">${label}</text></g>`;
  return `<svg viewBox="0 0 340 120" role="img" aria-label="Sign shapes: circles give orders, triangles warn, rectangles inform"><rect width="340" height="120" rx="12" fill="#1f6f4a"/>
    ${g(10, 'no-entry', undefined, 'Circles: orders')}${g(120, 'warn-tjunction', undefined, 'Triangles: warn')}
    <g transform="translate(220,30)"><rect width="104" height="32" rx="4" fill="#fff" stroke="#111" stroke-width="3"/><text x="52" y="22" font-family="Arial" font-weight="700" font-size="14" text-anchor="middle">Mill Lane</text><text x="52" y="70" ${F} font-size="11" text-anchor="middle" fill="#fff">Rectangles: inform</text></g></svg>`;
}

function roadLines(): string {
  return svg(
    `${road(30, 110)}
    ${Array.from({ length: 4 }, (_, i) => `<rect x="${10 + i * 26}" y="83" width="12" height="3" fill="#eee"/>`).join('')}
    ${Array.from({ length: 3 }, (_, i) => `<rect x="${118 + i * 26}" y="83" width="22" height="3" fill="#eee"/>`).join('')}
    <rect x="200" y="80" width="130" height="3" fill="#eee"/><rect x="200" y="87" width="130" height="3" fill="#eee"/>
    <text x="14" y="58" ${F} font-size="11" fill="#fff">Centre line</text><text x="116" y="58" ${F} font-size="11" fill="#fff">Hazard line</text>
    <text x="204" y="58" ${F} font-size="11" fill="#fff">Double white: solid = MUST NOT cross</text>
    <text x="204" y="125" ${F} font-size="11" fill="#fff">and MUST NOT stop (rules 129, 240)</text>`,
    'Road lines: broken centre line, longer hazard warning line, and solid double white lines you must not cross'
  );
}

function yellowLines(): string {
  return svg(
    `${road()}
    <rect x="10" y="114" width="140" height="2.5" fill="#f2c230"/><rect x="10" y="110" width="140" height="2.5" fill="#f2c230"/>
    <rect x="190" y="112" width="140" height="3" fill="#f2c230"/>
    <text x="16" y="146" ${F} font-size="12" fill="#fff">Double yellow: no waiting</text><text x="16" y="160" font-family="system-ui" font-size="11" fill="#e8f3ec">at any time</text>
    <text x="196" y="146" ${F} font-size="12" fill="#fff">Single yellow: check</text><text x="196" y="160" font-family="system-ui" font-size="11" fill="#e8f3ec">the plate for times</text>
    <text x="16" y="34" ${F} font-size="12" fill="#fff">Never within 10 m of a junction (rule 243)</text>`,
    'Yellow lines: double yellow means no waiting at any time; single yellow applies at the times on the plate'
  );
}

function givewayStop(): string {
  return `<svg viewBox="0 0 340 150" role="img" aria-label="Give way: broken double line, slow and give way. Stop: solid line, you must stop."><rect width="340" height="150" rx="12" fill="#78a656"/>
    <rect x="0" y="20" width="340" height="44" fill="#50545a"/>
    <rect x="40" y="64" width="80" height="86" fill="#50545a"/><rect x="220" y="64" width="80" height="86" fill="#50545a"/>
    ${Array.from({ length: 5 }, (_, i) => `<rect x="${42 + i * 8}" y="68" width="5" height="3" fill="#eee"/><rect x="${42 + i * 8}" y="74" width="5" height="3" fill="#eee"/>`).join('')}
    <rect x="222" y="68" width="38" height="6" fill="#eee"/>
    <g transform="translate(130,70)">${signSvg({ kind: 'giveway' }, 44).replace('<svg ', '<svg x="0" y="0" ')}</g>
    <g transform="translate(176,70)">${signSvg({ kind: 'stop' }, 40).replace('<svg ', '<svg x="0" y="0" ')}</g>
    <text x="80" y="138" ${F} font-size="12" text-anchor="middle" fill="#fff">Give way: slow, look</text>
    <text x="260" y="138" ${F} font-size="12" text-anchor="middle" fill="#fff">Stop: wheels MUST stop</text></svg>`;
}

function emerging(): string {
  return `<svg viewBox="0 0 340 160" role="img" aria-label="Emerging from a junction: look right, left, right again, and wait for a safe gap"><rect width="340" height="160" rx="12" fill="#78a656"/>
    <rect x="0" y="20" width="340" height="56" fill="#50545a"/>${centre(48)}<rect x="146" y="76" width="56" height="84" fill="#50545a"/>
    ${car(180, 104, '#2f8a5f', -90)}${car(40, 62, '#b8352f')}${car(300, 34, '#2e5c8a', 180)}
    <path d="M172 82 L60 62" stroke="#ffd23f" stroke-width="3" stroke-dasharray="5 4"/><path d="M188 82 L292 36" stroke="#ffd23f" stroke-width="3" stroke-dasharray="5 4"/>
    <text x="10" y="120" ${F} font-size="13" fill="#fff">1 Right</text><text x="260" y="120" ${F} font-size="13" fill="#fff">2 Left</text>
    <text x="96" y="150" ${F} font-size="13" fill="#fff">3 Right again · wait for a gap</text></svg>`;
}

function turnRight(): string {
  return `<svg viewBox="0 0 340 160" role="img" aria-label="Turning right: mirror, signal, position just left of centre, wait for a gap in oncoming traffic, then turn without cutting the corner"><rect width="340" height="160" rx="12" fill="#78a656"/>
    <rect x="0" y="70" width="340" height="60" fill="#50545a"/>${centre(100)}<rect x="210" y="0" width="56" height="70" fill="#50545a"/>
    ${car(120, 110)}${car(310, 84, '#b8352f', 180)}
    <path d="M140 108 Q200 104 226 70 L230 10" stroke="#ffd23f" stroke-width="4" fill="none" stroke-dasharray="8 6"/>
    <text x="10" y="150" ${F} font-size="12" fill="#fff">Mirror · signal right · just left of centre · wait for a gap</text></svg>`;
}

function bossMap(): string {
  return `<svg viewBox="0 0 340 170" role="img" aria-label="The Market Town Test route around Little Ashby"><rect width="340" height="170" rx="12" fill="#b9d89a"/>
    <path d="M10 40 L330 40" stroke="#50545a" stroke-width="10"/><path d="M230 40 L230 150 M120 40 L120 150 M120 150 L230 150 M290 40 L290 10" stroke="#50545a" stroke-width="8"/>
    <path d="M232 140 L232 46 L124 46 L124 146 L226 146 L226 60" stroke="#ffd23f" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
    <text x="240" y="100" ${F} font-size="11">Mill Lane</text><text x="60" y="100" ${F} font-size="11">Tannery Rd</text><text x="150" y="30" ${F} font-size="11">Market St · Ashby Rd</text><text x="150" y="165" ${F} font-size="11">Back Lane</text>
    <circle cx="232" cy="140" r="6" fill="#2f8a5f"/><text x="242" y="144" ${F} font-size="11">Start</text></svg>`;
}

// ---- Week 2: roundabouts --------------------------------------------------
/** Roundabout seen from above with you approaching from the bottom (clockwise flow, island on your right). */
function rbBase(extra: string, label: string): string {
  return `<svg viewBox="0 0 340 200" role="img" aria-label="${label}"><rect width="340" height="200" rx="12" fill="#78a656"/>
    <rect x="148" y="0" width="44" height="200" fill="#50545a"/><rect x="0" y="78" width="340" height="44" fill="#50545a"/>
    <circle cx="170" cy="100" r="54" fill="#50545a"/><circle cx="170" cy="100" r="26" fill="#7fb35a" stroke="#d8d4c8" stroke-width="4"/>
    <path d="M 170 52 A 48 48 0 0 1 218 100" stroke="#ffffff" stroke-width="2.5" fill="none" stroke-dasharray="5 4" opacity="0.7"/>
    ${extra}</svg>`;
}
function rbGiveway(): string {
  return rbBase(
    `${car(181, 178, '#2f8a5f', -90)}${car(214, 128, '#b8352f', 180 + 45)}
    <path d="M150 156 L190 156" stroke="#fff" stroke-width="3" stroke-dasharray="4 3"/>
    <path d="M196 150 Q205 132 214 128" stroke="#ffd23f" stroke-width="3" fill="none" stroke-dasharray="5 4"/>
    <text x="226" y="160" ${F} font-size="13" fill="#fff">Give way to</text><text x="226" y="176" ${F} font-size="13" fill="#fff">the right</text>
    <text x="12" y="22" ${F} font-size="13" fill="#fff">Clockwise: island on your right</text>`,
    'Approaching a roundabout from the bottom: give way to traffic coming from your right'
  );
}
function rbSignals(): string {
  return `<svg viewBox="0 0 340 170" role="img" aria-label="Roundabout signals: first exit left, straight on no signal then left, right exit signal right then left"><rect width="340" height="170" rx="12" fill="#1f6f4a"/>
    ${[
      ['First exit', 'Left on approach,', 'keep it on', 60, -90],
      ['Ahead', 'No signal, then left', 'after the exit before', 170, 0],
      ['Right', 'Right on approach,', 'then left to leave', 280, 90]
    ]
      .map(
        ([title, a, b, x, rel]) => `<g transform="translate(${x},60)">
        <circle r="22" fill="none" stroke="#fff" stroke-width="7"/><circle r="9" fill="#7fb35a"/>
        <line x1="0" y1="56" x2="0" y2="22" stroke="#fff" stroke-width="7"/>
        <line x1="${Math.round(Math.sin(((rel as number) * Math.PI) / 180) * 22)}" y1="${Math.round(-Math.cos(((rel as number) * Math.PI) / 180) * 22)}" x2="${Math.round(Math.sin(((rel as number) * Math.PI) / 180) * 44)}" y2="${Math.round(-Math.cos(((rel as number) * Math.PI) / 180) * 44)}" stroke="#ffd23f" stroke-width="7"/>
        <text y="80" ${F} font-size="13" text-anchor="middle" fill="#fff">${title}</text>
        <text y="96" font-family="system-ui" font-size="10.5" text-anchor="middle" fill="#e8f3ec">${a}</text>
        <text y="108" font-family="system-ui" font-size="10.5" text-anchor="middle" fill="#e8f3ec">${b}</text></g>`
      )
      .join('')}</svg>`;
}
function rbLanes(): string {
  return rbBase(
    `<rect x="148" y="122" width="66" height="78" fill="#50545a"/><line x1="192" y1="130" x2="192" y2="200" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/>
    <text x="196" y="190" ${F} font-size="20" fill="#fff">↑↱</text><text x="160" y="190" ${F} font-size="20" fill="#fff">↰↑</text>
    <text x="222" y="150" ${F} font-size="12" fill="#fff">Right lane:</text><text x="222" y="165" ${F} font-size="12" fill="#fff">right / ahead</text>
    <text x="12" y="150" ${F} font-size="12" fill="#fff">Left lane:</text><text x="12" y="165" ${F} font-size="12" fill="#fff">left / ahead</text>`,
    'Two-lane approach: left lane for left or ahead, right lane for right or ahead, following the arrows'
  );
}
function magicDiagram(): string {
  return `<svg viewBox="0 0 340 190" role="img" aria-label="The Magic Roundabout: a ring road with several mini-roundabouts, each treated separately"><rect width="340" height="190" rx="12" fill="#78a656"/>
    <rect x="95" y="30" width="150" height="130" fill="none" stroke="#50545a" stroke-width="22"/>
    <rect x="159" y="0" width="22" height="30" fill="#50545a"/><rect x="245" y="84" width="95" height="22" fill="#50545a"/><rect x="0" y="84" width="95" height="22" fill="#50545a"/>
    ${[
      [170, 30],
      [245, 95],
      [95, 95]
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#50545a"/><circle cx="${x}" cy="${y}" r="6" fill="#fff"/>`)
      .join('')}
    <text x="170" y="100" ${F} font-size="13" text-anchor="middle" fill="#fff">Treat each</text><text x="170" y="116" ${F} font-size="13" text-anchor="middle" fill="#fff">mini separately</text>
    <text x="170" y="182" ${F} font-size="11" text-anchor="middle" fill="#fff">Rules 189 and 190</text></svg>`;
}

const person = (x: number, y: number, c = '#ffd23f') => `<g transform="translate(${x},${y})"><circle r="5" cy="-12" fill="${c}"/><rect x="-4" y="-7" width="8" height="14" rx="3" fill="${c}"/></g>`;
const zigzag = (x0: number, x1: number, y: number) => {
  let d = `M${x0} ${y}`;
  for (let x = x0, i = 0; x < x1; x += 8, i++) d += ` L${x + 8} ${y + (i % 2 ? -4 : 4)}`;
  return `<path d="${d}" stroke="#fff" stroke-width="2" fill="none"/>`;
};

function zebraDiagram(): string {
  const stripes = Array.from({ length: 7 }, (_, i) => `<rect x="160" y="${52 + i * 10}" width="26" height="5" fill="#fff"/>`).join('');
  return svg(
    `${road(50, 70)}${stripes}${zigzag(70, 150, 56)}${zigzag(70, 150, 114)}${zigzag(196, 276, 56)}${zigzag(196, 276, 114)}
    <circle cx="156" cy="36" r="7" fill="#f2a20c"/><circle cx="190" cy="134" r="7" fill="#f2a20c"/>
    ${car(118, 102, '#2f8a5f', 0)}${person(172, 40)}
    <path d="M146 102 L152 102" stroke="#fff" stroke-width="3" stroke-dasharray="3 2"/>
    <text x="12" y="22" ${F} font-size="13" fill="#fff">Zebra: no lights. Flashing amber beacons.</text>
    <text x="12" y="160" ${F} font-size="12" fill="#fff">Waiting? Be ready to stop. On it? You MUST stop.</text>`,
    'Zebra crossing: stripes, flashing beacons and zig-zags. Give way to people waiting, and you must stop for anyone on it'
  );
}

function signalCrossings(): string {
  const head = (x: number, lamps: string[], label: string, sub: string) => `<g transform="translate(${x},28)">
    <rect x="-13" y="0" width="26" height="70" rx="6" fill="#161718"/>
    ${lamps.map((c, i) => `<circle cx="0" cy="${13 + i * 22}" r="8" fill="${c}"/>`).join('')}
    <text y="92" ${F} font-size="11" text-anchor="middle" fill="#fff">${label}</text>
    <text y="106" font-family="system-ui" font-size="9.5" text-anchor="middle" fill="#e8f3ec">${sub}</text></g>`;
  const off = '#3a3a3a';
  return `<svg viewBox="0 0 340 170" role="img" aria-label="Pelican crossings have a flashing amber phase: give way to anyone on the crossing. Puffin and toucan crossings go red and amber, like traffic lights."><rect width="340" height="170" rx="12" fill="#1f6f4a"/>
    <text x="12" y="18" ${F} font-size="12" fill="#fff">Pelican</text>
    ${head(36, ['#ff2a1a', off, off], 'Red', 'Stop')}${head(92, [off, '#ffa514', off], 'Flashing amber', 'Give way to anyone')}${head(150, [off, off, '#2bff6a'], 'Green', 'Go if clear')}
    <line x1="180" y1="10" x2="180" y2="160" stroke="#fff" stroke-opacity=".4"/>
    <text x="192" y="18" ${F} font-size="12" fill="#fff">Puffin / toucan</text>
    ${head(214, ['#ff2a1a', off, off], 'Red', 'Stop')}${head(262, ['#ff2a1a', '#ffa514', off], 'Red + amber', 'Still stop')}${head(310, [off, off, '#2bff6a'], 'Green', 'Go if clear')}
    <text x="12" y="160" font-family="system-ui" font-size="10.5" fill="#e8f3ec">Rules 196–199: give way to anyone still crossing, whatever your light.</text></svg>`;
}

function lightsSequence(): string {
  const steps: Array<[string[], string, string]> = [
    [['#ff2a1a', '', ''], 'Red', 'Stop at the line'],
    [['#ff2a1a', '#ffa514', ''], 'Red + amber', 'Still stop'],
    [['', '', '#2bff6a'], 'Green', 'Go, if clear'],
    [['', '#ffa514', ''], 'Amber', 'Stop if you can']
  ];
  return `<svg viewBox="0 0 340 170" role="img" aria-label="Traffic light sequence: red, red and amber, green, amber, then red again"><rect width="340" height="170" rx="12" fill="#1f6f4a"/>
    ${steps
      .map(
        ([lamps, a, b], i) => `<g transform="translate(${46 + i * 82},22)">
      <rect x="-15" y="0" width="30" height="80" rx="7" fill="#161718"/>
      ${lamps.map((c, k) => `<circle cx="0" cy="${15 + k * 25}" r="9" fill="${c || '#3a3a3a'}"/>`).join('')}
      <text y="100" ${F} font-size="12" text-anchor="middle" fill="#fff">${a}</text>
      <text y="115" font-family="system-ui" font-size="10" text-anchor="middle" fill="#e8f3ec">${b}</text>
      ${i < 3 ? `<text x="41" y="44" ${F} font-size="16" text-anchor="middle" fill="#ffd23f">→</text>` : ''}</g>`
      )
      .join('')}
    <text x="12" y="160" font-family="system-ui" font-size="10.5" fill="#e8f3ec">Rules 175–176. After amber comes red again.</text></svg>`;
}

function boxJunction(): string {
  return svg(
    `${road(50, 70)}<rect x="135" y="0" width="70" height="170" fill="#50545a"/>
    <clipPath id="bx"><rect x="135" y="50" width="70" height="70"/></clipPath><g clip-path="url(#bx)">${Array.from({ length: 18 }, (_, i) => `<line x1="${100 + i * 10}" y1="50" x2="${170 + i * 10}" y2="120" stroke="#f2c21b" stroke-width="2"/><line x1="${170 + i * 10}" y1="50" x2="${100 + i * 10}" y2="120" stroke="#f2c21b" stroke-width="2"/>`).join('')}</g>
    <rect x="135" y="50" width="70" height="70" fill="none" stroke="#f2c21b" stroke-width="3"/>
    ${car(100, 102, '#2f8a5f', 0)}${car(240, 102, '#b8352f', 0)}${car(290, 102, '#2e5c8a', 0)}
    <text x="12" y="22" ${F} font-size="13" fill="#fff">Don’t enter until your exit is clear</text>
    <text x="12" y="160" ${F} font-size="11.5" fill="#fff">Exception: waiting to turn right, held by oncoming traffic</text>`,
    'Box junction: do not enter the yellow box until your exit is clear, unless turning right and only blocked by oncoming traffic'
  );
}

function busLaneDiagram(): string {
  return svg(
    `<rect x="0" y="42" width="340" height="96" fill="#50545a"/><rect x="0" y="34" width="340" height="8" fill="#b9b5aa"/><rect x="0" y="138" width="340" height="8" fill="#b9b5aa"/>
    <rect x="0" y="110" width="340" height="28" fill="#8f3a30"/><rect x="0" y="108" width="340" height="3" fill="#fff"/>
    ${centre(76)}<text x="60" y="130" ${F} font-size="13" fill="#fff">BUS LANE</text>
    ${car(160, 96, '#2f8a5f', 0)}<g transform="translate(260,124)"><rect x="-34" y="-11" width="68" height="22" rx="4" fill="#d9a22e"/></g>
    <g transform="translate(300,6) scale(0.28)">${signSvg({ kind: 'bus-lane', text: 'Mon–Fri 7–10am' }, 100).replace('<svg ', '<svg x="0" y="0" ')}</g>
    <text x="12" y="22" ${F} font-size="13" fill="#fff">Keep out during its hours</text>
    <text x="12" y="162" font-family="system-ui" font-size="10.5" fill="#e8f3ec">The sign gives the times. "At any time" means 24/7.</text>`,
    'Bus lane: keep out during the times shown on the sign',
    170
  );
}

function bayPark(): string {
  const bays = Array.from({ length: 7 }, (_, i) => `<line x1="${40 + i * 40}" y1="110" x2="${40 + i * 40}" y2="168" stroke="#fff" stroke-width="2.5"/>`).join('');
  return `<svg viewBox="0 0 340 170" role="img" aria-label="Reverse bay parking: stop about a car length past the bay, then reverse in on full lock and straighten up"><rect width="340" height="170" rx="12" fill="#50545a"/>
    ${bays}<rect x="120" y="110" width="40" height="58" fill="#ffd23f" opacity=".25"/>
    ${car(100, 132, '#9aa3ab', 90)}${car(180, 140, '#9aa3ab', 90)}
    ${car(214, 72, '#2f8a5f', 180)}
    <path d="M196 72 Q140 74 140 134" stroke="#ffd23f" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
    <polygon points="134,124 146,124 140,136" fill="#ffd23f"/>
    <text x="12" y="22" font-family="system-ui" font-weight="800" font-size="13" fill="#fff">1. Stop a car length past the bay</text>
    <text x="12" y="40" font-family="system-ui" font-weight="800" font-size="13" fill="#fff">2. Look all round, reverse on full lock</text>
    <text x="12" y="58" font-family="system-ui" font-weight="800" font-size="13" fill="#fff">3. Straighten up inside the lines</text></svg>`;
}

function parallelPark(): string {
  return `<svg viewBox="0 0 340 170" role="img" aria-label="Parallel parking: stop alongside the car in front of the gap, reverse, steer in, then steer out to straighten close to the kerb"><rect width="340" height="170" rx="12" fill="#78a656"/>
    <rect x="0" y="28" width="340" height="112" fill="#50545a"/><rect x="0" y="140" width="340" height="10" fill="#b9b5aa"/>
    ${car(60, 122, '#2e5c8a', 0)}${car(250, 122, '#b8352f', 0)}
    ${car(254, 84, '#2f8a5f', 0)}
    <path d="M230 84 Q190 86 170 104 Q150 122 120 122" stroke="#ffd23f" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
    <polygon points="122,116 122,128 110,122" fill="#ffd23f"/>
    <text x="12" y="20" font-family="system-ui" font-weight="800" font-size="12.5" fill="#fff">Alongside the red car, a metre out → reverse → steer in → steer out</text>
    <text x="12" y="164" font-family="system-ui" font-size="10.5" fill="#fff">Finish close to the kerb, straight, facing the traffic flow (rule 239)</text></svg>`;
}

function hierarchy(): string {
  const rows: Array<[string, string, number]> = [
    ['Pedestrians', '#2f8a5f', 300],
    ['Cyclists · horse riders', '#2e5c8a', 250],
    ['Motorcyclists', '#7a4f9a', 200],
    ['Cars · taxis', '#d9a22e', 150],
    ['Vans · buses · lorries', '#b8352f', 100]
  ];
  return `<svg viewBox="0 0 340 170" role="img" aria-label="The hierarchy of road users: those who can do the greatest harm have the greatest responsibility. Pedestrians at the top, then cyclists and horse riders, motorcyclists, cars, and large vehicles."><rect width="340" height="170" rx="12" fill="#1f6f4a"/>
    ${rows
      .map(([label, col, w], i) => `<rect x="${170 - w / 2}" y="${14 + i * 28}" width="${w}" height="24" rx="5" fill="${col}"/><text x="170" y="${31 + i * 28}" font-family="system-ui" font-weight="800" font-size="12" text-anchor="middle" fill="#fff">${label}</text>`)
      .join('')}
    <text x="12" y="30" font-family="system-ui" font-size="10" fill="#e8f3ec">Most at risk</text>
    <text x="12" y="146" font-family="system-ui" font-size="10" fill="#e8f3ec">Most</text><text x="12" y="158" font-family="system-ui" font-size="10" fill="#e8f3ec">responsibility</text></svg>`;
}

function passingDistances(): string {
  const bike = (x: number, y: number) => `<g transform="translate(${x},${y})"><rect x="-14" y="-3" width="28" height="6" rx="3" fill="#2b2f36"/><circle r="6" cy="-6" fill="#d6f22b"/></g>`;
  const horse = (x: number, y: number) => `<g transform="translate(${x},${y})"><rect x="-20" y="-6" width="40" height="12" rx="5" fill="#6b4a2e"/><circle r="6" cy="-9" fill="#d6f22b"/></g>`;
  return svg(
    `<rect x="0" y="28" width="340" height="120" fill="#50545a"/>${centre(88)}
    ${bike(90, 132)}${car(90, 96, '#2f8a5f', 0)}
    <line x1="64" y1="108" x2="64" y2="128" stroke="#ffd23f" stroke-width="2"/><text x="20" y="122" font-family="system-ui" font-weight="800" font-size="12" fill="#ffd23f">1.5 m</text>
    ${horse(250, 132)}${car(250, 90, '#2f8a5f', 0)}
    <line x1="222" y1="102" x2="222" y2="126" stroke="#ffd23f" stroke-width="2"/><text x="178" y="118" font-family="system-ui" font-weight="800" font-size="12" fill="#ffd23f">2 m</text>
    <text x="12" y="20" font-family="system-ui" font-weight="800" font-size="12.5" fill="#fff">Cyclists: 1.5 m or more</text>
    <text x="328" y="20" text-anchor="end" font-family="system-ui" font-weight="800" font-size="12.5" fill="#fff">Horses: 2 m, under 10 mph</text>
    <text x="12" y="164" font-family="system-ui" font-size="10.5" fill="#fff">Cyclists: more room above 30 mph. No room? Wait behind.</text>`,
    'Passing distances: at least 1.5 metres for cyclists at up to 30 mph, and at least 2 metres at under 10 mph for horse riders',
    170
  );
}

function h2Junction(): string {
  return svg(
    `${road(96, 60)}<rect x="140" y="0" width="60" height="96" fill="#50545a"/>${centre(126)}
    <rect x="128" y="36" width="12" height="14" fill="#c9a27a"/><rect x="200" y="36" width="12" height="14" fill="#c9a27a"/>
    ${person(158, 46)}${person(176, 46, '#9fc3d6')}
    ${car(96, 140, '#2f8a5f', 0)}
    <path d="M120 140 Q166 136 170 104" stroke="#ffd23f" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
    <text x="210" y="40" font-family="system-ui" font-weight="800" font-size="12" fill="#fff">People crossing</text>
    <text x="210" y="56" font-family="system-ui" font-weight="800" font-size="12" fill="#fff">the side road</text>
    <text x="210" y="72" font-family="system-ui" font-weight="800" font-size="12" fill="#ffd23f">go first (H2)</text>`,
    'Rule H2: when turning into or out of a side road, give way to pedestrians crossing or waiting to cross it',
    170
  );
}

function rushHourMap(): string {
  // Mill Town in plan: x −160…210 and z −140…185 mapped onto the card. In this world +x is on
  // your left when you face north (+z), so x runs right-to-left on the map to match what you see.
  const X = (x: number) => Math.round(24 + (210 - x) * 0.8);
  const Y = (z: number) => Math.round(158 - (z + 140) * 0.44);
  const road = (pts: Array<[number, number]>, w = 7) => `<polyline points="${pts.map(([x, z]) => `${X(x)},${Y(z)}`).join(' ')}" stroke="#50545a" stroke-width="${w}" fill="none" stroke-linejoin="round"/>`;
  const route: Array<[number, number]> = [[0, 120], [0, 0], [200, 0], [200, -130], [0, -130], [0, -86]];
  const label = (x: number, z: number, t: string, anchor = 'start') => `<text x="${X(x)}" y="${Y(z)}" text-anchor="${anchor}" font-family="system-ui" font-weight="800" font-size="9.5" fill="#1d2a1d">${t}</text>`;
  return `<svg viewBox="0 0 340 170" role="img" aria-label="The Rush Hour route through Mill Town: down Canal Street, right at the Mill Road roundabout, left at the Ringway roundabout, Southway, Canal Side's bus lane, the Bridge Street lights and crossings, then Station Road"><rect width="340" height="170" rx="12" fill="#b9d89a"/>
    ${road([[-160, 0], [210, 0]], 9)}${road([[-150, 0], [-150, 180], [200, 180], [200, 0]])}${road([[0, 0], [0, 180]])}${road([[0, 0], [0, -130], [200, -130], [200, 0]])}${road([[100, -130], [100, -60]], 5)}
    <circle cx="${X(0)}" cy="${Y(0)}" r="8" fill="#7fb35a" stroke="#50545a" stroke-width="5"/><circle cx="${X(200)}" cy="${Y(0)}" r="10" fill="#7fb35a" stroke="#50545a" stroke-width="6"/><circle cx="${X(0)}" cy="${Y(180)}" r="4" fill="#fff" stroke="#50545a" stroke-width="3"/>
    <polyline points="${route.map(([x, z]) => `${X(x)},${Y(z)}`).join(' ')}" stroke="#ffd23f" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
    <circle cx="${X(0)}" cy="${Y(120)}" r="5" fill="#2f8a5f"/>${label(-6, 124, 'Start')}
    ${label(-6, 70, 'Canal St')}${label(100, -122, 'Canal Side', 'middle')}${label(194, -60, 'Southway')}${label(-6, -100, 'Finish')}</svg>`;
}

// ---- Week 3: fast roads ------------------------------------------------------
const T = 'font-family="system-ui" font-weight="800"';

function stoppingDistances(): string {
  // Typical stopping distances (thinking + braking), Highway Code chart; 1 m ≈ 2.9 px.
  const rows: Array<[number, number, number]> = [
    [20, 6, 6],
    [30, 9, 14],
    [40, 12, 24],
    [50, 15, 38],
    [60, 18, 55],
    [70, 21, 75]
  ];
  return `<svg viewBox="0 0 340 170" role="img" aria-label="Typical stopping distances: 12 m at 20 mph, 23 m at 30, 36 m at 40, 53 m at 50, 73 m at 60 and 96 m at 70, made of thinking distance plus braking distance"><rect width="340" height="170" rx="12" fill="#1f6f4a"/>
    ${rows
      .map(([v, think, brake], i) => {
        const y = 14 + i * 22;
        return `<text x="10" y="${y + 13}" ${T} font-size="11" fill="#fff">${v} mph</text>
        <rect x="58" y="${y}" width="${think * 2.9}" height="16" fill="#ffd23f"/><rect x="${58 + think * 2.9}" y="${y}" width="${brake * 2.9}" height="16" fill="#f28c1b"/>
        <text x="${62 + (think + brake) * 2.9}" y="${y + 13}" ${T} font-size="11" fill="#fff">${think + brake} m</text>`;
      })
      .join('')}
    <rect x="58" y="150" width="10" height="10" fill="#ffd23f"/><text x="72" y="159" font-family="system-ui" font-size="10" fill="#fff">thinking</text>
    <rect x="130" y="150" width="10" height="10" fill="#f28c1b"/><text x="144" y="159" font-family="system-ui" font-size="10" fill="#fff">braking (dry road; at least double in the wet)</text></svg>`;
}

function twoSecond(): string {
  return svg(
    `<rect x="0" y="60" width="340" height="56" fill="#50545a"/>${centre(88)}
    <rect x="200" y="30" width="5" height="30" fill="#ddd"/><rect x="194" y="22" width="18" height="12" rx="2" fill="#fff"/>
    ${car(250, 102, '#2e5c8a', 0)}${car(110, 102, '#2f8a5f', 0)}
    <path d="M134 128 L226 128" stroke="#ffd23f" stroke-width="3"/><polygon points="226,122 236,128 226,134" fill="#ffd23f"/>
    <text x="150" y="146" ${T} font-size="13" fill="#fff">2 seconds</text>
    <text x="12" y="20" ${T} font-size="13" fill="#fff">“Only a fool breaks the two-second rule”</text>
    <text x="12" y="164" font-family="system-ui" font-size="11" fill="#fff">Wet road: at least 4 seconds. Icy: up to 20.</text>`,
    'The two-second rule: when the car ahead passes a fixed point, you should take at least two seconds to reach it, four in the wet',
    170
  );
}

function laneDiscipline(): string {
  return svg(
    `<rect x="60" y="0" width="220" height="170" fill="#50545a"/>
    ${[133, 206].map((x) => Array.from({ length: 8 }, (_, i) => `<rect x="${x - 1.5}" y="${i * 22}" width="3" height="10" fill="#eee"/>`).join('')).join('')}
    <rect x="62" y="0" width="3" height="170" fill="#eee"/><rect x="275" y="0" width="3" height="170" fill="#eee"/>
    <g transform="rotate(-90 100 130)">${car(100, 130, '#2f8a5f', 0)}</g>
    <g transform="rotate(-90 170 70)">${car(170, 70, '#2e5c8a', 0)}</g>
    <path d="M170 98 Q170 120 110 150" stroke="#ffd23f" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
    <text x="74" y="20" ${T} font-size="11" fill="#fff">Lane 1</text><text x="146" y="20" ${T} font-size="11" fill="#fff">Lane 2</text><text x="216" y="20" ${T} font-size="11" fill="#fff">Lane 3</text>
    <text x="286" y="80" ${T} font-size="11" fill="#fff">Keep</text><text x="286" y="96" ${T} font-size="11" fill="#fff">left</text>
    <text x="4" y="80" ${T} font-size="10" fill="#fff">Overtake</text><text x="4" y="94" ${T} font-size="10" fill="#fff">on the</text><text x="4" y="108" ${T} font-size="10" fill="#fff">right only</text>`,
    'Lane discipline: keep in lane 1 unless overtaking, overtake on the right, then return to the left',
    170
  );
}

function overtakeDiagram(): string {
  return svg(
    `<rect x="0" y="40" width="340" height="96" fill="#50545a"/><rect x="0" y="86" width="340" height="3" fill="#eee" stroke-dasharray="8 6"/>
    <rect x="150" y="98" width="110" height="28" rx="4" fill="#e9e6de"/><rect x="258" y="100" width="24" height="24" rx="3" fill="#1d4f9c"/>
    ${car(70, 112, '#2f8a5f', 0)}
    <path d="M94 112 Q130 112 150 66 L250 66 Q290 66 310 108" stroke="#ffd23f" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
    <text x="12" y="24" ${T} font-size="12" fill="#fff">1 Drop back  2 Mirrors, signal, glance  3 Pass briskly  4 Return</text>
    <text x="12" y="158" font-family="system-ui" font-size="11" fill="#fff">Move back when you can see it in your interior mirror (rules 133, 163, 164)</text>`,
    'Overtaking: drop back, check mirrors and signal, pass briskly, and return once you can see the overtaken vehicle in your mirror',
    170
  );
}

function motorwayJoin(): string {
  return svg(
    `<rect x="0" y="30" width="340" height="80" fill="#50545a"/><rect x="0" y="110" width="340" height="30" fill="#5d6064"/>
    <rect x="0" y="69" width="340" height="2" fill="#eee"/>
    <rect x="0" y="109" width="150" height="3" fill="#fff"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${160 + i * 20}" y="109" width="10" height="3" fill="#fff"/>`).join('')}
    ${car(260, 90, '#2e5c8a', 0)}${car(110, 125, '#2f8a5f', 0)}
    <path d="M134 125 Q200 124 230 96" stroke="#ffd23f" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
    <text x="12" y="22" ${T} font-size="12" fill="#fff">Build speed, find a gap, join lane 1</text>
    <text x="12" y="132" ${T} font-size="10" fill="#fff">Slip road</text><text x="16" y="104" ${T} font-size="10" fill="#fff">Solid: don’t cross</text>
    <text x="12" y="160" font-family="system-ui" font-size="11" fill="#fff">Traffic on the motorway has priority (rule 259)</text>`,
    'Joining a motorway: use the slip road to match speed, give priority to traffic in lane 1, and join where the line is broken',
    170
  );
}

function smartMotorway(): string {
  const head = (x: number, inner: string) => `<g transform="translate(${x},30)"><rect width="52" height="52" rx="4" fill="#111"/>${inner}</g>`;
  const lim = (n: number) => `<circle cx="26" cy="26" r="19" fill="none" stroke="#ff3b2f" stroke-width="4"/><text x="26" y="33" ${T} font-size="18" text-anchor="middle" fill="#fff">${n}</text>`;
  return `<svg viewBox="0 0 340 170" role="img" aria-label="Smart motorway gantry: red X closes lane 1, 50 mph limits in red circles over the other lanes, an emergency area with an orange SOS sign"><rect width="340" height="170" rx="12" fill="#1f6f4a"/>
    <rect x="40" y="22" width="200" height="6" fill="#6d737a"/>
    ${head(184, `<path d="M12 12 L40 40 M40 12 L12 40" stroke="#ff3b2f" stroke-width="7"/>`)}${head(116, lim(50))}${head(48, lim(50))}
    <text x="186" y="100" ${T} font-size="11" fill="#fff">Lane 1</text><text x="118" y="100" ${T} font-size="11" fill="#fff">Lane 2</text><text x="50" y="100" ${T} font-size="11" fill="#fff">Lane 3</text>
    <text x="10" y="124" ${T} font-size="12" fill="#fff">Red X: lane closed. You MUST NOT drive in it.</text>
    <text x="10" y="142" ${T} font-size="12" fill="#fff">Speed in a red circle: the law.</text>
    <g transform="translate(266,36) scale(0.62)">${signSvg({ kind: 'emergency-area' }, 100).replace('<svg ', '<svg x="0" y="0" ')}</g>
    <text x="10" y="162" font-family="system-ui" font-size="10.5" fill="#e8f3ec">Rules 258 and 261. Emergency areas: emergencies only (rule 270).</text></svg>`;
}

function nightLights(): string {
  return `<svg viewBox="0 0 340 170" role="img" aria-label="Night driving: main beam on an empty road, dipped beam when another vehicle approaches"><rect width="340" height="170" rx="12" fill="#0a0f1c"/>
    <rect x="0" y="40" width="340" height="40" fill="#24282e"/><rect x="0" y="110" width="340" height="40" fill="#24282e"/>
    ${car(40, 60, '#2f8a5f', 0)}<path d="M62 52 L330 30 L330 90 L62 68 Z" fill="#fff4c8" opacity="0.35"/>
    ${car(40, 130, '#2f8a5f', 0)}<path d="M62 124 L170 116 L170 144 L62 136 Z" fill="#fff4c8" opacity="0.35"/>
    ${car(300, 124, '#9aa3ab', 180)}<circle cx="278" cy="118" r="4" fill="#fff6d8"/><circle cx="278" cy="130" r="4" fill="#fff6d8"/>
    <text x="12" y="24" ${T} font-size="12" fill="#fff">Empty dark road: main beam</text>
    <text x="12" y="104" ${T} font-size="12" fill="#fff">Someone coming, or ahead: dip</text>
    <text x="12" y="164" font-family="system-ui" font-size="10.5" fill="#cfd8e3">You MUST NOT dazzle other road users (rule 114)</text></svg>`;
}

function devonRunMap(): string {
  return `<svg viewBox="0 0 340 170" role="img" aria-label="The run to the coast: Combe Lane from Ashcombe, the A386, Okement Cross roundabout, the A30, the M5 past junctions 1 and 2, the smart section and off at junction 3 for Seaview"><rect width="340" height="170" rx="12" fill="#b9d89a"/>
    <rect x="0" y="0" width="340" height="18" fill="#3f7f9a"/>
    <path d="M30 150 L30 120 L60 120 L60 96 L100 96" stroke="#6b6e70" stroke-width="4" fill="none"/>
    <path d="M100 160 L100 18" stroke="#50545a" stroke-width="8"/><circle cx="100" cy="112" r="7" fill="#7fb35a" stroke="#50545a" stroke-width="4"/>
    <path d="M30 150 L30 120 L60 120 L60 96 L100 96 L100 26 L130 26" stroke="#ffd23f" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
    <circle cx="30" cy="150" r="5" fill="#2f8a5f"/>
    <text x="38" y="160" ${T} font-size="10" fill="#1d2a1d">Ashcombe</text><text x="66" y="116" ${T} font-size="9.5" fill="#1d2a1d">Combe Lane</text>
    <text x="108" y="140" ${T} font-size="10" fill="#1d2a1d">A386</text><text x="108" y="104" ${T} font-size="10" fill="#1d2a1d">A30</text>
    <text x="108" y="70" ${T} font-size="10" fill="#1d4f9c">M5 · J1 · J2 · smart</text><text x="134" y="30" ${T} font-size="10" fill="#1d2a1d">J3 → Seaview</text>
    <text x="210" y="100" font-family="system-ui" font-size="11" fill="#1d2a1d">Rain all the way:</text><text x="210" y="116" font-family="system-ui" font-size="11" fill="#1d2a1d">wipers, dipped lights,</text><text x="210" y="132" font-family="system-ui" font-size="11" fill="#1d2a1d">four-second gaps</text></svg>`;
}

// ---- Week 4: expert ----------------------------------------------------------
const panel = (body: string, label: string, bg = '#1f6f4a') => `<svg viewBox="0 0 340 170" role="img" aria-label="${label}"><rect width="340" height="170" rx="12" fill="${bg}"/>${body}</svg>`;
const txt = (x: number, y: number, s: string, size = 12, fill = '#fff', weight = true) => `<text x="${x}" y="${y}" ${weight ? T : 'font-family="system-ui"'} font-size="${size}" fill="${fill}">${s}</text>`;

function hazardPerception(): string {
  return svg(
    `${road(60, 60)}${centre(90)}
    <rect x="40" y="38" width="70" height="20" fill="#7a4f9a"/><rect x="120" y="38" width="60" height="20" fill="#2e5c8a"/>
    ${car(60, 105, '#2f8a5f', 0)}${car(270, 75, '#b8352f', 180)}
    <circle cx="270" cy="75" r="26" fill="none" stroke="#ffd23f" stroke-width="4"/>
    ${txt(214, 30, 'Developing hazard', 13, '#ffd23f')}${txt(40, 32, 'Parked: a hazard, not developing', 10.5)}
    ${txt(12, 160, 'Tap when it starts to make you slow down, stop or steer', 11)}`,
    'Hazard perception: parked cars are a hazard, but an oncoming car you will have to wait for is a developing hazard'
  );
}

function levelCrossing(): string {
  return svg(
    `<rect x="0" y="60" width="340" height="56" fill="#50545a"/>
    <rect x="150" y="56" width="40" height="64" fill="#8a7f6b"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${152 + i * 8}" y="56" width="3" height="64" fill="#444"/>`).join('')}
    <rect x="166" y="30" width="6" height="30" fill="#ddd"/><rect x="150" y="18" width="38" height="16" rx="8" fill="#222"/>
    <circle cx="160" cy="26" r="5" fill="#e23b2e"/><circle cx="178" cy="26" r="5" fill="#5a1a14"/><circle cx="169" cy="12" r="4" fill="#f2a20c"/>
    <rect x="128" y="54" width="20" height="4" fill="#e23b2e"/>${car(80, 102, '#2f8a5f', 0)}
    ${txt(12, 30, 'Flashing red: you MUST stop', 12, '#ffd23f')}${txt(12, 140, 'Train gone, lights still flashing? Wait:', 11)}${txt(12, 156, 'another one is coming. Never stop on the crossing.', 11)}`,
    'Level crossing: steady amber, then flashing red lights and an alarm; you must stop and wait while the red lights flash'
  );
}

function emergencyVehicle(): string {
  return svg(
    `${road(60, 60)}${centre(90)}${car(240, 105, '#2f8a5f', 0)}
    <g transform="translate(90,105)"><rect x="-28" y="-12" width="56" height="24" rx="4" fill="#f4f4f4"/><rect x="-28" y="-3" width="56" height="6" fill="#2a7d3a"/><rect x="0" y="-15" width="10" height="5" fill="#2f6fe0"/></g>
    <path d="M250 120 L280 128" stroke="#ffd23f" stroke-width="3"/>
    ${txt(12, 30, 'Blue lights behind: stay calm', 13, '#ffd23f')}
    ${txt(12, 156, 'Let it pass when it’s safe and legal. No red lights, no kerbs.', 11)}`,
    'An ambulance with blue lights behind you: pull over when it is safe and legal to let it pass'
  );
}

function breakdown(): string {
  return svg(
    `${road(60, 60)}${car(260, 105, '#2f8a5f', 0)}
    <circle cx="236" cy="99" r="4" fill="#f28c1b"/><circle cx="236" cy="111" r="4" fill="#f28c1b"/>
    <polygon points="90,118 100,100 110,118" fill="none" stroke="#e23b2e" stroke-width="3"/>
    <path d="M110 140 L236 140" stroke="#fff" stroke-width="2"/><polygon points="236,135 244,140 236,145" fill="#fff"/><polygon points="110,135 102,140 110,145" fill="#fff"/>
    ${txt(140, 156, 'at least 45 m', 12)}${txt(12, 30, 'Hazard lights on, triangle behind', 13, '#ffd23f')}
    ${txt(12, 46, 'Never a triangle on a motorway', 11)}`,
    'Breakdown: hazard warning lights on and a warning triangle at least 45 metres behind, but never on a motorway'
  );
}

function drinkDrive(): string {
  return panel(
    `${txt(20, 34, 'Drink drive limits (England)', 14, '#ffd23f')}
    ${[
      ['Breath', '35 µg / 100 ml'],
      ['Blood', '80 mg / 100 ml'],
      ['Urine', '107 mg / 100 ml']
    ]
      .map(([k, v], i) => `<rect x="20" y="${50 + i * 30}" width="300" height="24" rx="6" fill="#ffffff22"/>${txt(30, 67 + i * 30, k, 12)}${txt(150, 67 + i * 30, v, 12)}`)
      .join('')}
    ${txt(20, 158, 'There is no safe amount. If you drink, don’t drive.', 11.5)}`,
    'Drink drive limits in England: breath 35 micrograms per 100 ml, blood 80 mg per 100 ml, urine 107 mg per 100 ml',
    '#5a2330'
  );
}

function newDrivers(): string {
  const dots = Array.from({ length: 6 }, (_, i) => `<circle cx="${60 + i * 44}" cy="80" r="16" fill="#e23b2e"/>${txt(55 + i * 44, 85, String(i + 1), 13)}`).join('');
  return panel(
    `${txt(20, 34, 'New drivers: the first two years', 14, '#ffd23f')}${dots}
    ${txt(20, 124, '6 points = licence revoked. Back to L plates,', 12)}${txt(20, 142, 'and both tests again.', 12)}
    ${txt(20, 160, 'A hand-held phone alone is 6 points and £200.', 11)}`,
    'New drivers: six penalty points within two years of passing and your licence is revoked; a hand-held phone offence is six points',
    '#2b3440'
  );
}

function ecoDriving(): string {
  return panel(
    `${txt(20, 30, 'Eco driving is safe driving', 14, '#ffd23f')}
    ${[
      ['👀', 'Look well ahead: ease off early'],
      ['🦶', 'Gentle on the pedals'],
      ['🧳', 'Empty boot, no roof box'],
      ['⏸', 'Waiting? Switch off (rule 123)'],
      ['🔌', 'EV: quiet, so watch for pedestrians']
    ]
      .map(([i, s], k) => `<text x="22" y="${58 + k * 24}" font-size="15">${i}</text>${txt(48, 58 + k * 24, s, 12)}`)
      .join('')}`,
    'Eco driving: look ahead, be gentle with the pedals, lose weight and drag, do not idle, and in an electric car remember it is quiet'
  );
}

function warningLights(): string {
  const lights: Array<[string, string, string]> = [
    ['#e23b2e', 'Red', 'Stop when safe: oil, brakes, temperature'],
    ['#f2a20c', 'Amber', 'Get it checked soon: engine, ABS, tyres'],
    ['#4fbf74', 'Green', 'Information: lights, indicators on'],
    ['#2f6fe0', 'Blue', 'Main beam is on']
  ];
  return panel(
    `${txt(20, 28, 'Dashboard warning lights', 14, '#ffd23f')}
    ${lights.map(([c, n, s], i) => `<circle cx="34" cy="${52 + i * 30}" r="10" fill="${c}"/>${txt(52, 57 + i * 30, n, 12)}${txt(104, 57 + i * 30, s, 10.5, '#fff', false)}`).join('')}`,
    'Dashboard warning lights: red means stop when safe, amber means get it checked, green and blue are information',
    '#1d2327'
  );
}

function satnav(): string {
  return panel(
    `<rect x="70" y="24" width="200" height="110" rx="14" fill="#11161c" stroke="#9aa3ab" stroke-width="3"/>
    <path d="M170 120 L170 70 L210 70" stroke="#4fbf74" stroke-width="8" fill="none"/><polygon points="206,60 224,70 206,80" fill="#4fbf74"/>
    <circle cx="170" cy="120" r="7" fill="#2f6fe0"/>${txt(84, 46, 'In 200 m, turn right', 12)}
    ${txt(20, 156, 'Wrong turn? Not a fault, if you do it safely.', 12, '#ffd23f')}`,
    'A sat nav showing turn right in 200 metres; taking a wrong turn is not a fault if you do it safely',
    '#2b3440'
  );
}

function theoryTest(): string {
  return panel(
    `<rect x="16" y="20" width="148" height="128" rx="10" fill="#ffffff1c"/><rect x="176" y="20" width="148" height="128" rx="10" fill="#ffffff1c"/>
    ${txt(28, 44, 'Multiple choice', 13, '#ffd23f')}${txt(28, 72, '50 questions', 12)}${txt(28, 92, '57 minutes', 12)}${txt(28, 120, 'Pass: 43', 16)}
    ${txt(188, 44, 'Hazard perception', 13, '#ffd23f')}${txt(188, 72, '14 clips', 12)}${txt(188, 92, 'up to 5 pts a hazard', 12)}${txt(188, 120, 'Pass: 44/75', 16)}
    ${txt(70, 164, 'Pass both parts on the same day', 11.5)}`,
    'The theory test: 50 multiple-choice questions in 57 minutes with a pass mark of 43, and 14 hazard clips with a pass mark of 44 out of 75',
    '#2e5c8a'
  );
}

function practicalTest(): string {
  return panel(
    `${txt(20, 28, 'The practical test (about 40 minutes)', 13, '#ffd23f')}
    ${[
      '👓 Eyesight: a number plate at 20 m',
      '❓ Tell me: explain a safety check',
      '🚗 General driving, maybe a manoeuvre',
      '🧭 Independent driving: ~20 minutes',
      '🙋 Show me: do it while driving'
    ]
      .map((s, i) => txt(22, 54 + i * 22, s, 12, '#fff', false))
      .join('')}
    ${txt(22, 164, 'Pass: 15 driving faults or fewer, no serious or dangerous', 10.5, '#ffd23f')}`,
    'The practical test: eyesight check, tell me question, general driving, independent driving and a show me question; pass with 15 or fewer driving faults and no serious or dangerous faults'
  );
}

function grandTour(): string {
  return panel(
    `<circle cx="60" cy="80" r="30" fill="#c58b5b"/><circle cx="170" cy="80" r="30" fill="#7a4f9a"/><circle cx="280" cy="80" r="30" fill="#3f7f9a"/>
    <path d="M92 80 L136 80 M202 80 L246 80" stroke="#ffd23f" stroke-width="4" stroke-dasharray="7 5"/>
    ${txt(40, 85, 'Leg 1', 12)}${txt(150, 85, 'Leg 2', 12)}${txt(260, 85, 'Leg 3', 12)}
    ${txt(22, 130, 'Little Ashby', 11)}${txt(138, 130, 'Mill Town', 11)}${txt(250, 130, 'A386 · A30', 11)}
    ${txt(30, 160, 'One test: faults add up across all three legs', 12, '#ffd23f')}`,
    'The Grand Tour: Little Ashby, then Mill Town, then the A386 and A30, marked as one test',
    '#1d2a3a'
  );
}

function graduation(): string {
  return panel(
    `<text x="170" y="70" text-anchor="middle" font-size="48">🎓</text>
    ${txt(170, 108, '30 days to expert', 18, '#ffd23f').replace('<text ', '<text text-anchor="middle" ')}
    ${txt(170, 132, 'Next: provisional licence, real lessons,', 12).replace('<text ', '<text text-anchor="middle" ')}
    ${txt(170, 150, 'theory test, then the practical.', 12).replace('<text ', '<text text-anchor="middle" ')}`,
    'Graduation: thirty days to expert; next, a provisional licence, real lessons, the theory test and the practical test',
    '#5a3a8a'
  );
}
