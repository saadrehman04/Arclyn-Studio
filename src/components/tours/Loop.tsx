'use client';

import { useEffect, useRef } from 'react';

/** A silent clip that loads as it approaches and only runs while it is on screen. */
export function Loop({ src, className, start = 0 }: { src: string; className?: string; start?: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!v.src) {
          v.src = `${src}#t=${start}`;
          v.load();
        }
        if (!calm) v.play().catch(() => {});
      } else v.pause();
    }, { rootMargin: '60% 0px' });
    seen.observe(v);
    return () => seen.disconnect();
  }, [src, start]);
  return <video ref={ref} className={className} muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" />;
}
