import { MetadataRoute } from 'next';
import { ALL_BUILDS, BUILD_DATA_META } from '@/lib/data/builds-db';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(BUILD_DATA_META.generatedAt);
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/calculator`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/builds`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/copilot`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/journey`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/migrate`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/guides`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  const buildRoutes: MetadataRoute.Sitemap = ALL_BUILDS.map((build) => ({
    url: `${SITE_URL}/builds/${build.id}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  return [...staticRoutes, ...buildRoutes];
}
