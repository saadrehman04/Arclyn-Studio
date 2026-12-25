import { MetadataRoute } from 'next';
import { SERVICES } from '@/data/services';
import { SITE_URL, TOURS_CANONICAL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;

  const staticRoutes = [
    '',
    '/services',
    '/work',
    '/industries',
    '/pricing',
    '/partner-program',
    '/about',
    '/contact',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  const serviceRoutes = SERVICES.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  const toursRoute = {
    url: TOURS_CANONICAL,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  };

  return [...staticRoutes, toursRoute, ...serviceRoutes];
}
