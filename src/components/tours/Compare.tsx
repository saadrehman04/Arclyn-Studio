'use client';

import { useEffect, useRef } from 'react';
import { MEDIA } from '@/data/waha-one';

/**
 * Drag from rough model to finished. The divider is a range input, so it works by touch,
 * mouse and keyboard; it draws itself across once when it first comes into view.
 */
export function Compare() {
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = box.current;
    const range = input.current;
    if (!el || !range) return;
    let raf = 0;
    const set = (v: number) => el.style.setProperty('--cut', `${v}%`);
    const taken = () => {
      cancelAnimationFrame(raf);
      set(Number(range.value));
    };
    range.addEventListener('input', taken);
    // the fine step keeps dragging smooth, but an arrow key should move it enough to see
    const keys = (e: KeyboardEvent) => {
      const way = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
      if (!way) return;
      e.preventDefault();
      range.value = String(Number(range.value) + way * 4);
      taken();
    };
    range.addEventListener('keydown', keys);
    let gone = false;
    const seen = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      await Promise.allSettled([...el.querySelectorAll('img')].map((img) => img.decode()));
      if (gone) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 2200);
        const v = 96 - 46 * (1 - Math.pow(1 - t, 4));
        set(v);
        range.value = String(v);
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.45 });
    seen.observe(el);
    return () => {
      gone = true;
      seen.disconnect();
      cancelAnimationFrame(raf);
      range.removeEventListener('input', taken);
      range.removeEventListener('keydown', keys);
    };
  }, []);

  const img = (name: 'model' | 'built', alt: string) => (
    <img src={`${MEDIA}/f4.${name}.1200.webp`} srcSet={`${MEDIA}/f4.${name}.1200.webp 1200w, ${MEDIA}/f4.${name}.2400.webp 2400w`} sizes="(max-aspect-ratio: 1/1) 160vw, 100vw" alt={alt} loading="lazy" decoding="async" draggable={false} />
  );

  return (
    <div ref={box} className="compare">
      {img('built', 'The fourth floor pulled out of the building, furnished and lit')}
      <div className="compare-top">{img('model', 'The same view as a plain grey 3D model')}</div>
      <div className="compare-line" aria-hidden="true"><span /></div>
      <input ref={input} type="range" min={2} max={98} step={0.1} defaultValue={50} aria-label="Slide from rough model to finished tour" />
    </div>
  );
}
