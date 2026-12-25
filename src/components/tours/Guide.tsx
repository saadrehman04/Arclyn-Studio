'use client';

import { useEffect, useRef, useState } from 'react';
import { LINES, MEDIA } from '@/data/waha-one';

const BARS = 64;

/** Three of the guide's real recordings, drawn from their own loudness. */
export function Guide() {
  const [line, setLine] = useState(0);
  const [lang, setLang] = useState<'en' | 'ur'>('en');
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const wave = useRef<SVGSVGElement>(null);
  const current = LINES[line];
  const peaks = current.peaks[lang];

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const step = () => {
      const a = audio.current;
      const at = a?.duration ? (a.currentTime / a.duration) * BARS : 0;
      wave.current?.querySelectorAll<SVGLineElement>('line').forEach((bar, i) => {
        bar.toggleAttribute('data-said', i < at);
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const quiet = () => {
    setPlaying(false);
    wave.current?.querySelectorAll('line').forEach((bar) => bar.removeAttribute('data-said'));
  };

  const play = (nextLine: number, nextLang: 'en' | 'ur') => {
    const a = audio.current;
    if (!a) return;
    const same = nextLine === line && nextLang === lang;
    if (same && playing) {
      a.pause();
      return;
    }
    if (!same) quiet();
    setLine(nextLine);
    setLang(nextLang);
    if (!same || !a.src || a.ended) a.src = `${MEDIA}/voice/${nextLang}-${LINES[nextLine].id}.m4a`;
    a.play().then(() => setPlaying(true), quiet);
  };

  return (
    <div className="guide">
      {/* The source is set on play only: a second write from React would restart the clip and stop it. */}
      <audio ref={audio} preload="none" onEnded={quiet} onPause={() => setPlaying(false)} />
      <button type="button" className="guide-wave" onClick={() => play(line, lang)} aria-label={`${playing ? 'Pause' : 'Play'} the guide in the ${current.place.toLowerCase()}, in ${lang === 'en' ? 'English' : 'Urdu'}`}>
        <svg ref={wave} viewBox="0 0 640 160" preserveAspectRatio="none" aria-hidden="true">
          {peaks.map((p, i) => {
            const h = 3 + p * 0.74;
            return <line key={i} x1={i * 10 + 5} x2={i * 10 + 5} y1={80 - h} y2={80 + h} vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        <span className="guide-play" data-on={playing || undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" /> : <path d="M8 4.8v14.4L19.5 12z" />}</svg>
        </span>
      </button>

      <div className="guide-foot">
        <div className="guide-places" role="group" aria-label="Where in the tour">
          {LINES.map((l, i) => (
            <button key={l.id} type="button" aria-pressed={i === line} onClick={() => play(i, lang)}>
              {l.place}
            </button>
          ))}
        </div>
        <div className="guide-lang" role="group" aria-label="Language">
          <button type="button" aria-pressed={lang === 'en'} onClick={() => play(line, 'en')}>
            English
          </button>
          <button type="button" aria-pressed={lang === 'ur'} aria-label="Urdu" onClick={() => play(line, 'ur')}>
            <svg viewBox="20 -869 1341 937" aria-hidden="true">
              <path d="M24 68 20 46Q95 1 157 -48Q219 -96 256 -137Q292 -178 292 -201Q292 -208 290 -209Q257 -186 223 -186Q188 -186 162 -208Q136 -231 136 -262Q136 -294 156 -336L189 -402Q213 -449 257 -449Q345 -449 345 -282Q345 -245 336 -200Q328 -154 308 -108Q287 -61 252 -20Q237 -10 200 6Q163 22 116 39Q69 56 24 68ZM379 67 377 45Q402 32 434 13Q467 -6 501 -29Q535 -52 564 -75Q592 -98 610 -119Q628 -140 628 -156Q628 -179 597 -216Q566 -254 490 -289Q494 -302 504 -325Q515 -348 528 -374Q541 -401 554 -424Q566 -447 575 -459H586Q614 -442 640 -415Q665 -388 682 -351Q698 -314 698 -266Q698 -229 688 -187Q678 -145 660 -106Q641 -66 618 -36Q594 -6 567 8Q515 34 379 67ZM679 37 675 14Q707 -3 746 -32Q786 -62 826 -96Q865 -129 897 -160Q929 -190 945 -209Q961 -228 978 -262Q995 -295 1012 -336Q1030 -378 1045 -421L1075 -416Q1037 -259 990 -161Q944 -63 900 -28Q873 -14 818 2Q762 18 679 37ZM1251 -101 1229 -106Q1234 -129 1239 -179Q1244 -229 1247 -301L1256 -540Q1258 -585 1260 -619Q1263 -653 1271 -686Q1279 -720 1296 -763Q1312 -806 1340 -869L1361 -861Q1353 -841 1348 -790Q1342 -740 1337 -659L1320 -377Q1316 -313 1300 -244Q1283 -175 1251 -101Z" />
            </svg>
          </button>
        </div>
        <p className="guide-words">
          {lang === 'ur' && <span>In English: </span>}“{current.words}”
        </p>
      </div>
    </div>
  );
}
