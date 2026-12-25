import type { Metadata } from 'next';
import { Compare } from '@/components/tours/Compare';
import { Guide } from '@/components/tours/Guide';
import { Loop } from '@/components/tours/Loop';
import { Tone } from '@/components/tours/Tone';
import { Shot } from '@/components/tours/shot/Shot';
import { TOURS } from '@/data/tours';
import { MEDIA } from '@/data/waha-one';
import { mainSite, TOURS_CANONICAL, TOUR_SERVICE } from '@/lib/site';

const title = 'Virtual Tours for Real Estate | Arclyn Studio';
const description =
  'Arclyn Studio builds virtual tours for property developers and agencies. Buyers walk the building in a browser, from the street to the roof, before it is built.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['virtual tours', 'real estate virtual tour', 'property walkthrough', 'off-plan property', '3D property tour', 'WAHA ONE'],
  alternates: { canonical: TOURS_CANONICAL },
  openGraph: { type: 'website', url: TOURS_CANONICAL, siteName: 'Arclyn Studio', title, description },
  twitter: { card: 'summary_large_image', title, description },
};

const contactHref = mainSite(`/contact?service=${encodeURIComponent(TOUR_SERVICE)}`);
const whatsappHref = `https://wa.me/923196762317?text=${encodeURIComponent('Hi, I saw your virtual tours and want to discuss one for a property.')}`;

const STEPS = [
  { title: 'Send the drawings', text: 'Plans, elevations and a list of finishes. A 3D model helps if you have one.' },
  { title: 'We build the place', text: 'The building, its rooms and the streets around it, furnished and lit.' },
  { title: 'You share a link', text: 'Your buyers walk it on their own, or your sales team walks them round.' },
];

const HERO = [
  ['w', '(min-aspect-ratio: 82/100)'],
  ['t', '(max-aspect-ratio: 82/100)'],
] as const;

export default function ToursPage() {
  const tour = TOURS[0];

  return (
    <>
      {/* The opening drawing starts downloading with the page, not after the script has run. */}
      {HERO.flatMap(([size, media]) =>
        ['ink.webp', 'mask.webp', 'depth.png', 'color.webp'].map((name) => (
          <link key={size + name} rel="preload" as="fetch" crossOrigin="anonymous" media={media} href={`${MEDIA}/hero.${size}.${name}`} />
        )),
      )}

      <Shot tourName={tour.name} tourUrl={tour.url} contactHref={contactHref} />

      <section className="t-say">
        <h2>
          {tour.name} doesn’t exist yet. Buyers have a link, eleven places to stand and someone to show them round.
        </h2>
      </section>

      <section className="t-voice" aria-labelledby="voice">
        <div className="t-lead">
          <h2 id="voice" className="t-title">Zain shows them round</h2>
          <p>Zain is an AI voice guide. He introduces each room and answers questions, in English or Urdu. These are his own lines from {tour.name}.</p>
        </div>
        <Guide />
      </section>

      <section className="t-make" aria-labelledby="make">
        <div className="t-lead">
          <h2 id="make" className="t-title">From line to living room</h2>
          <p>Drag across the fourth floor.</p>
        </div>
        <Compare />
        <ol>
          {STEPS.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="t-screens" aria-labelledby="screens">
        <div className="t-screens-set" aria-hidden="true">
          <div className="t-screen"><Loop src={`${MEDIA}/film/f4-a2.w.mp4`} /></div>
          <div className="t-phone"><Loop src={`${MEDIA}/film/a5-r1.t.mp4`} start={3.5} /></div>
        </div>
        <div className="t-lead">
          <h2 id="screens" className="t-title">One link, on whatever screen they have</h2>
          <p>Put it on your site, in an ad, in a WhatsApp message, or on the big screen in your sales office. There is no app to install and no headset to find.</p>
        </div>
      </section>

      <section className="t-next" aria-labelledby="next">
        <div className="t-next-view">
          <Tone />
          <picture>
            <source media="(max-aspect-ratio: 82/100)" srcSet={`${MEDIA}/next.t.1080.webp`} />
            <img src={`${MEDIA}/next.w.1400.webp`} srcSet={`${MEDIA}/next.w.1400.webp 1400w, ${MEDIA}/next.w.2400.webp 2400w`} sizes="max(100vw, 160vh)" alt="The same street in full colour, with the building in the middle left as a line drawing" loading="lazy" decoding="async" />
          </picture>
          <h2 id="next" className="t-display">
            <span>Your building</span> <span>goes here.</span>
          </h2>
        </div>
        <div className="t-next-ask">
          <p>Tell us what you are building and when it goes on sale. We reply within 12 hours.</p>
          <div>
            <a href={contactHref} className="t-btn t-btn-solid">Commission a tour</a>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="t-btn t-btn-line">Ask on WhatsApp</a>
          </div>
        </div>
        {tour.disclaimer && <p className="t-small">{tour.name}, {tour.place}. {tour.disclaimer}</p>}
      </section>
    </>
  );
}
