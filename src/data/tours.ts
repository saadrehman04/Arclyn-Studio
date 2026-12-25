import type { StaticImageData } from 'next/image';
import wahaHero from '@/assets/tours/waha-one/hero.jpg';
import wahaHeroPortrait from '@/assets/tours/waha-one/hero-portrait.jpg';
import wahaExterior from '@/assets/tours/waha-one/exterior.jpg';
import wahaFourthFloor from '@/assets/tours/waha-one/fourth-floor.jpg';
import wahaEntranceHall from '@/assets/tours/waha-one/entrance-hall.jpg';
import wahaLounge from '@/assets/tours/waha-one/lounge.jpg';
import wahaMainBedroom from '@/assets/tours/waha-one/main-bedroom.jpg';
import wahaGardenPool from '@/assets/tours/waha-one/garden-pool.jpg';
import wahaRooftop from '@/assets/tours/waha-one/rooftop.jpg';

export interface TourView {
  id: string;
  /** Lift key: the floor this view is on. Views are listed top floor first. */
  floor: string;
  label: string;
  caption: string;
  alt: string;
  image: StaticImageData;
}

export interface Tour {
  slug: string;
  name: string;
  place: string;
  summary: string;
  /** The live tour, opened in an overlay on the page. */
  url: string;
  hero: StaticImageData;
  /** Upright crop of the hero for phones */
  heroPortrait: StaticImageData;
  heroAlt: string;
  facts: { label: string; value: string }[];
  views: TourView[];
  /** id of the view shown first */
  startView: string;
  disclaimer?: string;
}

/**
 * The portfolio. Add a tour here and the page renders it: the first entry fills
 * the hero, and every entry gets its own lift-panel stage.
 */
export const TOURS: Tour[] = [
  {
    slug: 'waha-one',
    name: 'WAHA ONE',
    place: 'Block B, Faisal Hills, Taxila',
    summary:
      'Shops on the street, apartments above, a garden and pool on the roof. The building is still a proposal. Buyers can already walk it.',
    url: 'https://one.contoursystems.co/',
    hero: wahaHero,
    heroPortrait: wahaHeroPortrait,
    heroAlt: 'WAHA ONE from the air: a white apartment building with copper screens, green hills behind it',
    facts: [
      { label: 'Places to stand', value: '11' },
      { label: 'Voice guide', value: 'English and Urdu' },
      { label: 'Opens in', value: 'Any modern browser' },
    ],
    startView: 'fourth-floor',
    views: [
      {
        id: 'rooftop',
        floor: 'R',
        label: 'Rooftop view',
        caption: 'The whole roof garden, with the hills behind it.',
        alt: 'Roof garden with palms, hedges and lit planters, hills in the background',
        image: wahaRooftop,
      },
      {
        id: 'garden-pool',
        floor: 'R',
        label: 'Garden and pool',
        caption: 'Across the lawn and up the lit steps to the pool.',
        alt: 'Lit stone steps leading up to a rooftop pool with a parasol and lounger',
        image: wahaGardenPool,
      },
      {
        id: 'main-bedroom',
        floor: '4',
        label: 'Main bedroom',
        caption: 'The balcony door frames the cliff face outside.',
        alt: 'Bedroom with a padded headboard wall, fitted wardrobes and a balcony door facing the hills',
        image: wahaMainBedroom,
      },
      {
        id: 'lounge',
        floor: '4',
        label: 'Lounge and dining',
        caption: 'The furnished apartment, seen from the dining table.',
        alt: 'Open lounge and dining room with a marble table, green armchair and orange and green wall relief',
        image: wahaLounge,
      },
      {
        id: 'fourth-floor',
        floor: '4',
        label: 'Fourth floor, pulled out',
        caption: 'The floor slides clear of the facade to show all eight apartments at once.',
        alt: 'The fourth floor of WAHA ONE slid out of the building, its eight apartments visible from above',
        image: wahaFourthFloor,
      },
      {
        id: 'entrance-hall',
        floor: 'G',
        label: 'Entrance hall',
        caption: 'Through the lobby to the lift, then choose a floor.',
        alt: 'Marble entrance hall with timber panelling and bronze lift doors',
        image: wahaEntranceHall,
      },
      {
        id: 'exterior',
        floor: 'G',
        label: 'The street outside',
        caption: 'Where the opening flight comes to rest.',
        alt: 'Front of WAHA ONE between its neighbours, seen from above the street',
        image: wahaExterior,
      },
    ],
    disclaimer:
      'Computer visualisation of a proposed building. The rooftop garden, rear facade, surroundings and furnishing are an artist’s impression.',
  },
];
