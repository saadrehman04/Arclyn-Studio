'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { LaunchTour } from '@/components/tours/LaunchTour';
import { APARTMENTS, MEDIA } from '@/data/waha-one';
import { Film } from './film';
import { Scene, type Frame, type RoomId } from './scene';

/**
 * One unbroken camera move, driven by the scrollbar. All positions are in screens
 * of scroll. 3D scenes and films meet on identical camera positions, so the
 * hand-over between them is a swap, not an effect.
 */
const SPREAD = [0.12, 1] as const; // the drawing takes on colour
const PULL = [1, 2.7] as const; // the fourth floor slides out
const DIVE = [3.9, 5.5] as const; // down into the lounge
const ROOMS = [5.5, 7.1] as const; // look around, pick a room
const CLIMB = [7.1, 8.9] as const; // off the balcony, up to the roof
const LENGTH = 9.9;

const HERO_PITCH = { wide: 3, tall: -4 } as const;
const LOOK: Record<RoomId, [number, number]> = { a1: [100, -4], a2: [8, -6], a3: [32, -5], a4: [-35, -5], a5: [8, 1], r1: [180, -3] };
const ROOM_NAMES: [RoomId, string][] = [['a2', 'Lounge'], ['a1', 'Kitchen'], ['a3', 'Main bedroom'], ['a4', 'Second bedroom'], ['a5', 'Balcony']];
const STOPS: [string, number][] = [['Street', 1], ['Floor 4', 3], ['Lounge', 6.2], ['Roof', LENGTH]];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const near = (from: number, to: number) => from + ((((to - from) % 360) + 540) % 360) - 180;

/** Upright screens get their own film and drawing, framed for them. */
const UPRIGHT = '(max-aspect-ratio: 82/100)';
const watchFrame = (cb: () => void) => {
  const mq = matchMedia(UPRIGHT);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const useFrame = () => useSyncExternalStore<Frame | null>(watchFrame, () => (matchMedia(UPRIGHT).matches ? 'tall' : 'wide'), () => null);

export function Shot({ tourName, tourUrl, contactHref }: { tourName: string; tourUrl: string; contactHref: string }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const films = useRef<(HTMLVideoElement | null)[]>([]);
  const goRef = useRef<(id: RoomId) => void>(() => {});
  const frame = useFrame();
  const [flat, setFlat] = useState(false);
  /** Goes up each time the browser hands back a lost 3D context, to build the scene afresh. */
  const [life, setLife] = useState(0);
  const [room, setRoom] = useState<RoomId>('a2');
  const [stop, setStop] = useState(-1);
  const [lit, setLit] = useState(-1);
  const [hover, setHover] = useState(-1);
  const [turned, setTurned] = useState(false);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv || !frame) return;
    const page = el.closest<HTMLElement>('.tours');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(pointer: fine)').matches;

    let scene: Scene | null = null;
    try {
      scene = new Scene(cv);
    } catch {
      queueMicrotask(() => setFlat(true));
    }

    // A driver reset or a phone short of memory can take the 3D context away at any time.
    const onLost = (e: Event) => {
      e.preventDefault(); // asks the browser to give it back
      scene = null;
      shown = '';
      setFlat(true);
      wake();
    };
    const onBack = () => {
      setFlat(false);
      setLife((n) => n + 1);
    };
    cv.addEventListener('webglcontextlost', onLost);
    cv.addEventListener('webglcontextrestored', onBack);

    const line = (navigator as Navigator & { connection?: { downlink?: number; saveData?: boolean } }).connection;
    const light = !!line && (line.saveData || (line.downlink ?? 10) < 6);
    const cut = frame === 'tall' ? 't' : light ? 'm' : 'w';
    const [pull, dive, climb] = ['p1-f4', 'f4-a2', 'a5-r1'].map((name, i) => new Film(films.current[i]!, `${MEDIA}/film/${name}.${cut}.mp4`, [169, 175, 208][i]));

    // ---- state the loop owns -------------------------------------------------
    let target = 0;
    let s = -1;
    let vh = 1;
    let top = 0;
    let live = true;
    let raf = 0;
    let last = 0;
    let dirty = true;
    let ink = 0; // when the pen started
    let photo = 0; // when the colour arrived
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const look = { yaw: LOOK.a2[0], pitch: LOOK.a2[1], vx: 0, vy: 0, held: false, used: false };
    let here: RoomId = 'a2';
    let move: { to: RoomId; start: number; yaw: number; pitch: number; toYaw: number } | null = null;
    let queued: RoomId | null = null;
    let shown = '';
    let stopNow = -2;
    let litNow = -2;
    let heldAt = 0; // since when the shot has been waiting for a download
    let told = false;
    let ahead = false;
    const lostRooms = new Set<RoomId>();

    const caps = [...el.querySelectorAll<HTMLElement>('[data-cap]')].map((node) => {
      const [a, b] = node.dataset.cap!.split(' ').map(Number);
      return { node, a, b, was: -1 };
    });
    const layers = { gl: cv as HTMLElement, pull: films.current[0]!, dive: films.current[1]!, climb: films.current[2]! };
    const car = el.querySelector<HTMLElement>('.shot-car');
    const head = el.querySelector<HTMLElement>('.shot-head');
    const veil = el.querySelector<HTMLElement>('.shot-veil');

    const measure = () => {
      vh = el.offsetHeight / (LENGTH + 1);
      top = el.getBoundingClientRect().top + scrollY;
      scene?.resize(fine ? 1.5 : 2);
      dirty = true;
      onScroll();
    };
    const onScroll = () => {
      target = clamp((scrollY - top) / vh, 0, LENGTH + 1);
      wake();
    };

    // ---- rooms ----------------------------------------------------------------
    const settle = (id: RoomId) => {
      here = id;
      setRoom(id);
      scene?.sharpen(id, () => { dirty = true; wake(); });
    };
    const go = (id: RoomId) => {
      if (!scene || id === (move?.to ?? here)) return;
      if (move) { queued = id; return; }
      setRoom(id);
      scene.loadRoom(id).then(() => {
        if (move || here === id) return;
        look.vx = look.vy = 0;
        move = { to: id, start: performance.now(), yaw: look.yaw, pitch: look.pitch, toYaw: near(look.yaw, LOOK[id][0]) };
        wake();
      }, () => setRoom(here));
    };
    goRef.current = go;
    /** Be in a room without travelling there: used while a film covers the view. */
    const place = (id: RoomId) => {
      if (here === id && !move) return;
      move = queued = null;
      here = id;
      [look.yaw, look.pitch] = LOOK[id];
      look.vx = look.vy = 0;
      if (id !== 'r1') setRoom(id);
    };

    const paintRoom = (now: number, dt: number, edge: number, edgeTo: RoomId) => {
      if (!scene) return;
      let t = 0;
      if (move) {
        t = calm ? 1 : clamp((now - move.start) / 1150);
        const k = ease(t);
        look.yaw = move.yaw + (move.toYaw - move.yaw) * k;
        look.pitch = move.pitch + (LOOK[move.to][1] - move.pitch) * k;
        dirty = true;
        if (t >= 1) {
          settle(move.to);
          move = null;
          t = 0;
          if (queued) { const q = queued; queued = null; go(q); }
        }
      } else if (!look.held) {
        if (Math.abs(look.vx) + Math.abs(look.vy) > 0.002) {
          look.yaw += look.vx * dt;
          look.pitch = clamp(look.pitch + look.vy * dt, -55, 55);
          const drag = Math.exp(-dt * 4.2);
          look.vx *= drag;
          look.vy *= drag;
          dirty = true;
        } else if (!look.used && !calm && edge < 0.01) {
          look.yaw += dt * 2.2; // a slow turn, until someone takes over
          dirty = true;
        }
      }
      if (!dirty) return;
      // near a film the view returns to the exact angle that film starts or ends on
      const yaw = look.yaw + (near(look.yaw, LOOK[edgeTo][0]) - look.yaw) * edge;
      const pitch = look.pitch + (LOOK[edgeTo][1] - look.pitch) * edge;
      scene.inside(frame, yaw, pitch, here, move?.to ?? null, ease(t));
    };

    const fetchRoom = (id: RoomId) => {
      if (!scene || scene.has(id) || lostRooms.has(id)) return;
      scene.loadRoom(id).then(wake, () => { lostRooms.add(id); wake(); });
    };
    const settled = (f: Film) => f.ready || f.failed;
    /** The furthest point whose pictures have arrived. The shot waits there, then plays on to the scroll position. */
    const reach = () => {
      const space = (id: RoomId) => !scene || scene.has(id) || lostRooms.has(id);
      if (!settled(pull)) return PULL[0];
      if (!settled(dive)) return DIVE[0];
      if (!space('a2')) return ROOMS[0];
      if (!settled(climb)) return CLIMB[0];
      if (!space('r1')) return CLIMB[1];
      return LENGTH + 1;
    };

    // ---- one frame ------------------------------------------------------------
    const show = (name: keyof typeof layers) => {
      if (shown === name) return;
      shown = name;
      for (const [k, node] of Object.entries(layers)) node.dataset.on = k === name ? '1' : '0';
      dirty = true;
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const before = s;
      const aim = Math.min(target, Math.max(reach(), s));
      if (s < 0 || calm) s = aim;
      else {
        // never faster than the film can be followed when catching up after a wait
        const step = (aim - s) * (1 - Math.exp(-dt * 7.5));
        s += heldAt ? Math.min(step, dt * 2.4) : step;
        if (Math.abs(aim - s) < 0.0006) s = aim;
      }
      const short = target - s > 0.25 && aim < target;
      if (short && !heldAt) heldAt = now;
      if (heldAt && !short && Math.abs(target - s) < 0.05) heldAt = 0;
      const tell = short && now - heldAt > 350;
      if (tell !== told) setWaiting((told = tell));
      const moved = s !== before;
      if (moved) dirty = true;
      const at = (r: readonly [number, number]) => { const v = ramp(s, r[0], r[1]); return calm ? Math.round(v) : v; };

      // fetch each part a little ahead of when it is needed
      if (photo) void pull.load();
      if (target > 0.1) { // the visitor has set off: one part at a time, so the next one needed gets the whole line
        if (settled(pull)) { void dive.load(); fetchRoom('a2'); }
        if (settled(dive)) { void climb.load(); fetchRoom('a5'); }
        if (settled(climb)) fetchRoom('r1');
      }
      if (!ahead && s > 5.6 && scene?.has('r1')) { // the shot has all it needs: start on the pictures further down
        ahead = true;
        page?.querySelectorAll<HTMLImageElement>('img[loading=lazy]').forEach((img) => { img.loading = 'eager'; });
      }
      if (s > 4.6) scene?.sharpen('a2', () => { dirty = true; wake(); });
      if (s > 7.2) scene?.sharpen('r1', () => { dirty = true; wake(); });

      let busy = moved || s !== aim || (short && !told);
      if (s < PULL[0] || !pull.ready) {
        show('gl');
        if (scene) {
          const spread = at(SPREAD);
          const rest = 1 - ease(spread);
          mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-dt * 4));
          mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-dt * 4));
          if (Math.abs(mouse.tx - mouse.x) + Math.abs(mouse.ty - mouse.y) > 0.002) { dirty = true; busy = true; }
          const pen = ink ? (calm ? 1 : ease(clamp((now - ink) / 1900))) : 0;
          const built = photo ? (calm ? 1 : ease(clamp((now - Math.max(photo, ink + 700)) / 1500))) : 0;
          const rise = ink && !calm ? 1 - Math.pow(1 - clamp((now - ink) / 2600), 3) : 1;
          if ((ink && pen < 1) || (photo && built < 1) || rise < 1) { dirty = true; busy = true; }
          if (dirty) {
            const start = HERO_PITCH[frame] + (1 - rise) * 7;
            scene.drawing({ pen, built, spread, pitch: start + (-12 - start) * ease(clamp(spread * 1.02)), shift: [mouse.x * 1.1 * rest, mouse.y * 0.6 * rest] });
          }
        }
      } else if (s < DIVE[0] || !dive.ready) {
        pull.seek(at(PULL));
        if (pull.shown) show('pull');
      } else if (s < ROOMS[0] || (s < CLIMB[0] && !scene?.has('a2'))) {
        dive.seek(at(DIVE));
        if (dive.shown) show('dive');
        place('a2');
      } else if (scene?.has('a2') && (s < CLIMB[0] || !climb.ready)) {
        if (here === 'r1') place('a5');
        const into = 1 - ramp(s, ROOMS[0], ROOMS[0] + 0.3);
        const out = ramp(s, CLIMB[0] - 0.28, CLIMB[0]);
        if (s < ROOMS[0] + 0.12 && here !== 'a2') go('a2');
        if (s > CLIMB[0] - 0.34 && here !== 'a5') go('a5');
        paintRoom(now, dt, ease(Math.max(into, out)), out > 0 ? 'a5' : 'a2');
        show('gl');
        busy = true;
      } else if (s < CLIMB[1] || !scene?.has('r1')) {
        climb.seek(at(CLIMB));
        if (climb.shown) show('climb');
        place('a5');
      } else {
        if (here !== 'r1') { place('r1'); scene.sharpen('r1', () => { dirty = true; }); }
        paintRoom(now, dt, 1 - ramp(s, CLIMB[1], CLIMB[1] + 0.25), 'r1');
        show('gl');
        busy = true;
      }

      if (moved) {
        for (const c of caps) {
          const v = Math.round(Math.min(ramp(s, c.a, c.a + 0.16), 1 - ramp(s, c.b - 0.14, c.b)) * 100) / 100;
          if (v === c.was) continue;
          c.was = v;
          c.node.style.opacity = String(v);
          c.node.style.transform = `translate3d(0,${(1 - v) * (s < (c.a + c.b) / 2 ? 28 : -18)}px,0)`;
          c.node.style.visibility = v < 0.02 ? 'hidden' : 'visible';
        }
        if (head) head.style.opacity = String(1 - ramp(s, 0.2, 0.46));
        if (veil) veil.style.opacity = String(1 - ramp(s, 0.1, 0.42));
        if (car) car.style.transform = `translate3d(0,${carAt(s) * 100}%,0)`;
        const tone = scrollY > top + (LENGTH + 0.93) * vh ? 'page' : s < 0.83 ? 'drawing' : 'film';
        if (page && page.dataset.tone !== tone) page.dataset.tone = tone;
        const zone = (s > ROOMS[0] + 0.1 && s < CLIMB[0] - 0.1) || s > CLIMB[1] + 0.1 ? 'look' : '';
        if (el.dataset.zone !== zone) el.dataset.zone = zone;
        const nextStop = s < 0.83 ? -1 : s < 2 ? 0 : s < 4.7 ? 1 : s < 8 ? 2 : 3;
        if (nextStop !== stopNow) setStop((stopNow = nextStop));
        const nextLit = s > 2.72 && s < 3.92 ? clamp(Math.floor(ramp(s, 2.82, 3.72) * APARTMENTS.length), 0, APARTMENTS.length - 1) : -1;
        if (nextLit !== litNow) setLit((litNow = nextLit));
      }
      dirty = false;
      if (busy && live && !document.hidden) wake();
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

    // ---- input ----------------------------------------------------------------
    const onPointer = (e: PointerEvent) => {
      if (!fine || s > 1) return;
      mouse.tx = (e.clientX / innerWidth) * 2 - 1;
      mouse.ty = 1 - (e.clientY / innerHeight) * 2;
      wake();
    };
    const pad = el.querySelector<HTMLElement>('.shot-pad')!;
    let px = 0;
    let py = 0;
    let pt = 0;
    const down = (e: PointerEvent) => {
      if (el.dataset.zone !== 'look' || move) return;
      look.held = true;
      look.used = true;
      look.vx = look.vy = 0;
      [px, py, pt] = [e.clientX, e.clientY, e.timeStamp];
      pad.setPointerCapture(e.pointerId);
      setTurned(true);
    };
    const drag = (e: PointerEvent) => {
      if (!look.held) return;
      const k = (frame === 'wide' ? 90 : 62) / innerWidth;
      const t = Math.max(8, e.timeStamp - pt) / 1000;
      const [dx, dy] = [-(e.clientX - px) * k, (e.clientY - py) * k];
      look.yaw += dx;
      look.pitch = clamp(look.pitch + dy, -55, 55);
      look.vx = look.vx * 0.6 + (dx / t) * 0.4;
      look.vy = look.vy * 0.6 + (dy / t) * 0.4;
      [px, py, pt] = [e.clientX, e.clientY, e.timeStamp];
      dirty = true;
      wake();
    };
    const up = () => { look.held = false; };
    const key = (e: KeyboardEvent) => {
      const d = { ArrowLeft: -16, ArrowRight: 16 }[e.key];
      if (!d || el.dataset.zone !== 'look') return;
      look.used = true;
      look.vx = d * 4;
      setTurned(true);
      wake();
    };

    const seen = new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live) wake(); });
    seen.observe(el);
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', measure);
    addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', wake);
    pad.addEventListener('pointerdown', down);
    pad.addEventListener('pointermove', drag);
    pad.addEventListener('pointerup', up);
    pad.addEventListener('pointercancel', up);
    pad.addEventListener('keydown', key);
    for (const f of [pull, dive, climb]) f.onframe = () => { dirty = true; wake(); };

    let gone = false;
    measure();
    scene?.loadDrawing(
      frame,
      () => { if (!gone) { ink = performance.now(); dirty = true; wake(); } },
      () => { if (!gone) { photo = performance.now(); dirty = true; wake(); } },
    ).catch(() => { if (!gone) setFlat(true); });
    if (!scene) photo = 1; // nothing to draw, so go straight on to the films

    return () => {
      gone = true;
      live = false;
      cancelAnimationFrame(raf);
      seen.disconnect();
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', measure);
      removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', wake);
      pad.removeEventListener('pointerdown', down);
      pad.removeEventListener('pointermove', drag);
      pad.removeEventListener('pointerup', up);
      pad.removeEventListener('pointercancel', up);
      pad.removeEventListener('keydown', key);
      cv.removeEventListener('webglcontextlost', onLost);
      cv.removeEventListener('webglcontextrestored', onBack);
      for (const f of [pull, dive, climb]) f.dispose();
      scene?.dispose();
    };
  }, [frame, life]);

  const travel = useCallback((screens: number) => {
    const el = root.current;
    if (!el) return;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + (screens * el.offsetHeight) / (LENGTH + 1), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, []);

  const flatAt = hover >= 0 ? hover : lit;
  const apartment = APARTMENTS[Math.max(0, flatAt)];

  return (
    <section ref={root} className="shot" style={{ height: `calc(${LENGTH + 1} * 100lvh)` }} aria-label={`${tourName}, from model to roof garden`}>
      <div className="shot-stage">
        <div className="shot-head">
          <h1 className="t-display">
            <span>Walk through it</span> <span>before it’s built.</span>
          </h1>
        </div>

        {['pull', 'dive', 'climb'].map((name, i) => (
          <video key={`${name}-${frame}`} ref={(v) => { films.current[i] = v; }} className="shot-film" muted playsInline preload="auto" tabIndex={-1} aria-hidden="true" />
        ))}
        {/* keyed by frame: a lost WebGL context cannot be reused */}
        <canvas key={frame ?? 'none'} ref={canvas} className="shot-gl" data-on="1" hidden={flat} aria-hidden="true" />
        {flat && <picture className="shot-flat"><source media="(max-aspect-ratio: 82/100)" srcSet={`${MEDIA}/hero.t.still.webp`} /><img src={`${MEDIA}/hero.w.still.webp`} alt={`${tourName} in colour, in a street still in model form`} /></picture>}

        <div className="shot-shade" />
        <div className="shot-veil" />
        <div className="shot-pad" tabIndex={0} role="group" aria-label="360 degree view. Drag, or use the left and right arrow keys, to look around." />

        {/* The pulled-out floor: outlines sit on the film because both use its camera */}
        {frame && (
          <div className="shot-plan" data-cap="2.68 3.96">
            <svg viewBox={frame === 'wide' ? '-1 -0.5625 2 1.125' : '-0.5625 -1 1.125 2'} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              {APARTMENTS.map((a, i) => (
                <path key={a.id} d={a.outline} data-lit={i === flatAt || undefined} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(-1)} />
              ))}
            </svg>
          </div>
        )}

        <div className="shot-intro" data-cap="-1 0.42">
          <p>Virtual tours for property developers and agencies. Your buyer opens a link and goes inside while the building is still a drawing.</p>
          <div className="shot-actions">
            <LaunchTour name={tourName} url={tourUrl} className="t-btn t-btn-solid">Walk {tourName}</LaunchTour>
            <a href={contactHref} className="t-btn t-btn-line">Commission a tour</a>
          </div>
        </div>

        <div className="shot-cap" data-cap="0.82 1.6">
          <h2 className="t-shot">{tourName}</h2>
          <p>Faisal Hills, Taxila. This building is still a proposal.</p>
        </div>
        <div className="shot-cap" data-cap="1.72 2.62">
          <h2 className="t-shot">Pull out a floor</h2>
        </div>
        <div className="shot-cap shot-floor" data-cap="2.72 3.92">
          <h2 className="t-shot">Eight apartments, open from above</h2>
          <p className="shot-flatname">{apartment.label}</p>
        </div>
        <div className="shot-cap" data-cap="4.08 4.95">
          <h2 className="t-shot">Drop into the lounge</h2>
        </div>
        <div className="shot-cap shot-rooms" data-cap="5.6 7">
          <h2 className="t-shot">Now look around</h2>
          <p data-done={turned || undefined}>Drag to turn, or pick a room.</p>
          <div role="group" aria-label="Rooms">
            {ROOM_NAMES.map(([id, name]) => (
              <button key={id} type="button" aria-pressed={room === id} onClick={() => goRef.current(id)}>{name}</button>
            ))}
          </div>
        </div>
        <div className="shot-cap" data-cap="7.3 8.4">
          <h2 className="t-shot">Step off the balcony</h2>
        </div>
        <div className="shot-cap shot-end" data-cap="8.98 99">
          <h2 className="t-shot">And up to the roof</h2>
          <p>That was four stops. The full tour has eleven, and a guide who talks you round.</p>
          <LaunchTour name={tourName} url={tourUrl} className="t-btn t-btn-paper">Walk it yourself</LaunchTour>
        </div>

        <p className="shot-wait" data-on={waiting || undefined} role="status">{waiting ? 'Loading the next view' : ''}</p>

        <nav className="shot-rail" aria-label="Stops in the shot" data-off={stop < 0 || undefined}>
          <span className="shot-track"><span className="shot-car" /></span>
          {STOPS.map(([name, to], i) => (
            <button key={name} type="button" aria-current={stop === i ? 'step' : undefined} onClick={() => travel(to)}>{name}</button>
          ))}
        </nav>
      </div>
    </section>
  );
}

/** Where the marker sits on the rail, 0..3, for a scroll position. */
function carAt(s: number) {
  const pts = [[1, 0], [2.7, 1], [3.9, 1], [5.5, 2], [7.1, 2], [8.9, 3]];
  if (s <= pts[0][0]) return 0;
  for (let i = 1; i < pts.length; i++) if (s <= pts[i][0]) return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * ((s - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
  return 3;
}
