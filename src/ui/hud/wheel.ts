/**
 * Touch steering wheel. Drag round the rim to turn; it self-centres when let
 * go (like a real wheel's caster effect, but quicker so thumbs can rest).
 */
export class SteeringWheel {
  readonly el: HTMLElement;
  /** Degrees, −MAX..MAX. Positive = clockwise = right. */
  angle = 0;
  held = false;
  static readonly MAX = 150;
  private svg: SVGSVGElement;
  private lastA = 0;
  private pid: number | null = null;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'wheel';
    this.el.dataset.hud = 'wheel';
    this.el.setAttribute('aria-label', 'Steering wheel: drag round to steer');
    this.el.innerHTML = `<svg viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="44" fill="none" stroke="#1b1f23" stroke-width="10"/>
      <circle cx="50" cy="50" r="44" fill="none" stroke="#3a4148" stroke-width="4"/>
      <path d="M8 50 L36 50 M64 50 L92 50 M50 64 L50 92" stroke="#1b1f23" stroke-width="9" stroke-linecap="round"/>
      <circle cx="50" cy="50" r="15" fill="#22272c" stroke="#3a4148" stroke-width="2"/>
      <rect x="46" y="4" width="8" height="10" rx="2" fill="#ffd23f"/>
    </svg>`;
    this.svg = this.el.querySelector('svg')!;
    this.el.addEventListener('pointerdown', this.down);
    this.el.addEventListener('pointermove', this.move);
    this.el.addEventListener('pointerup', this.up);
    this.el.addEventListener('pointercancel', this.up);
  }

  private pointerAngle(e: PointerEvent): number {
    const r = this.el.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  }

  private down = (e: PointerEvent) => {
    e.preventDefault();
    this.el.setPointerCapture(e.pointerId);
    this.pid = e.pointerId;
    this.held = true;
    this.lastA = this.pointerAngle(e);
  };

  private move = (e: PointerEvent) => {
    if (!this.held || e.pointerId !== this.pid) return;
    const a = this.pointerAngle(e);
    let d = a - this.lastA;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    this.lastA = a;
    this.angle = Math.max(-SteeringWheel.MAX, Math.min(SteeringWheel.MAX, this.angle + d * 1.15));
  };

  private up = (e: PointerEvent) => {
    if (e.pointerId !== this.pid) return;
    this.held = false;
    this.pid = null;
  };

  /** Call every frame. `external` (tilt/keyboard) drives the wheel when not held. */
  update(dt: number, external: number | null): void {
    if (!this.held) {
      if (external !== null) this.angle += (external * SteeringWheel.MAX - this.angle) * Math.min(1, dt * 8);
      else this.angle *= Math.exp(-dt * 3.2);
      if (Math.abs(this.angle) < 0.3) this.angle = 0;
    }
    this.svg.style.transform = `rotate(${this.angle}deg)`;
  }

  get steer(): number {
    return this.angle / SteeringWheel.MAX;
  }
}

/** A hold-to-press pedal whose pressure ramps up the longer it is held. */
export class Pedal {
  readonly el: HTMLElement;
  held = false;
  heldFor = 0;
  private ids = new Set<number>();
  /** Touch: how far down the pedal is pressed (0 = a light touch at the bottom, 1 = thumb at the top). */
  private depth = 0;
  /** True while a finger is on the pedal (analogue); false for keyboard and scripted presses. */
  private analog = false;
  /** Current output, eased towards the target so a touch never jumps straight to full. */
  private value = 0;

  constructor(
    cls: string,
    label: string,
    private base: number,
    private rate: number,
    /** Analogue response: pedal depth (0..1) to output (0..1), and how fast it may rise per second. */
    private analogue: { curve: (d: number) => number; rise: number } = { curve: (d) => d, rise: 2 }
  ) {
    this.el = document.createElement('button');
    this.el.className = `pedal ${cls}`;
    this.el.dataset.hud = cls === 'accel' ? 'accel' : 'brake';
    this.el.setAttribute('aria-label', label);
    this.el.append(Object.assign(document.createElement('span'), { className: 'pedal-fill' }), Object.assign(document.createElement('span'), { className: 'pedal-label', textContent: label }));
    const track = (e: PointerEvent) => {
      const r = this.el.getBoundingClientRect();
      // Bottom of the pedal = light, top = flat to the floor.
      this.depth = Math.max(0, Math.min(1, (r.bottom - e.clientY) / Math.max(1, r.height)));
    };
    const on = (e: PointerEvent) => {
      e.preventDefault();
      this.el.setPointerCapture(e.pointerId);
      this.ids.add(e.pointerId);
      track(e);
      this.analog = true;
      this.held = true;
      this.el.classList.add('down');
    };
    const move = (e: PointerEvent) => {
      if (this.ids.has(e.pointerId)) track(e);
    };
    const off = (e: PointerEvent) => {
      this.ids.delete(e.pointerId);
      if (this.ids.size === 0) {
        this.held = false;
        this.analog = false;
        this.el.classList.remove('down');
      }
    };
    this.el.addEventListener('pointerdown', on);
    this.el.addEventListener('pointermove', move);
    this.el.addEventListener('pointerup', off);
    this.el.addEventListener('pointercancel', off);
  }

  /** A finger is on the pedal (analogue control). */
  get touching(): boolean {
    return this.analog && this.held;
  }

  /** Programmatic press (keyboard / scripted tests): the original press-and-hold ramp. */
  set(on: boolean): void {
    if (this.analog && this.ids.size) return; // a finger is on the pedal: touch wins
    this.held = on;
    this.analog = false;
    this.el.classList.toggle('down', on);
  }

  update(dt: number): number {
    this.heldFor = this.held ? this.heldFor + dt : 0;
    if (!this.held) this.value = 0;
    else if (this.analog) {
      const target = this.analogue.curve(this.depth);
      // Rise gently, ease off quickly.
      this.value += Math.max(-4 * dt, Math.min(this.analogue.rise * dt, target - this.value));
    } else this.value = Math.min(1, this.base + this.heldFor * this.rate);
    this.el.style.setProperty('--depth', this.value.toFixed(3));
    return this.value;
  }
}
