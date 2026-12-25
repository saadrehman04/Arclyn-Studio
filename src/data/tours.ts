export interface Tour {
  slug: string;
  name: string;
  place: string;
  /** The live tour, opened in an overlay on the page. */
  url: string;
  disclaimer?: string;
}

/** The portfolio. The first tour is the one the page films. */
export const TOURS: Tour[] = [
  {
    slug: 'waha-one',
    name: 'WAHA ONE',
    place: 'Block B, Faisal Hills, Taxila',
    url: 'https://one.contoursystems.co/',
    disclaimer:
      'Computer visualisation of a proposed building. The rooftop garden, rear facade, surroundings and furnishing are an artist’s impression. 3D model and sound credits are listed inside the tour.',
  },
];
