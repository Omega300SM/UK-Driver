import * as THREE from 'three';
import { h, type Screen } from '../router';
import type { LessonSession, Stage } from '../session';
import { app, setSetting } from '../state';
import { goHome, next, runStage } from '../nav';
import { stageLabel, toast } from './common';
import { Renderer } from '../../engine/renderer';
import { buildScene } from '../../world/scenes';
import { inRect, speedLimitAt, wrongSideBy as wrongSideAt, laneAt, junctionBoxAt, grow, roundaboutAt, carriagewayAt } from '../../world/layout';
import { buildPlayerCar, setLamp } from '../../world/playerCar';
import { speedRoundelSvg } from '../../world/signs';
import { signSvg } from '../../world/signSvg';
import { Car } from '../../sim/car';
import { Autopilot, type Waypoint } from '../../sim/autopilot';
import { StreetControl } from '../../sim/street';
import { RulesEngine } from '../../rules/RulesEngine';
import { day1Checks, angleDiff } from '../../rules/checks';
import { townChecks } from '../../rules/checks/town';
import { millTownChecks } from '../../rules/checks/roundabout';
import { RoadAnalyser } from '../../sim/analysis';
import { Traffic } from '../../sim/traffic';
import { instanced, baseBox, lambert } from '../../world/props';
import { Recorder } from '../../rules/recorder';
import { mph, type DriveEvent, type Fault, type Gear, type MirrorId, type Side, type SignalState } from '../../rules/types';
import { SpeechBubble } from '../../instructor/bubble';
import { SteeringWheel, Pedal } from '../../ui/hud/wheel';
import { sfx, engineStart, engineStop, engineUpdate } from '../../platform/audio';
import { isStandalone, isIOS } from '../../platform/ios';
import { requestMotionPermission, startTilt, stopTilt, tilt } from '../../platform/motion';
import type { DriveSetup, GuidedStep, Trigger } from '../../content/schema';
import { applyConditions, type LightsState } from '../../world/conditions';
import { devonChecks } from '../../rules/checks/fastRoads';
import { examinerCheck } from '../../rules/checks/street';
import { TELL_ME, SHOW_ME } from '../../content/showMeTellMe';

type DriveMode = Extract<Stage, 'guided' | 'free' | 'test' | 'hazards'>;

/** A step for the scripted driver used by e2e tests and screenshots. */
export type ScriptStep =
  | { act: 'belt' | 'handbrake' | 'mirror' | 'look' | 'signal' | 'gear' | 'lights' | 'wipers'; arg?: string }
  | { brake: boolean }
  | { wait: number }
  | { drive: Array<[number, number, number]> }
  /** Reverse through points (x, z, speed m/s; 0 = stop there). Select R first. */
  | { reverse: Array<[number, number, number]> }
  | { waitGap: Array<[number, number]>; secs?: number }
  /** Keep going in this lane until the lane at x (dual carriageway or motorway) has a safe gap alongside. */
  | { waitLane: number }
  | { waitFinishAsked: true }
  | { moveOff: 'left' | 'right' };

/** The driving screen used for guided, free and test drives. */
export function driveScreen(s: LessonSession, mode: DriveMode): Screen {
  // The Grand Tour's later legs drive in other maps: the session gives us the current leg.
  const lesson = s.legLesson();
  const test = lesson.test ?? { intro: '', directions: [], finishMarker: '', finishSay: '', timeLimitS: Infinity };
  const settings = app.save.settings;
  // Hazard perception: a clip is a short self-driving run in one of the maps.
  const clip = mode === 'hazards' ? lesson.hazards?.clips[s.hazardIndex] : undefined;
  const sceneId = clip?.sceneId ?? lesson.sceneId;
  const checksId = clip ? clip.sceneId : lesson.checks;
  const setup: DriveSetup =
    (clip
      ? { start: clip.start, traffic: clip.traffic ?? 'none', scripted: [{ ...clip.hazard, hazard: true }, ...(clip.others ?? [])], conditions: clip.conditions }
      : mode === 'guided'
        ? lesson.guided
        : mode === 'free'
          ? lesson.free
          : lesson.test) ?? {};
  const town = checksId !== 'carPark';

  // ---------- DOM ----------
  const canvas = h('canvas', { class: 'gl', 'aria-label': 'Road view. Swipe left or right to look over your shoulder.' }) as HTMLCanvasElement;
  const hud = h('div', { class: 'hud' });
  // Raindrops on the windscreen when it's raining and the wipers are off.
  const rainGlass = h('div', { class: 'rain-glass', 'aria-hidden': 'true' });
  const el = h('div', { class: `screen drive${clip ? ' hazard-mode' : ''}`, 'data-testid': `drive-${mode}` }, canvas, rainGlass, hud);

  const bubble = new SpeechBubble({ size: 46 });
  const wheel = new SteeringWheel();
  // Touch pedals are analogue: where your thumb sits on GO sets the speed you're asking for
  // (bottom: a crawl, middle: about 30 mph, top: 70), and the car eases towards it and holds it.
  const accel = new Pedal('accel', 'GO', 0.22, 0.45, { curve: (d) => d, rise: 1.6 });
  const brake = new Pedal('brake', 'BRAKE', 0.35, 1.4, { curve: (d) => 0.2 + 0.8 * d, rise: 2.2 });

  /**
   * HUD buttons fire on touch-down, not click: on iOS a tap with one finger
   * while another finger holds a pedal often never produces a click event.
   */
  const btn = (props: Record<string, unknown>, label: string | Node, fn: () => void) => {
    const b = h('button', props, label) as HTMLButtonElement;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      fn();
    });
    return b;
  };

  const mirrorBtn = (which: MirrorId, label: string, cls: string) =>
    btn({ class: `mirror-btn ${cls}`, 'data-hud': `mirror-${which}`, 'aria-label': `Check ${which} mirror` }, label, () => act.mirror(which));
  const lookBtn = (side: Side) =>
    btn({ class: 'look-btn', 'data-hud': `look-${side}`, 'aria-label': `Look over your ${side} shoulder` }, side === 'left' ? '👀↶' : '↷👀', () => act.shoulder(side));
  const mirrors = h('div', { class: 'mirrors' }, lookBtn('left'), mirrorBtn('left', 'L', 'side'), mirrorBtn('interior', 'MIRROR', 'interior'), mirrorBtn('right', 'R', 'side'), lookBtn('right'));
  const inset = h('div', { class: 'mirror-inset' });

  const speedV = h('span', { class: 'v' }, '0');
  const limitEl = h('span');
  // Countdown for timed tests (e.g. Rush Hour).
  const clockEl = h('span', { class: 'clock', 'data-testid': 'clock', 'aria-label': 'Time left' });
  const speedo = h('div', { class: 'speedo', 'data-testid': 'speedo' }, clockEl, speedV, h('span', { class: 'u' }, 'MPH'), limitEl);

  const beltBtn = btn({ class: 'hud-btn', 'data-hud': 'belt', 'data-testid': 'hud-belt' }, '🔗 Belt', () => act.belt());
  const hbBtn = btn({ class: 'hud-btn', 'data-hud': 'handbrake', 'data-testid': 'hud-handbrake' }, 'Handbrake', () => act.handbrake());
  const gearBtns: Record<Gear, HTMLButtonElement> = { P: null!, R: null!, D: null! };
  const gearEl = h('div', { class: 'gear', 'data-hud': 'gear' });
  for (const g of ['P', 'R', 'D'] as Gear[]) {
    gearBtns[g] = btn({ 'aria-label': `Gear ${g}`, 'data-testid': `hud-gear-${g}` }, g, () => act.gear(g));
    gearEl.append(gearBtns[g]);
  }
  const lightsBtn = btn({ class: 'hud-btn', 'data-hud': 'lights', 'aria-label': 'Headlights' }, '💡', () => act.lights());
  const wipersBtn = btn({ class: 'hud-btn', 'data-hud': 'wipers', 'aria-label': 'Wipers' }, '🌧', () => act.wipers());
  const hornBtn = btn({ class: 'hud-btn', 'aria-label': 'Horn' }, '📯', () => act.horn());
  const camBtn = btn({ class: 'hud-btn', 'aria-label': 'Switch camera' }, '🎥', () => act.camera());
  // Car controls on the right (next to the pedals), extras on the left.
  const trayRight = h('div', { class: 'tray tray-right' }, beltBtn, hbBtn, gearEl);
  const trayLeft = h('div', { class: 'tray tray-left' }, lightsBtn, wipersBtn, hornBtn, camBtn);

  const indL = btn({ class: 'ind', 'aria-label': 'Indicate left', 'data-testid': 'hud-ind-left' }, '◀', () => act.signal('left'));
  const indR = btn({ class: 'ind', 'aria-label': 'Indicate right', 'data-testid': 'hud-ind-right' }, '▶', () => act.signal('right'));
  const stalk = h('div', { class: 'stalk', 'data-hud': 'stalk' }, indL, indR);
  const pedals = h('div', { class: 'pedals' }, brake.el, accel.el);

  const stageTag = h('div', { class: 'stage-tag' }, `Day ${lesson.day} · ${stageLabel(mode)}`);
  const quitBtn = btn({ class: 'hud-btn', 'aria-label': 'Leave lesson' }, '✕', () => goHome());
  const topLeft = h('div', { class: 'top-left' }, quitBtn);
  if (mode === 'free') {
    let hi = 0;
    topLeft.append(
      btn({ class: 'hud-btn', 'data-testid': 'hint', 'aria-label': 'Hint' }, h('span', {}, '💡', h('span', { class: 'lbl-long' }, ' Hint')), () => {
        sfx.tap();
        const hints = lesson.free?.hints ?? [];
        if (hints.length) bubble.say(hints[hi++ % hints.length], 'happy', settings.voice);
      })
    );
  }
  if (mode !== 'test') topLeft.append(
      btn(
        { class: 'hud-btn', 'data-testid': 'drive-finish' },
        mode === 'free' ? h('span', {}, h('span', { class: 'lbl-long' }, 'Ready for test ›'), h('span', { class: 'lbl-short' }, 'Test ›')) : 'Skip ›',
        () => finishStage()
      )
    );
  topLeft.append(stageTag);
  hud.append(topLeft, mirrors, inset, speedo, trayLeft, trayRight, wheel.el, stalk, pedals, bubble.el);

  // ---------- World ----------
  const renderer = new Renderer(canvas, settings.lowPower);
  const world = buildScene(sceneId);
  const L = world.layout;
  renderer.scene.add(world.root);
  renderer.scene.background = new THREE.Color(0xbcd9ea);
  renderer.scene.fog = town ? new THREE.Fog(0xcfe0ea, 90, 340) : new THREE.Fog(0xcfe0ea, 70, 260);
  const carMesh = buildPlayerCar();
  renderer.scene.add(carMesh.group);
  // Weather and time of day (Week 3 onwards; other scenes keep their own sky).
  const conds = applyConditions(renderer.scene, world.root, carMesh.group, setup.conditions ?? {}, L.fogZones ?? [], !!setup.conditions || sceneId === 'devon');
  const mirrorCam = new THREE.PerspectiveCamera(55, 3, 0.3, 200);

  // AI cars: one instanced mesh each for bodies, cabins and shadows.
  const AI_MAX = 24;
  const aiBox = baseBox();
  const aiBodies = instanced(aiBox, lambert(0xffffff), Array.from({ length: AI_MAX }, () => ({ x: 0, z: 0, sx: 1.8, sy: 0.62, sz: 4.2, color: 0xffffff })));
  const aiCabs = instanced(aiBox, lambert(0xffffff), Array.from({ length: AI_MAX }, () => ({ x: 0, z: 0, color: 0x2b3440 })));
  const aiShadows = instanced(aiBox, new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.25, depthWrite: false }), Array.from({ length: AI_MAX }, () => ({ x: 0, z: 0 })));
  for (const m of [aiBodies, aiCabs, aiShadows]) {
    m.frustumCulled = false;
    renderer.scene.add(m);
  }
  // Head and tail lights for AI vehicles at night or in poor weather (one bar each, front white, rear red).
  const aiLamps = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), AI_MAX * 2);
  aiLamps.frustumCulled = false;
  aiLamps.count = 0;
  renderer.scene.add(aiLamps);
  const c0 = setup.conditions ?? {};
  const lampsOn = c0.time === 'night' || c0.time === 'dusk' || c0.weather === 'fog' || c0.weather === 'rain';
  const aiDummy = new THREE.Object3D();
  const aiColour = new THREE.Color();
  /** Box sizes [w, h, l] and heights for each kind's body and "cab" (rider, lorry cab, tractor cab). */
  const LOOK = {
    car: { body: [1.8, 0.62, 4.2], by: 0.3, cab: [1.6, 0.55, 2.2], cy: 0.92, cabFwd: 0, shadow: [2.2, 4.6] },
    bike: { body: [0.12, 0.8, 1.7], by: 0.25, cab: [0.45, 0.75, 0.45], cy: 1.0, cabFwd: 0, shadow: [0.9, 2] },
    horse: { body: [0.6, 1.3, 2.2], by: 0.35, cab: [0.45, 0.75, 0.45], cy: 1.75, cabFwd: 0, shadow: [0.9, 2.8] },
    lorry: { body: [2.5, 3.0, 9.4], by: 0.9, cab: [2.4, 2.6, 2.3], cy: 0.7, cabFwd: 4.8, shadow: [3, 12.4] },
    tractor: { body: [2.0, 1.1, 3.4], by: 0.5, cab: [1.5, 1.4, 1.6], cy: 1.6, cabFwd: -0.6, shadow: [2.6, 5.8] }
  } as const;
  const renderTraffic = () => {
    const cars = traffic.cars.slice(0, AI_MAX);
    let lamps = 0;
    cars.forEach((c, i) => {
      const kind = c.kind ?? 'car';
      const lk = LOOK[kind];
      const fx = Math.sin(c.heading);
      const fz = Math.cos(c.heading);
      const back = kind === 'lorry' ? -1.3 : 0; // the trailer sits behind the cab
      aiDummy.rotation.set(0, c.heading, 0);
      aiDummy.position.set(c.x + fx * back, lk.by, c.z + fz * back);
      aiDummy.scale.set(lk.body[0], lk.body[1], lk.body[2]);
      aiDummy.updateMatrix();
      aiBodies.setMatrixAt(i, aiDummy.matrix);
      aiBodies.setColorAt(i, aiColour.setHex(kind === 'horse' ? 0x6b4a2e : kind === 'bike' ? 0x2b2f36 : kind === 'tractor' ? 0x3c7a2a : kind === 'lorry' ? 0xe9e6de : c.colour));
      aiDummy.position.set(c.x + fx * lk.cabFwd, lk.cy, c.z + fz * lk.cabFwd);
      aiDummy.scale.set(lk.cab[0], lk.cab[1], lk.cab[2]);
      aiDummy.updateMatrix();
      aiCabs.setMatrixAt(i, aiDummy.matrix);
      aiCabs.setColorAt(i, aiColour.setHex(kind === 'bike' || kind === 'horse' ? 0xd6f22b : kind === 'lorry' ? c.colour : kind === 'tractor' ? 0x2e5c2a : 0x2b3440));
      aiDummy.position.set(c.x, 0.015, c.z);
      aiDummy.scale.set(lk.shadow[0], 0.01, lk.shadow[1]);
      aiDummy.updateMatrix();
      aiShadows.setMatrixAt(i, aiDummy.matrix);
      if (lampsOn && (kind === 'car' || kind === 'lorry' || kind === 'tractor')) {
        const half = (kind === 'lorry' ? 12 : kind === 'tractor' ? 5.5 : 4.2) / 2;
        for (const [d, col] of [
          [half + 0.05, 0xfff6d8],
          [-half - 0.05, 0xff2a1a]
        ] as const) {
          aiDummy.position.set(c.x + fx * d, 0.7, c.z + fz * d);
          aiDummy.scale.set(lk.body[0] * 0.8, 0.18, 0.08);
          aiDummy.updateMatrix();
          aiLamps.setMatrixAt(lamps, aiDummy.matrix);
          aiLamps.setColorAt(lamps, aiColour.setHex(col));
          lamps++;
        }
      }
    });
    for (const m of [aiBodies, aiCabs, aiShadows]) {
      m.count = cars.length;
      m.instanceMatrix.needsUpdate = true;
    }
    aiLamps.count = lamps;
    aiLamps.instanceMatrix.needsUpdate = true;
    if (aiLamps.instanceColor) aiLamps.instanceColor.needsUpdate = true;
    if (aiBodies.instanceColor) aiBodies.instanceColor.needsUpdate = true;
    if (aiCabs.instanceColor) aiCabs.instanceColor.needsUpdate = true;
  };

  // ---------- Sim + rules ----------
  const car = new Car();
  const start = setup.start ?? L.start;
  car.reset(start.x, start.z, start.heading);
  car.gear = 'P';
  car.handbrake = true;
  car.grip = conds.state().wet ? 0.6 : 1;
  const rules = new RulesEngine(
    clip ? [] : [...(checksId === 'devon' ? devonChecks() : checksId === 'millTown' ? millTownChecks() : town ? townChecks() : day1Checks()), examinerCheck()],
    mode === 'test' ? 'test' : 'coach'
  );
  const recorder = new Recorder();
  const traffic = new Traffic(L, setup.traffic ?? 'none', setup.scripted ?? [], 3, start);
  // Traffic lights, crossings and pedestrians (Week 2 onwards).
  const street = L.signals?.length || L.crossings?.length ? new StreetControl(L, setup.traffic ?? 'none') : null;
  traffic.street = street;
  let t = 0;
  // Day 1 teaches the belt in the guided drive; later lessons start belted except for the test.
  let belt = mode === 'free' || (mode === 'guided' && lesson.day > 1);
  let signal: SignalState = 'off';
  let signalHeading = 0;
  let signalTurned = false;
  let lights: LightsState = 'off';
  let wipers = false;
  let cameraMode = settings.camera;
  let stationary = true;
  let stillFor = 0;
  let mirrorUntil = 0;
  let mirrorWhich: MirrorId = 'interior';
  let lookYaw = 0;
  let lookTarget = 0;
  let lookUntil = 0;
  let blinkPhase = 0;
  let ended = false;
  let paused = false;
  let autopilot: Autopilot | null = null;
  let scriptQueue: Array<{ at: number; fn: () => void }> = [];
  const keys = new Set<string>();
  const pendingClips: Array<{ fault: Fault; at: number }> = [];

  rules.seed({ seatbelt: belt, handbrake: true });

  const emit = (ev: DriveEvent) => {
    const faults = rules.emit(ev);
    stepEvents.add(eventKey(ev));
    return faults;
  };

  rules.onFault((f) => {
    if (mode === 'test') {
      sfx.fault();
      showFaultToast(f.severity === 'minor' ? 'Driving fault noted' : f.severity === 'serious' ? 'Serious fault' : 'Dangerous fault');
      if (f.severity === 'dangerous') {
        s.clips.push({ fault: f, frames: recorder.clip(t, 8) });
        endTest(true);
      } else pendingClips.push({ fault: f, at: t + 1.5 });
    } else {
      // Coaching: Maggie mentions it kindly, without marking anything.
      sfx.fault();
      if (mode === 'free') bubble.say(f.message, 'concerned', settings.voice);
      else showFaultToast(f.category);
    }
  });

  const showFaultToast = (text: string) => {
    const tEl = h('div', { class: 'fault-toast' }, text);
    hud.append(tEl);
    setTimeout(() => tEl.remove(), 1800);
  };

  // ---------- Actions (shared by touch, keyboard and scripted tests) ----------
  const act = {
    mirror(which: MirrorId) {
      sfx.tap();
      mirrorWhich = which;
      mirrorUntil = t + 1.3;
      emit({ type: 'mirror', t, which });
    },
    shoulder(side: Side) {
      sfx.tap();
      lookTarget = side === 'right' ? -2.2 : 2.2;
      lookUntil = t + 0.9;
      emit({ type: 'shoulder', t, side });
    },
    signal(dir: Side | 'off') {
      const next: SignalState = dir === 'off' || signal === dir ? 'off' : dir;
      signal = next;
      signalHeading = car.heading;
      signalTurned = false;
      blinkPhase = 0;
      sfx.tick();
      emit({ type: 'signal', t, state: next });
      refreshHud();
    },
    belt() {
      belt = !belt;
      sfx.belt();
      emit({ type: 'seatbelt', t, on: belt });
      refreshHud();
    },
    handbrake() {
      car.handbrake = !car.handbrake;
      if (car.handbrake) handbrakeSinceStop = true;
      sfx.handbrake();
      emit({ type: 'handbrake', t, on: car.handbrake });
      refreshHud();
    },
    gear(g: Gear) {
      if (g === car.gear) return;
      if (Math.abs(car.speed) > 0.3) {
        bubble.say('Let’s stop completely before changing gear.', 'neutral', settings.voice);
        return;
      }
      if (brakeValue < 0.1 && car.gear === 'P') {
        sfx.fault();
        bubble.say('Foot on the brake first, then you can move the gear selector.', 'neutral', settings.voice);
        flash('brake');
        return;
      }
      car.gear = g;
      sfx.tap();
      emit({ type: 'gear', t, gear: g });
      refreshHud();
    },
    /** Headlights: off → dipped → main beam → off. */
    lights() {
      lights = lights === 'off' ? 'dipped' : lights === 'dipped' ? 'main' : 'off';
      sfx.tap();
      refreshHud();
      if (lights === 'dipped') shownMe('lights');
    },
    wipers() {
      wipers = !wipers;
      sfx.tap();
      refreshHud();
      if (wipers) shownMe('wipers');
    },
    horn() {
      sfx.horn();
      emit({ type: 'horn', t, speed: car.speed });
      shownMe('horn');
    },
    camera() {
      cameraMode = cameraMode === 'chase' ? 'cockpit' : 'chase';
      setSetting('camera', cameraMode);
      sfx.tap();
    }
  };

  let brakeValue = 0;
  const flash = (hudId: string) => {
    const e = hud.querySelector(`[data-hud="${hudId}"]`);
    e?.classList.add('hl');
    setTimeout(() => e?.classList.remove('hl'), 1500);
  };

  const refreshHud = () => {
    beltBtn.classList.toggle('on', belt);
    beltBtn.classList.toggle('warn', !belt);
    beltBtn.textContent = belt ? '🔗 Belt on' : '⚠ Belt off';
    hbBtn.classList.toggle('on', car.handbrake);
    hbBtn.textContent = car.handbrake ? 'Handbrake ON' : 'Handbrake off';
    for (const g of ['P', 'R', 'D'] as Gear[]) gearBtns[g].classList.toggle('on', car.gear === g);
    indL.classList.toggle('on', signal === 'left');
    indR.classList.toggle('on', signal === 'right');
    lightsBtn.classList.toggle('on', lights !== 'off');
    lightsBtn.classList.toggle('main', lights === 'main');
    lightsBtn.setAttribute('aria-label', lights === 'main' ? 'Headlights: main beam' : lights === 'dipped' ? 'Headlights: dipped' : 'Headlights: off');
    rainGlass.style.opacity = conds.state().wet ? (wipers ? '0.1' : '0.75') : '0';
    wipersBtn.classList.toggle('on', wipers);
    setLamp(carMesh.headlights, lights !== 'off', 0xfffbe0, 0xd8d8cc);
  };

  // ---------- Shoulder-check swipe on the road view ----------
  let swipe: { x: number; y: number; t: number; id: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => (swipe = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }));
  canvas.addEventListener('pointerup', (e) => {
    if (!swipe || swipe.id !== e.pointerId) return;
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && performance.now() - swipe.t < 700) act.shoulder(dx > 0 ? 'right' : 'left');
    swipe = null;
  });

  // ---------- Keyboard (desktop testing) ----------
  const keyMap: Record<string, () => void> = {
    q: () => act.signal('left'),
    e: () => act.signal('right'),
    m: () => act.mirror('interior'),
    ',': () => act.mirror('left'),
    '.': () => act.mirror('right'),
    z: () => act.shoulder('left'),
    x: () => act.shoulder('right'),
    h: () => act.handbrake(),
    b: () => act.belt(),
    p: () => act.gear('P'),
    r: () => act.gear('R'),
    d: () => act.gear('D'),
    c: () => act.camera()
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.type === 'keydown') {
      if (!keys.has(e.key)) keyMap[e.key.toLowerCase()]?.();
      keys.add(e.key);
    } else keys.delete(e.key);
    accel.set(keys.has('ArrowUp') || keys.has('w'));
    brake.set(keys.has('ArrowDown') || keys.has('s') || keys.has(' '));
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);

  // ---------- Guided steps ----------
  const steps: GuidedStep[] = mode === 'guided' ? (lesson.guided?.steps ?? []) : [];
  let stepIdx = -1;
  let stepStart = 0;
  let nudged = false;
  /** Controlled stop in progress: when and where "Stop!" was called, and when the brake went on. */
  let esStart: { t: number; v: number; x: number; z: number; braked: number } | null = null;
  const stepEvents = new Set<string>();

  const eventKey = (ev: DriveEvent): string => {
    switch (ev.type) {
      case 'mirror':
        return `mirror.${ev.which}`;
      case 'shoulder':
        return `shoulder.${ev.side}`;
      case 'turn':
        return `turned.${ev.dir}`;
      case 'rbExit':
        return `rbExit.${ev.rb}`;
      case 'rbEnter':
        return `rbEnter.${ev.rb}`;
      case 'stopLine':
        return `line.${ev.line}`;
      case 'passVulnerable':
        return `passed.${ev.kind}`;
      default:
        return ev.type;
    }
  };

  const startStep = (i: number) => {
    stepIdx = i;
    stepStart = t;
    nudged = false;
    stepEvents.clear();
    hud.querySelectorAll('.hl').forEach((e) => e.classList.remove('hl'));
    if (i >= steps.length) {
      s.guidedCompletion = 1;
      world.setMarker(null);
      bubble.say(lesson.guided?.outro ?? 'Lovely.', 'proud', settings.voice);
      sfx.fanfare();
      setTimeout(() => finishStage(), 3500 / app.timeScale);
      return;
    }
    const st = steps[i];
    bubble.say(st.say, 'happy', settings.voice);
    if (st.highlight) hud.querySelector(`[data-hud="${st.highlight}"]`)?.classList.add('hl');
    const m = /^(?:marker|stoppedAt)\.(.+)$/.exec(st.await);
    if (m) world.setMarker(m[1]);
  };

  const triggerMet = (trig: Trigger): boolean => {
    const [kind, arg] = trig.split('.') as [string, string];
    switch (kind) {
      case 'seatbelt':
        return belt;
      case 'brake':
        return brakeValue > 0.2;
      case 'gear':
        return car.gear === arg;
      case 'handbrake':
        return arg === 'on' ? car.handbrake : !car.handbrake;
      case 'mirror':
      case 'shoulder':
      case 'turned':
      case 'rbEnter':
      case 'rbExit':
      case 'line':
      case 'passed':
        return stepEvents.has(trig);
      case 'look':
        return stepEvents.has(`shoulder.${arg}`);
      case 'speedAbove':
        return mph(car.speed) >= Number(arg);
      case 'zone': {
        const z = L.markers.find((x) => x.id === arg);
        return !!z && inRect(z, car.x, car.z);
      }
      case 'signal':
        return signal === arg;
      case 'moving':
        return car.speed > 0.9;
      case 'wipers':
        return wipers === (arg === 'on');
      case 'lights':
        return lights === arg;
      case 'stopped':
        return Math.abs(car.speed) < 0.05 && t - stepStart > 0.4;
      case 'marker': {
        const mk = L.markers.find((x) => x.id === arg)!;
        return inRect(grow(mk, town ? 14 : 8), car.x, car.z);
      }
      case 'parkedIn':
        return Math.abs(car.speed) < 0.05 && !!inSpace(arg, 0.4, 0.35)?.inside;
      case 'stoppedAt': {
        const mk = L.markers.find((x) => x.id === arg);
        return !!mk && inRect(mk, car.x, car.z) && Math.abs(car.speed) < 0.05;
      }
    }
    return false;
  };

  // ---------- Test drive flow ----------
  let nextDir = 0;
  let awaitStop: string | null = null;
  let stopFor = 0;
  let wasInside = false;
  let finishShown = false;
  let finishStoppedFor = 0;
  let finishAskedAt = -1;

  // ---------- Hazard perception (Days 22 and 27) ----------
  let hazardReleasedAt = -1;
  let spottedAt = -1;
  let taps = 0;
  const MAX_TAPS = 10;
  const hazardBanner = h('div', { class: 'hazard-banner', 'data-testid': 'hazard-banner' });
  if (clip) {
    hazardBanner.textContent = `Clip ${s.hazardIndex + 1} of ${lesson.hazards!.clips.length} · Tap a developing hazard`;
    el.append(hazardBanner);
  }
  const hazardCar = () => traffic.cars.find((c) => c.hazard);
  /** Where the hazard is on screen (CSS pixels), if it's in view. */
  function hazardOnScreen(): { x: number; y: number; r: number } | null {
    const c = hazardCar();
    if (!c) return null;
    const r = canvas.getBoundingClientRect();
    const v = new THREE.Vector3(c.x, 0.9, c.z).project(renderer.camera);
    if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) return null;
    // Size on screen from a point a vehicle-length away.
    const e = new THREE.Vector3(c.x + 2.2, 0.9, c.z).project(renderer.camera);
    const px = ((v.x + 1) / 2) * r.width + r.left;
    const py = ((1 - v.y) / 2) * r.height + r.top;
    const ex = ((e.x + 1) / 2) * r.width + r.left;
    return { x: px, y: py, r: Math.max(60, Math.abs(ex - px) * 2.5) };
  }
  function tapAt(x: number, y: number) {
    if (!clip || ended) return;
    taps++;
    const mark = h('div', { class: 'hazard-flag' });
    const r = el.getBoundingClientRect();
    mark.style.left = `${x - r.left}px`;
    mark.style.top = `${y - r.top}px`;
    el.append(mark);
    if (taps > MAX_TAPS) {
      hazardBanner.textContent = 'Too many taps: this clip won’t score';
      hazardBanner.classList.add('bad');
      return;
    }
    const at = hazardOnScreen();
    if (spottedAt < 0 && hazardReleasedAt >= 0 && at && Math.hypot(x - at.x, y - at.y) < at.r) {
      spottedAt = t;
      mark.classList.add('hit');
      sfx.good();
    }
  }
  if (clip) canvas.addEventListener('pointerdown', (e) => tapAt(e.clientX, e.clientY));
  function hazardLogic() {
    if (hazardReleasedAt < 0 && hazardCar()) hazardReleasedAt = t;
    if (t < clip!.lengthS) return;
    ended = true;
    autopilot = null;
    brake.set(true);
    const tooMany = taps > MAX_TAPS;
    const spotted = spottedAt >= 0 && !tooMany;
    const reactS = spotted ? spottedAt - hazardReleasedAt : undefined;
    s.hazardTotal++;
    if (spotted) s.hazardSpotted++;
    s.hazardResults.push({ id: clip!.id, spotted, reactS, tooMany });
    const head = tooMany ? 'Too many taps' : spotted ? `Spotted, after ${reactS!.toFixed(1)} s` : 'Missed it';
    const msg = `${spotted ? 'Well spotted. ' : tooMany ? 'Tapping all the time won’t score on the real test either. ' : ''}${clip!.explain}`;
    bubble.say(msg, spotted ? 'happy' : 'neutral', settings.voice);
    const last = s.hazardIndex + 1 >= lesson.hazards!.clips.length;
    el.append(
      h(
        'div',
        { class: 'overlay', 'data-testid': 'hazard-over', 'data-spotted': String(spotted) },
        h(
          'div',
          { class: 'card' },
          h('h2', {}, `${clip!.title}: ${head}`),
          h('p', {}, msg),
          h(
            'button',
            {
              class: 'btn',
              'data-testid': 'next-clip',
              onclick: () => {
                s.hazardIndex++;
                if (last) next(s);
                else runStage(s);
              }
            },
            last ? 'See how you did' : 'Next clip'
          )
        )
      )
    );
  }

  // ---------- Vehicle safety questions and sat nav (Week 4) ----------
  let showMeAskedAt = -1;
  let showMeDone = false;
  function shownMe(control: 'lights' | 'horn' | 'wipers') {
    if (mode !== 'test' || !test.showMe || showMeAskedAt < 0 || showMeDone || test.showMe.control !== control) return;
    showMeDone = true;
    emit({ type: 'showMe', t, ok: true });
    bubble.say('Thank you.', 'happy', settings.voice);
  }
  const satnavEl = h('div', { class: 'satnav', 'data-testid': 'satnav', hidden: true });
  el.append(satnavEl);
  function showSatnav(text: string) {
    const lower = text.toLowerCase();
    const arrow = /roundabout/.test(lower) ? '⟳' : /\bleft\b/.test(lower) ? '↰' : /\bright\b/.test(lower) ? '↱' : /pull up|marker|stop/.test(lower) ? '⚑' : '↑';
    satnavEl.replaceChildren(h('div', { class: 'satnav-arrow' }, arrow), h('div', { class: 'satnav-text' }, text));
    satnavEl.hidden = false;
  }
  /** A "tell me" question before moving off: answered on a card, marked as a driving fault if wrong. */
  function askTellMe(done: () => void) {
    const q = TELL_ME[lesson.day % TELL_ME.length];
    const order = [0, 1, 2].sort(() => (app.e2e ? 0 : Math.random() - 0.5));
    paused = true;
    bubble.say(q.question, 'neutral', settings.voice);
    const answer = (i: number) => {
      const ok = i === 0;
      emit({ type: 'tellMe', t, ok });
      bubble.say(ok ? 'That’s right. Thank you.' : `Not quite. ${q.explain}`, ok ? 'happy' : 'concerned', settings.voice);
      ov.remove();
      paused = false;
      done();
    };
    const ov = h(
      'div',
      { class: 'overlay', 'data-testid': 'tell-me' },
      h(
        'div',
        { class: 'card' },
        h('h2', {}, 'Tell me'),
        h('p', {}, q.question),
        ...order.map((i) => h('button', { class: 'btn secondary option', 'data-tellme-correct': String(i === 0), onclick: () => answer(i) }, q.options[i]))
      )
    );
    el.append(ov);
  }

  const endTest = (early: boolean) => {
    if (ended) return;
    ended = true;
    s.testEndedEarly = early;
    // Flush any clips still waiting.
    for (const p of pendingClips.splice(0)) s.clips.push({ fault: p.fault, frames: recorder.clip(p.fault.t, 8) });
    s.testFaults = [...s.priorLegFaults, ...rules.faults];
    accel.set(false);
    autopilot = null;
    // The Grand Tour: on to the next map, keeping the faults so far.
    if (!early && s.legsLeft > 0) {
      const nextLeg = s.lesson.test!.legs![s.leg];
      s.priorLegFaults = s.testFaults;
      s.leg++;
      const n = s.testFaults.length;
      const msg = `${n === 0 ? 'Not a single fault so far. ' : `${n} ${n === 1 ? 'fault' : 'faults'} so far, but keep going. `}Next: ${nextLeg.title}.`;
      bubble.say(msg, 'happy', settings.voice);
      el.append(
        h(
          'div',
          { class: 'overlay', 'data-testid': 'leg-over' },
          h('div', { class: 'card' }, h('h2', {}, 'Leg complete'), h('p', {}, msg), h('button', { class: 'btn', 'data-testid': 'next-leg', onclick: () => runStage(s) }, `On to ${nextLeg.title}`))
        )
      );
      sfx.good();
      return;
    }
    const title = early ? 'I’m going to stop you there' : 'Test complete';
    const msg = early
      ? 'That was a dangerous fault, so in a real test the examiner would end it here. Don’t worry, we’ll look at exactly what happened.'
      : 'Right, that’s the end of the drive. Let’s pop in a few Highway Code questions, then I’ll give you your result.';
    bubble.say(msg, early ? 'concerned' : 'happy', settings.voice);
    const ov = h(
      'div',
      { class: 'overlay', 'data-testid': 'test-over' },
      h('div', { class: 'card' }, h('h2', {}, title), h('p', {}, msg), h('button', { class: 'btn', 'data-testid': 'to-quiz', onclick: () => finishStage() }, 'On to the quiz'))
    );
    el.append(ov);
    if (!early) sfx.good();
  };

  const finishStage = () => {
    if (mode === 'guided') s.guidedCompletion = Math.max(s.guidedCompletion, Math.max(0, stepIdx) / steps.length);
    if (mode === 'test' && !ended) {
      s.testFaults = [...s.priorLegFaults, ...rules.faults];
    }
    if (mode === 'guided' || mode === 'free') s.beltOn = belt;
    next(s);
  };

  // ---------- Main loop ----------
  let raf = 0;
  let last = performance.now();
  let fpsT = 0;
  let fpsN = 0;
  const fpsEl = app.debug ? h('div', { class: 'fps' }, '-- fps') : null;
  if (fpsEl) el.append(fpsEl);

  const tmpV = new THREE.Vector3();
  const tmpL = new THREE.Vector3();

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const real = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (fpsEl) {
      fpsT += real;
      fpsN++;
      if (fpsT > 0.5) {
        fpsEl.textContent = `${Math.round(fpsN / fpsT)} fps`;
        fpsT = fpsN = 0;
      }
    }
    if (paused) return render();
    let remaining = real * app.timeScale;
    while (remaining > 1e-6) {
      const dt = Math.min(1 / 60, remaining);
      remaining -= dt;
      simStep(dt);
    }
    render();
  };

  const simStep = (dt: number) => {
    t += dt;
    for (const sq of scriptQueue.filter((q) => q.at <= t)) sq.fn();
    scriptQueue = scriptQueue.filter((q) => q.at > t);

    // Input.
    const keySteer = keys.has('ArrowLeft') || keys.has('a') ? -1 : keys.has('ArrowRight') ? 1 : null;
    const ext = keySteer ?? (settings.tilt ? tilt() * (settings.tiltReverse ? -1 : 1) : null);
    wheel.update(dt, ext);
    let throttle = accel.update(dt);
    if (accel.touching) throttle = pedalThrottle(throttle, car.speed, car.gear);
    brakeValue = brake.update(dt);
    let steer = wheel.steer;
    if (autopilot && !ended) {
      const ap = autopilot.drive(car);
      if (ap) {
        // Scripted driver keeps a safe distance from AI cars ahead (two-second-ish gap).
        const [afx, afz] = car.forward;
        const wetGap = conds.state().wet;
        // ...and doesn't pass slower traffic on its left on a dual carriageway or motorway (rule 268).
        let rightLaneV = Infinity;
        const onCw = !!carriagewayAt(L, car.x, car.z);
        const look = onCw ? Math.max(40, Math.abs(car.speed) * (wetGap ? 4.4 : 2.3) + 20) : 40;
        let gap = Infinity;
        for (const c of traffic.cars) {
          const dx = c.x - car.x;
          const dz = c.z - car.z;
          const along = dx * afx + dz * afz;
          const side = dx * afz - dz * afx; // + is to our left
          const across = Math.abs(side);
          if (along > 0 && along < look && across < 2.2) gap = Math.min(gap, along - 4.2);
          const sameWay = Math.sin(c.heading) * afx + Math.cos(c.heading) * afz > 0.7;
          if (onCw && sameWay && side < -2.2 && side > -6 && along > -3 && along < 70) rightLaneV = Math.min(rightLaneV, c.speed);
        }
        // ...and stops at red lights and for people on crossings, like a careful driver.
        if (street) {
          for (const { line, along } of street.linesAhead({ x: car.x, z: car.z, heading: car.heading, speed: car.speed }, 45)) {
            const front = along - 2.1;
            if (front < -0.3) continue;
            const committed = front < (car.speed * car.speed) / (2 * 6) && car.speed > 2;
            if (!committed && street.mustStop(line, front, car.speed)) {
              const vMax = Math.sqrt(2 * 2.2 * Math.max(0, front - 0.9));
              if (car.speed > vMax || front < 1.1) {
                ap.throttle = 0;
                ap.brake = Math.max(ap.brake, front < 1.1 ? 0.6 : Math.min(0.6, (car.speed - vMax) * 0.25 + 0.15));
              } else ap.throttle = Math.min(ap.throttle, 0.25);
              break;
            }
          }
        }
        // Two-second rule (rule 126), doubled in the wet (rule 227).
        // In town (30 mph or less) it follows closer, as town traffic does at low speed.
        const townRoad = speedLimitAt(L, car.x, car.z) <= 30;
        const safe = 3 + Math.abs(car.speed) * (conds.state().wet ? 4.4 : townRoad ? 1.6 : 2.3);
        if (gap < safe) {
          ap.throttle = 0;
          ap.brake = Math.max(ap.brake, gap < 2.5 ? 0.6 : Math.min(0.45, (safe - gap) * 0.12));
        }
        if (car.speed > rightLaneV - 0.5) {
          ap.throttle = 0;
          ap.brake = Math.max(ap.brake, Math.min(0.35, (car.speed - rightLaneV + 0.5) * 0.15));
        }
        throttle = ap.throttle;
        brakeValue = ap.brake;
        steer = ap.steer;
        wheel.angle = steer * SteeringWheel.MAX;
      } else {
        if (autopilot.endsStopped) brake.set(true); // hold the car where the script stopped it
        autopilot = null;
      }
    }
    if (settings.steeringAssist) steer = assist(steer);

    const shape = { x: car.x, z: car.z, heading: car.heading, speed: car.speed, corners: car.corners() };
    conds.update(dt, renderer.camera, car, lights);
    if (street && !ended) street.update(dt, [...traffic.cars, shape], shape);
    if (!ended) traffic.update(dt, shape);
    const movingObs = [...(traffic.cars.length ? traffic.obstacles() : []), ...(street ? street.obstacles() : [])];
    const res = ended ? {} : car.step(dt, { throttle, brake: brakeValue, steer }, L, movingObs);
    if (res.kerb !== undefined) emit({ type: 'kerb', t, speed: res.kerb });
    if (res.collision) emit({ type: 'collision', t, speed: res.collision.speed, what: res.collision.what });

    // Move-off / stop detection.
    const moving = Math.abs(car.speed) > 0.3;
    if (stationary && moving) {
      stationary = false;
      stillFor = 0;
      movedOffAt = t;
      if (car.speed > 0) emit({ type: 'moveOff', t, fromParked: !town || handbrakeSinceStop || kerbGapAtStop < 0.9 });
      else emit({ type: 'reverse', t });
    } else if (!stationary) {
      stillFor = Math.abs(car.speed) < 0.05 ? stillFor + dt : 0;
      if (stillFor > 0.25) {
        stationary = true;
        handbrakeSinceStop = false;
        // Stopped in traffic (at a roundabout, junction, lights or crossing) is not "parked", however close to the edge.
        kerbGapAtStop = town && !analyser.atControl() ? pullUpInfo().kerbGap : 9;
        emit({ type: 'stop', t });
      }
    }

    // Self-cancelling indicator, like a real stalk: once the wheel has turned
    // a fair way in the signalled direction (and the car has actually turned),
    // it cancels as the wheel comes back to the centre.
    // (Not while going round a roundabout: the wheel turns both ways there, and you keep signalling to your exit.)
    if (signal !== 'off' && !roundaboutAt(L, car.x, car.z, 1)) {
      const towards = signal === 'left' ? -car.steerAngle : car.steerAngle; // steerAngle > 0 is right
      const turnedBy = Math.abs(angleDiff(car.heading, signalHeading));
      if (towards > 0.14 && turnedBy > 0.35) signalTurned = true;
      if (signalTurned && Math.abs(car.steerAngle) < 0.03) {
        signal = 'off';
        emit({ type: 'signal', t, state: 'off' });
        refreshHud();
      }
    }

    const limit = speedLimitAt(L, car.x, car.z);
    const sit = town ? analyser.situation(t, limit, { pullingUp: mode === 'test' && (finishShown || awaitStop !== null), movedOffAt }) : null;
    const wrongSideBy = sit?.passingObstruction ? null : wrongSideAt(L, car.x, car.z, car.heading);
    emit({
      type: 'tick',
      t,
      dt,
      speed: car.speed,
      accel: car.accel,
      limitMph: limit,
      heading: car.heading,
      dist: Math.abs(car.speed * dt),
      wrongSideBy: sit?.inDoubleWhite ? wrongSideAt(L, car.x, car.z, car.heading) : wrongSideBy,
      handbrake: car.handbrake,
      throttle,
      ...(sit ?? {}),
      ...(checksId === 'devon' ? analyser.fastRoads(t, lights, conds.state(), emit) : {})
    });
    if (town && !ended) {
      analyser.junctionLines(t, emit);
      analyser.conflicts(t, emit);
      analyser.roundabouts(t, signal, emit);
      analyser.detectTurn(t, emit);
      analyser.streetEvents(t, dt, signal, emit);
      analyser.vulnerable(t, emit);
    }
    recorder.push({ t, x: car.x, z: car.z, heading: car.heading, speed: car.speed, steer, signal, brake: brakeValue });

    for (const p of pendingClips.filter((q) => q.at <= t)) s.clips.push({ fault: p.fault, frames: recorder.clip(p.fault.t, 8) });
    for (let i = pendingClips.length - 1; i >= 0; i--) if (pendingClips[i].at <= t) pendingClips.splice(i, 1);

    // Indicator blink + tick.
    if (signal !== 'off') {
      const prev = blinkPhase;
      blinkPhase = (blinkPhase + dt * 1.5) % 1;
      if (prev < 0.5 && blinkPhase >= 0.5) sfx.tock();
      if (blinkPhase < prev) sfx.tick();
    }

    // Stage logic.
    if (mode === 'guided' && stepIdx >= 0 && stepIdx < steps.length) {
      const st = steps[stepIdx];
      if (st.emergencyStop && !esStart) esStart = { t, v: Math.abs(car.speed), x: car.x, z: car.z, braked: -1 };
      if (esStart && esStart.braked < 0 && brakeValue > 0.5) esStart.braked = t;
      if (triggerMet(st.await)) {
        sfx.good();
        if (st.emergencyStop && esStart) {
          // Report the controlled stop against the Highway Code's typical figures (rule 126).
          const dist = Math.hypot(car.x - esStart.x, car.z - esStart.z);
          const react = esStart.braked > 0 ? esStart.braked - esStart.t : NaN;
          const v = mph(esStart.v);
          const typical = typicalStoppingM(v) * (conds.state().wet ? 2 : 1);
          bubble.say(
            `You stopped in ${Math.round(dist)} metres from ${Math.round(v)} miles an hour${Number.isFinite(react) ? `, reacting in ${react.toFixed(1)} seconds` : ''}. The Highway Code's typical figure ${conds.state().wet ? 'in the wet is at least' : 'is'} about ${Math.round(typical)} metres. ${dist <= typical ? 'Well done.' : 'That’s why we leave a big gap.'}`,
            'proud',
            settings.voice
          );
          esStart = null;
          const next = stepIdx + 1;
          setTimeout(() => startStep(next), 6500 / app.timeScale);
          stepIdx = -2; // hold the steps while Maggie talks
          return;
        }
        startStep(stepIdx + 1);
      } else if (!nudged && t - stepStart > 12) {
        nudged = true;
        bubble.say(st.nudge ?? `${st.say}`, 'neutral', settings.voice);
        if (st.highlight) flash(st.highlight);
      }
    }
    if (mode === 'test' && !ended) testLogic(dt);
    if (clip && !ended) hazardLogic();

    engineUpdate(Math.min(1, Math.abs(car.speed) / 14 + throttle * 0.35), throttle);
  };

  // ---------- Road analysis (town scenes): see src/sim/analysis.ts ----------
  const analyser = new RoadAnalyser(L, car, traffic, recorder);
  analyser.street = street;
  let movedOffAt = -Infinity;
  // Whether the next move-off is from a parked position (kerb or handbrake) or pulling away in traffic.
  let handbrakeSinceStop = true;
  let kerbGapAtStop = 0;
  const pullUpInfo = () => analyser.pullUpInfo();

  /** All of the car inside a marker (grown by `slack` m) and lined up with it. */
  const inSpace = (id: string, slack: number, maxAngle: number): { inside: boolean; angleErr: number } | null => {
    const mk = L.markers.find((m) => m.id === id);
    if (!mk) return null;
    const g = grow(mk, slack);
    const inside = car.corners().every(([px, pz]) => inRect(g, px, pz));
    const alongZ = mk.z1 - mk.z0 > mk.x1 - mk.x0;
    const axis = alongZ ? 0 : Math.PI / 2;
    const angleErr = Math.min(Math.abs(angleDiff(car.heading, axis)), Math.abs(angleDiff(car.heading, axis + Math.PI)));
    return { inside: inside && angleErr < maxAngle, angleErr };
  };
  const parkResult = () => {
    const kind = test.manoeuvre;
    if (!kind) return undefined;
    const sp = inSpace(test.finishMarker, 0.15, Math.PI)!; // a little slack for the width of the painted lines
    const mk = L.markers.find((m) => m.id === test.finishMarker)!;
    const towardAisle = (mk.z0 + mk.z1) / 2 < (L.markers.find((m) => m.id === 'car-park')?.z0 ?? 0) + 15 ? 0 : Math.PI;
    return {
      kind,
      inside: sp.inside,
      angleErr: kind === 'parallel' ? Math.abs(angleDiff(car.heading, 0)) : sp.angleErr,
      kerbGap: kind === 'parallel' ? pullUpInfo().kerbGap : null,
      reversedIn: Math.abs(angleDiff(car.heading, towardAisle)) < Math.PI / 2
    };
  };
  const finishEvent = (): DriveEvent => ({ type: 'finish', t, handbrake: car.handbrake, gear: car.gear, pullUp: test.pullUp ? pullUpInfo() : undefined, parked: parkResult() });

  const testLogic = (dt: number) => {
    // Directions are given in order. A direction with an intermediate marker
    // ("pull up at the marker") waits for the car to stop there first.
    if (awaitStop) {
      const mk = L.markers.find((m) => m.id === awaitStop);
      const inside = !!mk && inRect(mk, car.x, car.z);
      if (inside) wasInside = true;
      stopFor = inside && Math.abs(car.speed) < 0.05 ? stopFor + dt : 0;
      if (stopFor > 0.8) awaitStop = null;
      else if (mk && wasInside && !inRect(grow(mk, 12), car.x, car.z)) {
        awaitStop = null; // drove past it; carry on with the route
        bubble.say('Not to worry, we’ll carry on.', 'neutral', settings.voice);
      }
    } else {
      const d = test.directions[nextDir];
      if (d && inRect(d.at, car.x, car.z)) {
        nextDir++;
        if (test.satnav) showSatnav(d.say);
        bubble.say(test.satnav ? `Sat nav: ${d.say}` : d.say, 'happy', settings.voice);
        if (d.marker) {
          world.setMarker(d.marker);
          if (d.marker === test.finishMarker) finishShown = true;
          else {
            awaitStop = d.marker;
            stopFor = 0;
            wasInside = false;
          }
        }
      }
    }
    // "Show me" question while driving: ask on entering its area; 15 seconds to do it.
    const sm = test.showMe;
    if (sm && showMeAskedAt < 0 && inRect(sm.at, car.x, car.z)) {
      showMeAskedAt = t;
      bubble.say(sm.ask ?? SHOW_ME[sm.control], 'neutral', settings.voice);
    }
    if (sm && showMeAskedAt >= 0 && !showMeDone && t - showMeAskedAt > 15) {
      showMeDone = true;
      emit({ type: 'showMe', t, ok: false });
    }
    const fm = L.markers.find((m) => m.id === test.finishMarker);
    const there = test.manoeuvre ? !!inSpace(test.finishMarker, 0.6, 0.45)?.inside : !!fm && inRect(fm, car.x, car.z);
    const inFinish = finishShown && there && Math.abs(car.speed) < 0.05;
    finishStoppedFor = inFinish ? finishStoppedFor + dt : 0;
    if (finishStoppedFor > 0.8 && finishAskedAt < 0) {
      finishAskedAt = t;
      bubble.say(test.finishSay, 'happy', settings.voice);
    }
    if (finishAskedAt >= 0) {
      const secured = car.handbrake && car.gear === 'P';
      if ((secured && t - finishAskedAt > 0.6) || t - finishAskedAt > 12 || (Math.abs(car.speed) > 1 && t - finishAskedAt > 2)) {
        emit(finishEvent());
        endTest(false);
      }
    }
    if (t > test.timeLimitS) {
      if (test.timed && finishAskedAt < 0) emit({ type: 'timeUp', t });
      emit({ type: 'finish', t, handbrake: car.handbrake, gear: car.gear });
      endTest(false);
    }
  };

  /** Gentle lane-keeping: steer towards the middle of the left-hand lane. */
  const assist = (steer: number): number => {
    if (Math.abs(steer) > 0.35 || car.speed < 1) return steer;
    const lane = laneAt(L, car.x, car.z);
    if (!lane || junctionBoxAt(L, car.x, car.z)) return steer;
    const fx = Math.sin(car.heading);
    const fz = Math.cos(car.heading);
    let target: number;
    let axisHeading: number;
    let lateral: number; // positive = too far right
    if (lane.axis === 'x') {
      if (Math.abs(fx) < 0.9) return steer;
      axisHeading = fx > 0 ? Math.PI / 2 : -Math.PI / 2;
      target = lane.centre + (fx > 0 ? -1.9 : 1.9);
      lateral = fx > 0 ? car.z - target : target - car.z;
    } else {
      if (Math.abs(fz) < 0.9) return steer;
      axisHeading = fz > 0 ? 0 : Math.PI;
      target = lane.centre + (fz > 0 ? 1.9 : -1.9);
      lateral = fz > 0 ? target - car.x : car.x - target;
    }
    const err = angleDiff(car.heading, axisHeading); // positive = pointing left
    return Math.max(-1, Math.min(1, steer + err * 1.4 - lateral * 0.12));
  };

  // ---------- Rendering ----------
  const render = () => {
    const [fx, fz] = car.forward;
    const [rx, rz] = car.right;
    const g = carMesh.group;
    g.position.set(car.x, 0, car.z);
    g.rotation.y = car.heading;
    for (const p of carMesh.frontWheels) p.rotation.y = -car.steerAngle;
    for (const w of carMesh.wheels) w.rotation.x += (car.speed / 0.33) * (1 / 60);
    const blinkOn = signal !== 'off' && blinkPhase < 0.5;
    setLamp(carMesh.indicators.left, blinkOn && signal === 'left', 0xffb020, 0x6b4a12);
    setLamp(carMesh.indicators.right, blinkOn && signal === 'right', 0xffb020, 0x6b4a12);
    setLamp(carMesh.brakeLights, brakeValue > 0.05, 0xff2a2a, 0x5a1010);
    indL.classList.toggle('blink', blinkOn && signal === 'left');
    indR.classList.toggle('blink', blinkOn && signal === 'right');

    // Shoulder look easing.
    if (t > lookUntil) lookTarget = 0;
    lookYaw += (lookTarget - lookYaw) * 0.18;
    const looking = Math.abs(lookYaw) > 0.05;

    const cam = renderer.camera;
    if (car.gear === 'R' && !looking) {
      // Reversing: a high view over the back of the car, like a parking camera.
      for (const o of carMesh.upper) o.visible = true;
      tmpV.set(car.x + fx * 3.2, 8.5, car.z + fz * 3.2);
      cam.position.lerp(tmpV, 0.2);
      tmpL.set(car.x - fx * 4.5, 0, car.z - fz * 4.5);
      cam.lookAt(tmpL);
    } else if (cameraMode === 'cockpit' || looking) {
      // Driver sits on the right in a UK car.
      tmpV.set(car.x + rx * 0.37 - fx * 0.15, 1.22, car.z + rz * 0.37 - fz * 0.15);
      const yaw = car.heading + lookYaw;
      tmpL.set(tmpV.x + Math.sin(yaw) * 10, 1.0, tmpV.z + Math.cos(yaw) * 10);
      cam.position.copy(tmpV);
      cam.lookAt(tmpL);
      for (const o of carMesh.upper) o.visible = false;
    } else {
      for (const o of carMesh.upper) o.visible = true;
      tmpV.set(car.x - fx * 7.2, 3.1, car.z - fz * 7.2);
      cam.position.lerp(tmpV, 0.2);
      tmpL.set(car.x + fx * 5, 0.9, car.z + fz * 5);
      cam.lookAt(tmpL);
    }

    world.update(t);
    world.updateStreet?.(street, t);
    if (traffic.cars.length || aiBodies.count) renderTraffic();

    // Mirror inset.
    let insetView = null;
    if (t < mirrorUntil) {
      const w = Math.min(260, renderer.size.w * 0.32);
      const hgt = w * 0.36;
      const x = (renderer.size.w - w) / 2;
      const y = 58;
      if (mirrorWhich === 'interior') {
        mirrorCam.position.set(car.x + fx * 0.2, 1.35, car.z + fz * 0.2);
        mirrorCam.lookAt(car.x - fx * 25, 1.0, car.z - fz * 25);
      } else {
        const side = mirrorWhich === 'right' ? 1 : -1;
        mirrorCam.position.set(car.x + rx * side * 1.25 + fx * 0.8, 1.05, car.z + rz * side * 1.25 + fz * 0.8);
        mirrorCam.lookAt(car.x + rx * side * 7 - fx * 25, 0.9, car.z + rz * side * 7 - fz * 25);
      }
      insetView = { camera: mirrorCam, rect: { x, y, w, h: hgt } };
      inset.classList.add('show');
      Object.assign(inset.style, { width: `${w + 10}px`, height: `${hgt + 10}px`, top: `${y - 5}px` });
    } else inset.classList.remove('show');

    renderer.render(insetView);

    // HUD numbers.
    const timed = mode === 'test' && !!test.timed;
    clockEl.hidden = !timed;
    if (timed) {
      const left = Math.max(0, Math.ceil(test.timeLimitS - t));
      const txt = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      if (clockEl.textContent !== txt) clockEl.textContent = txt;
      clockEl.classList.toggle('low', left <= 30);
    }
    const v = Math.round(mph(car.speed));
    speedV.textContent = String(v);
    const lim = speedLimitAt(L, car.x, car.z);
    speedo.classList.toggle('over', v > lim);
    if (settings.speedHud) {
      if (limitEl.dataset.lim !== String(lim)) {
        limitEl.dataset.lim = String(lim);
        const zone = L.speedZones.find((z) => inRect(z, car.x, car.z));
        limitEl.innerHTML = zone?.name.includes('national') ? signSvg({ kind: 'nsl' }, 40, 'National speed limit') : speedRoundelSvg(lim, 40);
      }
    } else limitEl.innerHTML = '';
  };

  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);

  // ---------- Scripted driving for e2e tests and screenshots ----------
  const script = {
    at(dtS: number, fn: () => void) {
      scriptQueue.push({ at: t + dtS, fn });
    },
    route(wps: Waypoint[]) {
      autopilot = new Autopilot(wps);
    }
  };

  const perfectMoveOff = (then: number) => {
    const q = (dtS: number, fn: () => void) => script.at(then + dtS, fn);
    q(0.2, () => !belt && act.belt());
    q(0.5, () => brake.set(true));
    q(1.0, () => act.gear('D'));
    q(1.4, () => car.handbrake && act.handbrake());
    q(1.8, () => act.mirror('interior'));
    q(2.2, () => act.mirror('right'));
    q(2.6, () => act.shoulder('right'));
    q(3.0, () => act.signal('right'));
    q(3.6, () => brake.set(false));
  };

  const hooks = {
    car,
    rules,
    /** Hazard perception (e2e): tap where the hazard is, if it's on screen. */
    tapHazard(): boolean {
      const at = hazardOnScreen();
      if (!at || hazardReleasedAt < 0) return false;
      tapAt(at.x, at.y);
      return spottedAt >= 0;
    },
    /** The hazard is released and in view (e2e). */
    hazardVisible(): boolean {
      return hazardReleasedAt >= 0 && !!hazardOnScreen();
    },
    /** A "show me" question is waiting to be answered (e2e). */
    get showMePending(): string | null {
      return showMeAskedAt >= 0 && !showMeDone ? test.showMe!.control : null;
    },
    /** The Three.js scene (for debugging in e2e mode). */
    scene: renderer.scene,
    act,
    get t() {
      return t;
    },
    get step() {
      return stepIdx;
    },
    /** Drive the guided lesson perfectly. */
    autoGuided() {
      perfectMoveOff(0);
      script.at(3.7, () => script.route([{ x: -20, z: -6.4, v: 2.6 }, { x: -2, z: -6.6, v: 2.6 }]));
      script.at(4.5, () => act.signal('off'));
      const waitPark = () => {
        if (stepIdx >= 11 && stepIdx <= 12) {
          if (stepIdx === 11) act.mirror('interior');
          if (stepIdx === 12) act.signal('left');
          script.at(0.4, waitPark);
          return;
        }
        if (stepIdx === 13) {
          script.route([{ x: 6, z: -7, v: 0 }]);
          script.at(0.4, waitPark);
          return;
        }
        if (stepIdx === 14) {
          brake.set(true);
          act.handbrake();
          script.at(0.3, () => act.gear('P'));
          script.at(0.6, () => act.signal('off'));
          script.at(0.9, () => brake.set(false));
          return;
        }
        script.at(0.4, waitPark);
      };
      script.at(5, waitPark);
    },
    /** Drive the test well (fault-free) or with chosen mistakes. */
    autoTest(opts: { skipMirrors?: boolean; hitSomething?: boolean } = {}) {
      if (opts.skipMirrors) {
        script.at(0.2, () => act.belt());
        script.at(0.5, () => brake.set(true));
        script.at(1.0, () => act.gear('D'));
        script.at(1.4, () => act.handbrake());
        script.at(1.8, () => brake.set(false));
      } else perfectMoveOff(0);
      script.at(opts.skipMirrors ? 2 : 3.7, () =>
        script.route(
          opts.hitSomething
            ? [{ x: -10, z: -6.5, v: 4 }, { x: 6, z: -14, v: 4 }]
            : [
                { x: -18, z: -6.4, v: 4 },
                { x: 0, z: -6.2, v: 4.2 },
                { x: 20, z: -3.4, v: 4.2 },
                { x: 36, z: -2.6, v: 4.2 },
                { x: 80, z: -2.6, v: 7.5 }
              ]
        )
      );
      script.at(5, () => signal !== 'off' && act.signal('off'));
      const approach = () => {
        if (car.x > 82 && !opts.hitSomething) {
          act.mirror('interior');
          script.at(0.4, () => act.signal('left'));
          script.at(0.8, () => script.route([{ x: 103, z: -2.8, v: 0 }]));
          const secure = () => {
            if (finishAskedAt >= 0) {
              brake.set(true);
              act.handbrake();
              script.at(0.3, () => act.gear('P'));
              script.at(0.5, () => act.signal('off'));
              return;
            }
            script.at(0.3, secure);
          };
          script.at(1, secure);
          return;
        }
        script.at(0.3, approach);
      };
      script.at(6, approach);
    },
    setTimeScale(k: number) {
      app.timeScale = k;
    },
    finish: () => finishStage(),
    endTest: () => {
      emit(finishEvent());
      endTest(false);
    },
    traffic,
    /** Put the car somewhere (tests and screenshots). */
    place(x: number, z: number, heading: number) {
      car.reset(x, z, heading);
    },
    get finishAsked() {
      return finishAskedAt >= 0;
    },
    /** Run a list of scripted steps through the same controls the player uses. */
    run(steps: ScriptStep[]) {
      let i = 0;
      const nextStep = (): void => {
        if (ended || i >= steps.length) return;
        const st = steps[i++];
        if ('act' in st) {
          if (st.act === 'belt') act.belt();
          else if (st.act === 'handbrake') act.handbrake();
          else if (st.act === 'mirror') act.mirror((st.arg ?? 'interior') as MirrorId);
          else if (st.act === 'look') act.shoulder((st.arg ?? 'right') as Side);
          else if (st.act === 'signal') act.signal((st.arg ?? 'off') as Side | 'off');
          else if (st.act === 'gear') act.gear((st.arg ?? 'D') as Gear);
          else if (st.act === 'lights') act.lights();
          else if (st.act === 'wipers') act.wipers();
          return script.at(0.25, nextStep);
        }
        if ('brake' in st) {
          brake.set(st.brake);
          return script.at(0.25, nextStep);
        }
        if ('wait' in st) return script.at(st.wait, nextStep);
        if ('drive' in st || 'reverse' in st) {
          brake.set(false);
          script.route('drive' in st ? st.drive.map(([x, z, v]) => ({ x, z, v })) : st.reverse.map(([x, z, v]) => ({ x, z, v, rev: true })));
          const poll = () => (autopilot ? script.at(0.2, poll) : nextStep());
          return script.at(0.2, poll);
        }
        if ('waitGap' in st) {
          const need = st.secs ?? 6;
          const poll = () => {
            // Cars queued behind us can't be the traffic we're waiting for.
            const [fx, fz] = car.forward;
            const behind = (c: { x: number; z: number; heading: number }) => {
              const dx = c.x - car.x;
              const dz = c.z - car.z;
              const cfx = Math.sin(c.heading);
              const cfz = Math.cos(c.heading);
              const sameWay = cfx * fx + cfz * fz > 0.7;
              // Measured in its own frame: we're ahead of it, in its lane (we may be angled at a give way).
              return dx * fx + dz * fz < -2 && Math.abs(-dx * cfz + dz * cfx) < 2.5 && sameWay;
            };
            const gap = Math.min(...st.waitGap.map(([x, z]) => traffic.timeToReach(x, z, behind)));
            return gap > need ? nextStep() : script.at(0.2, poll);
          };
          return poll();
        }
        if ('waitLane' in st) {
          const poll = () => {
            const [fx, fz] = car.forward;
            const busy = traffic.cars.some((c) => {
              const along = (c.x - car.x) * fx + (c.z - car.z) * fz;
              return Math.abs(c.x - st.waitLane) < 1.6 && along > -(12 + Math.max(0, c.speed - car.speed) * 3) && along < 18;
            });
            if (!busy) return nextStep();
            // Hold the lane, easing off so the traffic alongside can go by.
            script.route([{ x: car.x, z: car.z, v: car.speed }, { x: car.x + fx * 60, z: car.z + fz * 60, v: Math.max(12, car.speed - 3) }].slice(1));
            return script.at(0.2, poll);
          };
          return poll();
        }
        if ('waitFinishAsked' in st) {
          const poll = () => (finishAskedAt >= 0 ? nextStep() : script.at(0.25, poll));
          return poll();
        }
        if ('moveOff' in st) {
          const seq: ScriptStep[] = [
            { brake: true },
            { act: 'gear', arg: 'D' },
            { act: 'handbrake' },
            { act: 'mirror', arg: 'interior' },
            { act: 'mirror', arg: st.moveOff },
            { act: 'look', arg: st.moveOff },
            { act: 'signal', arg: st.moveOff }
          ];
          if (!belt) seq.unshift({ act: 'belt' });
          if (!car.handbrake) seq.splice(seq.findIndex((x) => 'act' in x && x.act === 'handbrake'), 1);
          steps.splice(i, 0, ...seq);
          return nextStep();
        }
      };
      nextStep();
    }
  };
  (window as unknown as { __drive?: typeof hooks }).__drive = hooks;

  // ---------- Lifecycle ----------
  /**
   * Full screen. Safari on iPhone can't hide its own toolbars from a web page; the app
   * only gets the whole screen when it's opened from the Home Screen. So in Safari we
   * explain how, once; where the Fullscreen API exists (Android, iPad) we offer it.
   */
  const FS_KEY = 'drive-england.fsCardSeen';
  const maybeFullscreenCard = () => {
    let seen = false;
    try {
      seen = localStorage.getItem(FS_KEY) === '1' || sessionStorage.getItem(FS_KEY) === '1';
    } catch {
      /* ignore */
    }
    const root = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
    const doc = document as Document & { webkitFullscreenEnabled?: boolean };
    // iPhone Safari only allows full screen for video, so it always gets the Home Screen steps.
    const iPhone = /iPhone|iPod/.test(navigator.userAgent);
    const canFullscreen = !iPhone && !!(root.requestFullscreen || root.webkitRequestFullscreen) && !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
    // Tests skip it unless they ask for it with ?fscard.
    const forced = app.e2e && new URLSearchParams(location.search).has('fscard');
    if (seen || isStandalone() || document.fullscreenElement || (app.e2e && !forced)) return;
    const ios = isIOS();
    if (!ios && !canFullscreen) return;
    paused = true;
    const close = (forever: boolean) => {
      try {
        (forever ? localStorage : sessionStorage).setItem(FS_KEY, '1');
      } catch {
        /* ignore */
      }
      card.remove();
      paused = false;
    };
    const goFull = async () => {
      try {
        await (root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen!());
        await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape').catch(() => {});
      } catch {
        toast('Full screen isn’t available in this browser.');
      }
      close(false);
      renderer.resize();
    };
    const card = h(
      'div',
      { class: 'overlay', 'data-testid': 'fullscreen-card' },
      h(
        'div',
        { class: 'card fs-card' },
        h('h2', {}, 'Play full screen'),
        ios && !canFullscreen
          ? h(
              'div',
              {},
              h('p', {}, 'Safari keeps its tabs and toolbar on screen. To drive with the whole screen, add the game to your Home Screen:'),
              h(
                'ol',
                { class: 'fs-steps' },
                h('li', {}, 'Tap Safari’s Share button ', h('b', {}, '⬆︎'), ' (on newer iPhones it may be under ', h('b', {}, '•••'), ').'),
                h('li', {}, 'Choose ', h('b', {}, 'Add to Home Screen'), ', then ', h('b', {}, 'Add'), '.'),
                h('li', {}, 'Open ', h('b', {}, 'Drive England'), ' from its new icon. Your progress comes with you.')
              )
            )
          : h('p', {}, 'Hide the browser bars and use the whole screen for driving.'),
        h(
          'div',
          { class: 'fs-actions' },
          canFullscreen ? h('button', { class: 'btn', 'data-testid': 'fs-go', onclick: () => void goFull() }, 'Go full screen') : null,
          h('button', { class: `btn ${canFullscreen ? 'secondary' : ''}`, 'data-testid': 'fs-later', onclick: () => close(false) }, 'Not now'),
          h('button', { class: 'btn secondary', 'data-testid': 'fs-never', onclick: () => close(true) }, 'Don’t show again')
        )
      )
    );
    el.append(card);
  };

  const startDrive = () => {
    maybeFullscreenCard();
    refreshHud();
    renderer.resize();
    if (settings.lineHints && setup.hint?.length) world.setHintPath(setup.hint);
    engineStart();
    if (clip) {
      // The car drives itself; the player watches and taps.
      belt = true;
      car.gear = 'D';
      car.handbrake = false;
      if (setup.conditions?.time === 'night') lights = 'dipped';
      refreshHud();
      script.route(clip.route.map(([x, z, v]) => ({ x, z, v })));
      if (s.hazardIndex === 0) bubble.say(lesson.hazards!.intro, 'happy', settings.voice);
      return;
    }
    const intro = (mode === 'guided' ? lesson.guided?.intro : mode === 'free' ? lesson.free?.intro : test.intro) ?? '';
    bubble.say(intro, 'happy', settings.voice);
    if (mode === 'test' && test.tellMe && s.leg === 0) setTimeout(() => askTellMe(() => {}), app.e2e ? 50 : 3500);
    if (mode === 'guided') setTimeout(() => stepIdx < 0 && startStep(0), app.e2e ? 50 : 4200);
    if (mode === 'test') {
      setTimeout(() => {
        if (!belt) flash('belt');
      }, 6000);
    }
  };

  const offerTilt = () => {
    paused = true;
    const close = () => {
      setSetting('tiltOffered', true);
      ov.remove();
      paused = false;
      startDrive();
    };
    const ov = h(
      'div',
      { class: 'overlay', 'data-testid': 'tilt-offer' },
      h(
        'div',
        { class: 'card' },
        h('h2', {}, 'Steer by tilting?'),
        h('p', {}, 'You can steer with the on-screen wheel, or by tilting your phone like a steering wheel. You can change this any time in Settings.'),
        h(
          'button',
          {
            class: 'btn',
            onclick: async () => {
              const ok = await requestMotionPermission();
              if (ok) {
                setSetting('tilt', true);
                startTilt();
              } else toast('Motion access wasn’t allowed, so we’ll use the wheel.');
              close();
            }
          },
          'Try tilt steering'
        ),
        h('button', { class: 'btn secondary', 'data-testid': 'tilt-no', onclick: close }, 'No thanks, use the wheel')
      )
    );
    el.append(ov);
  };

  return {
    el,
    landscape: true,
    onShow: () => {
      raf = requestAnimationFrame(frame);
      if (settings.tilt) startTilt();
      if (!settings.tiltOffered && !app.e2e) offerTilt();
      else startDrive();
    },
    destroy: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      engineStop();
      stopTilt();
      bubble.stop();
      renderer.dispose();
      const w = window as unknown as { __drive?: unknown };
      if (w.__drive === hooks) delete w.__drive;
    }
  };
}


/**
 * Typical overall stopping distance (m) for a car on a dry road, from the
 * Highway Code's chart (thinking + braking distance; see NEEDS_REVIEW.md),
 * interpolated between 20 and 70 mph.
 */
/** The speed (m/s) GO asks for at a given pedal depth: 0 at the very bottom, ~30 mph in the middle, 70 mph at the top. */
export function pedalTargetSpeed(depth: number): number {
  return (Math.min(70, Math.max(0, 78 * depth - 6)) * 1609.344) / 3600;
}

/**
 * Analogue GO: throttle that brings the car smoothly to the speed the pedal asks for and
 * holds it there (feed-forward for rolling and air drag, plus a gentle correction).
 * Flooring it (top tenth of the pedal) allows full power.
 */
export function pedalThrottle(depth: number, speed: number, gear: string): number {
  if (gear === 'R') return 0.5 * depth;
  const target = pedalTargetSpeed(depth);
  if (target <= 0) return 0;
  const lo = Math.min(target, 18);
  const hold = (0.12 + 0.0035 * lo * lo + 0.0028 * (target * target - lo * lo)) / 3.2;
  return Math.max(0, Math.min(depth > 0.9 ? 1 : 0.6, hold + 0.3 * (target - speed)));
}

export function typicalStoppingM(mphV: number): number {
  const table: Array<[number, number]> = [
    [20, 12],
    [30, 23],
    [40, 36],
    [50, 53],
    [60, 73],
    [70, 96]
  ];
  if (mphV <= 20) return (12 * mphV) / 20;
  for (let i = 1; i < table.length; i++) {
    const [a, da] = table[i - 1];
    const [b, db] = table[i];
    if (mphV <= b) return da + ((db - da) * (mphV - a)) / (b - a);
  }
  return 96;
}
