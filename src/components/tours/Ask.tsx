'use client';

import { useEffect, useRef, useState } from 'react';
import { LaunchTour } from '@/components/tours/LaunchTour';
import { ASKS, MEDIA, type Ask as Question } from '@/data/waha-one';

/** One answer: the view, and the pen lines drawn over it. Both sit in the same frame, so they crop together. */
function View({ ask, state, imgRef }: { ask: Question; state?: 'on' | 'was' | 'first'; imgRef: (el: HTMLImageElement | null) => void }) {
  const style = {
    '--from': `${ask.from[0]}% ${ask.from[1]}%`,
    '--keep-x': ask.keep[0] / 100,
    '--keep-y': ask.keep[1] / 100,
  } as React.CSSProperties;
  const src = `${MEDIA}/ask/${ask.id}`;
  return (
    <div className="ask-view" data-state={state} style={style}>
      <div className="ask-frame">
        <img ref={imgRef} src={`${src}.1100.webp`} srcSet={`${src}.1100.webp 1100w, ${src}.1600.webp 1600w`} sizes="(max-width: 820px) 92vw, 66vw" width={1600} height={1200} alt={ask.alt} loading="lazy" decoding="async" draggable={false} />
        <svg viewBox="0 0 1600 1200" aria-hidden="true">
          {ask.areas?.map((d, i) => <path key={d} className="ask-area" d={d} pathLength={1} style={{ '--i': i } as React.CSSProperties} />)}
          {ask.lines.map((d, i) => <path key={d} className="ask-line" d={d} pathLength={1} style={{ '--i': i } as React.CSSProperties} />)}
          {ask.ticks && <path className="ask-tick" d={ask.ticks} />}
        </svg>
        {ask.notes.map((note) => (
          <span key={note.text} className="ask-note" style={{ left: `${note.at[0]}%`, top: `${note.at[1]}%` }}>
            {note.text}
          </span>
        ))}
      </div>
    </div>
  );
}

/** A buyer's questions. Picking one opens its answer, and the view that proves it. */
export function Ask({ tourName, tourUrl }: { tourName: string; tourUrl: string }) {
  const [open, setOpen] = useState(0);
  const [view, setView] = useState<{ on: number; was: number }>({ on: 0, was: -1 });
  const [live, setLive] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pictures = useRef<(HTMLImageElement | null)[]>([]);
  const wanted = useRef(0);

  // The pen waits until someone is looking.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      setLive(true);
    }, { threshold: 0.4 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const pick = async (i: number) => {
    if (i === wanted.current) return;
    wanted.current = i;
    setOpen(i);
    const img = pictures.current[i];
    if (img) {
      img.loading = 'eager';
      await img.decode().catch(() => {});
    }
    if (wanted.current === i) setView((v) => (v.on === i ? v : { on: i, was: v.on }));
  };

  return (
    <div className="ask">
      <div className="ask-list">
        {ASKS.map((ask, i) => (
          <div key={ask.id} className="ask-item" data-open={i === open || undefined}>
            <h3>
              <button type="button" id={`ask-${ask.id}`} aria-expanded={i === open} aria-controls={`answer-${ask.id}`} onClick={() => pick(i)}>
                {ask.question}
              </button>
            </h3>
            <div className="ask-fold" id={`answer-${ask.id}`} role="region" aria-labelledby={`ask-${ask.id}`} inert={i !== open}>
              <div>
                <p>{ask.answer}</p>
                <LaunchTour name={tourName} url={`${tourUrl}#${ask.stop}`} className="ask-go">
                  {ask.go}
                </LaunchTour>
              </div>
            </div>
          </div>
        ))}
        <p className="ask-small">Measured in the tour’s own 3D model.</p>
      </div>
      <div ref={box} className="ask-views" data-live={live || undefined}>
        {ASKS.map((ask, i) => (
          <View
            key={ask.id}
            ask={ask}
            state={i === view.on ? (view.was < 0 ? 'first' : 'on') : i === view.was ? 'was' : undefined}
            imgRef={(el) => { pictures.current[i] = el; }}
          />
        ))}
      </div>
    </div>
  );
}
