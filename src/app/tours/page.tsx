import type { Metadata } from 'next';
import Image, { getImageProps } from 'next/image';
import { LaunchTour } from '@/components/tours/LaunchTour';
import { TourStage } from '@/components/tours/TourStage';
import { TOURS } from '@/data/tours';
import loungeImage from '@/assets/tours/waha-one/lounge.jpg';
import rooftopImage from '@/assets/tours/waha-one/rooftop.jpg';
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

const ABILITIES = [
  {
    title: 'Fly in',
    text: 'The tour opens in the hills, crosses the neighbourhood and stops at the front of the building.',
  },
  {
    title: 'Pull a floor out',
    text: 'Choose a floor and it slides clear of the facade, with each apartment marked by size and outlook.',
  },
  {
    title: 'Ask the guide',
    text: 'Zain is an AI voice guide. He introduces each room and answers questions, in English or Urdu.',
  },
  {
    title: 'Walk in from a link',
    text: 'It runs in the browser on a phone or a laptop. There is no app to install and no headset to find.',
  },
];

const STEPS = [
  { title: 'Send us the drawings', text: 'Plans, elevations and a list of finishes. A 3D model helps if you have one.' },
  { title: 'We build the place', text: 'The building, the rooms and the streets around them, furnished and lit.' },
  { title: 'You share one link', text: 'On your site, in an ad, in a WhatsApp message, or on the screen in your sales office.' },
];

export default function ToursPage() {
  const lead = TOURS[0];

  // The hero fills the screen height, so the file is chosen by height as well as width.
  const wide = getImageProps({ src: lead.hero, alt: lead.heroAlt, sizes: 'max(100vw, 215vh)', loading: 'eager', fetchPriority: 'high' }).props;
  const upright = getImageProps({ src: lead.heroPortrait, alt: lead.heroAlt, sizes: 'max(100vw, 81vh)' }).props;

  return (
    <>
      {/* Hero */}
      <section className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden">
        {/* Stops 2px short of the section, so no sliver of photo shows where the edge falls mid-pixel. */}
        <div className="absolute inset-x-0 top-0 bottom-0.5 -z-10 bg-cover bg-center" style={{ backgroundImage: `url("${lead.hero.blurDataURL}")` }}>
          <picture>
            <source media="(max-aspect-ratio: 4/5)" srcSet={upright.srcSet} sizes={upright.sizes} />
            <img {...wide} alt={lead.heroAlt} className="t-settle absolute inset-0 h-full w-full object-cover object-[52%_50%]" />
          </picture>
          <div className="absolute -inset-1 bg-[radial-gradient(90%_75%_at_0%_100%,rgba(11,14,12,0.72),transparent_70%),linear-gradient(to_top,#0b0e0c_2%,rgba(11,14,12,0.86)_24%,rgba(11,14,12,0.35)_52%,transparent_72%),linear-gradient(to_bottom,rgba(11,14,12,0.72),transparent_24%)]" />
          {/* On short screens the headline climbs onto the pale facade; shade the side it sits on. */}
          <div className="absolute -inset-1 hidden bg-[linear-gradient(to_right,rgba(11,14,12,0.66)_30%,transparent_80%)] [@media(max-height:760px)]:block" />
        </div>
        <div className="mx-auto w-full max-w-[90rem] px-5 pb-10 pt-32 sm:px-8 sm:pb-14">
          <h1 className="t-display max-w-[11ch] text-[clamp(3rem,8.4vw,7.5rem)]">Walk through it before it’s built.</h1>
          <div className="mt-7 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-[34rem] text-lg leading-relaxed text-[#dcd9cd]">
              We build virtual tours for property developers and agencies. Your buyer opens a link and goes from the street to
              the lounge to the roof.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <LaunchTour name={lead.name} url={lead.url} className="t-btn t-btn-solid">
                Walk {lead.name}
              </LaunchTour>
              <a href={contactHref} className="t-btn t-btn-line">
                Commission a tour
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio: one stage per tour */}
      {TOURS.map((tour) => (
        <section key={tour.slug} id={tour.slug} aria-labelledby={`${tour.slug}-title`} className="mx-auto max-w-[90rem] px-5 pt-20 sm:px-8 sm:pt-28">
          <div className="mb-10 grid gap-x-10 gap-y-5 lg:mb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-end">
            <div>
              <h2 id={`${tour.slug}-title`} className="t-title">
                {tour.name}
              </h2>
              <p className="mt-3 text-lg text-[var(--t-dim)]">{tour.place}</p>
            </div>
            <p className="text-lg leading-relaxed text-[var(--t-dim)]">{tour.summary}</p>
          </div>

          <TourStage name={tour.name} views={tour.views} startView={tour.startView}>
            <div>
              <dl className="mb-6 border-t border-[var(--t-line)]">
                {tour.facts.map((fact) => (
                  <div key={fact.label} className="flex items-baseline justify-between gap-4 border-b border-[var(--t-line)] py-3 text-[15px]">
                    <dt className="text-[var(--t-dim)]">{fact.label}</dt>
                    <dd className="text-right">{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <LaunchTour name={tour.name} url={tour.url} className="t-btn t-btn-solid w-full">
                Walk {tour.name}
              </LaunchTour>
            </div>
          </TourStage>

          {tour.disclaimer && <p className="mt-6 max-w-3xl text-sm leading-relaxed text-[#8f958a]">{tour.disclaimer}</p>}
        </section>
      ))}

      {/* What a buyer can do */}
      <section className="mx-auto grid max-w-[90rem] gap-x-16 gap-y-12 px-5 pt-24 sm:px-8 sm:pt-36 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-stretch">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[var(--t-panel)] lg:aspect-auto lg:min-h-[44rem]">
          <Image
            src={loungeImage}
            alt="Dining table and lounge inside the furnished apartment"
            fill
            placeholder="blur"
            sizes="(max-width: 1024px) 134vw, 1250px"
            className="object-cover object-[72%_50%]"
          />
        </div>
        <div className="flex flex-col justify-between gap-12">
          <h2 className="t-title max-w-[14ch]">What your buyer can do in there</h2>
          <dl className="border-t border-[var(--t-line)]">
            {ABILITIES.map((item) => (
              <div key={item.title} className="grid gap-x-8 gap-y-2 border-b border-[var(--t-line)] py-6 sm:grid-cols-[12rem_minmax(0,1fr)]">
                <dt className="text-xl font-medium tracking-[-0.02em]">{item.title}</dt>
                <dd className="text-[17px] leading-relaxed text-[var(--t-dim)]">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* How a tour gets made */}
      <section className="mx-auto max-w-[90rem] px-5 pt-24 sm:px-8 sm:pt-36">
        <h2 className="t-title max-w-[16ch]">From drawings to a link</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <span className="text-lg font-medium text-[var(--t-copper)]">{i + 1}</span>
              <h3 className="mt-3 text-2xl font-medium tracking-[-0.03em]">{step.title}</h3>
              <p className="mt-3 max-w-[26rem] text-lg leading-relaxed text-[var(--t-dim)]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Close */}
      <section className="relative isolate mt-24 overflow-hidden sm:mt-36">
        <Image src={rooftopImage} alt="" fill placeholder="blur" sizes="max(100vw, 152vh)" className="-z-20 object-cover" />
        <div className="absolute -inset-1 -z-10 bg-[linear-gradient(to_bottom,#0b0e0c_1%,rgba(11,14,12,0.2)_38%,rgba(11,14,12,0.9)_88%,#0b0e0c)]" />
        <div className="mx-auto flex min-h-[85svh] max-w-[90rem] flex-col justify-end gap-10 px-5 pb-14 pt-64 sm:px-8 sm:pb-20 lg:flex-row lg:items-end lg:justify-between">
          <div className="mt-auto">
            <h2 className="t-display max-w-[14ch] text-[clamp(2.5rem,6vw,5.25rem)]">Selling something that isn’t there yet?</h2>
            <p className="mt-6 max-w-[32rem] text-lg leading-relaxed text-[#dcd9cd]">
              Tell us what you are building and when it goes on sale. We reply within 12 hours.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={contactHref} className="t-btn t-btn-solid">
              Commission a tour
            </a>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="t-btn t-btn-line">
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
