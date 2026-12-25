'use client';

import { useEffect, useRef } from 'react';

/** Lets the top bar sit clear over a full-screen picture while that picture is behind it. */
export function Tone() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const page = el?.closest<HTMLElement>('.tours');
    if (!el || !page) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) page.dataset.tone = 'drawing';
        else if (e.boundingClientRect.top > 0 || e.boundingClientRect.bottom < 0) {
          if (page.dataset.tone === 'drawing' && scrollY > innerHeight * 2) page.dataset.tone = 'page';
        }
      },
      { rootMargin: '0px 0px -96% 0px' },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return <span ref={ref} className="t-tone" aria-hidden="true" />;
}
