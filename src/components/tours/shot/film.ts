import { grab } from './grab';

const FPS = 30;

/**
 * A film the scrollbar plays. It is fetched whole and held in memory, so a seek
 * never waits for the network, and only one seek is ever in flight.
 */
export class Film {
  ready = false;
  /** could not be fetched, after several tries */
  failed = false;
  /** true once the first requested frame is on screen */
  shown = false;
  onframe: () => void = () => {};
  private job?: Promise<void>;
  private url = '';
  private want = -1;
  private at = -1;
  private stop = new AbortController();

  constructor(private el: HTMLVideoElement, private src: string, private frames: number) {
    el.addEventListener('seeked', this.landed);
  }

  load() {
    return (this.job ??= this.fetch().catch(() => {
      this.failed = true;
      this.onframe();
    }));
  }

  private async fetch() {
    this.url = URL.createObjectURL(await grab(this.src, this.stop.signal));
    await new Promise<void>((ok, no) => {
      this.el.addEventListener('loadeddata', () => ok(), { once: true });
      this.el.addEventListener('error', () => no(new Error('film')), { once: true });
      this.el.src = this.url;
      this.el.load();
    });
    this.ready = true;
    this.onframe();
  }

  /** Go to a point of the film, 0..1. */
  seek(t: number) {
    const f = Math.round(t * (this.frames - 1));
    if (!this.ready || f === this.want) return;
    this.want = f;
    if (!this.el.seeking) this.apply();
  }

  private apply() {
    this.at = this.want;
    this.el.currentTime = (this.at + 0.5) / FPS;
  }

  private landed = () => {
    if (this.want !== this.at) this.apply();
    if (!this.shown && this.want >= 0) {
      this.shown = true;
      this.onframe();
    }
  };

  dispose() {
    this.onframe = () => {};
    this.stop.abort();
    this.el.removeEventListener('seeked', this.landed);
    this.el.removeAttribute('src');
    if (this.url) URL.revokeObjectURL(this.url);
  }
}
