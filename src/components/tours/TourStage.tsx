'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import type { Tour } from '@/data/tours';

type TourStageProps = Pick<Tour, 'name' | 'views' | 'startView'> & { children?: React.ReactNode };

/**
 * The lift panel: pick a stop, the car moves, the picture changes.
 * Only the first picture loads with the page. The others are fetched when their
 * stop is hovered, focused or pressed, then stay mounted for an instant crossfade.
 */
export const TourStage: React.FC<TourStageProps> = ({ name, views, startView, children }) => {
  const [active, setActive] = useState(() => Math.max(0, views.findIndex((v) => v.id === startView)));
  const [requested, setRequested] = useState<number[]>([active]);

  const request = (i: number) => setRequested((prev) => (prev.includes(i) ? prev : [...prev, i]));
  const current = views[active];

  return (
    <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <figure className="min-w-0">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[var(--t-panel)] sm:aspect-video">
          {views.map((view, i) =>
            requested.includes(i) ? (
              <Image
                key={view.id}
                src={view.image}
                alt={i === active ? view.alt : ''}
                aria-hidden={i !== active}
                fill
                placeholder="blur"
                sizes="(max-width: 640px) 134vw, (max-width: 1024px) 100vw, (max-width: 1440px) 72vw, 1040px"
                className={`t-view object-cover ${i === active ? 'opacity-100' : 'opacity-0'}`}
              />
            ) : null,
          )}
        </div>
        <figcaption className="mt-4 text-base text-[var(--t-dim)]" aria-live="polite">
          {current.caption}
        </figcaption>
      </figure>

      <div className="flex flex-col gap-8 lg:justify-between">
        <div role="group" aria-label={`Views of ${name}, top floor first`} className="t-lift" style={{ ['--stop' as string]: active }}>
          <span className="t-lift-car" aria-hidden="true" />
          {views.map((view, i) => (
            <button
              key={view.id}
              type="button"
              className="t-lift-stop"
              aria-pressed={i === active}
              onPointerEnter={() => request(i)}
              onFocus={() => request(i)}
              onClick={() => {
                request(i);
                setActive(i);
              }}
            >
              <span className="t-lift-floor">{i === active || view.floor !== views[i - 1]?.floor ? view.floor : ''}</span>
              {view.label}
            </button>
          ))}
        </div>
        {children}
      </div>
    </div>
  );
};
