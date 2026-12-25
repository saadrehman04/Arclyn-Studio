export const SITE_URL = 'https://arclynstudio.com';

/**
 * Where links to the tours section point. The section is always served at /tours.
 * Once tours.arclynstudio.com resolves, set NEXT_PUBLIC_TOURS_URL to
 * https://tours.arclynstudio.com and every link, canonical and sitemap entry follows.
 */
export const TOURS_URL = process.env.NEXT_PUBLIC_TOURS_URL || '/tours';

/** Same as TOURS_URL, but always absolute (canonical tags, sitemap). */
export const TOURS_CANONICAL = new URL(TOURS_URL, SITE_URL).toString().replace(/\/$/, '');

/**
 * Link from the tours section back to a main-site page. Absolute, because the section also runs on its own subdomain,
 * and on www, because the bare domain redirects there and would cost the visitor a round trip.
 */
export const mainSite = (path: string) =>
  process.env.NODE_ENV === 'development' ? path : `https://www.arclynstudio.com${path}`;

export const TOUR_SERVICE = 'Real Estate Virtual Tours';
