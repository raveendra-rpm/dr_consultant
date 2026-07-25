import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://drdivyasingh.com'; // Replace with actual domain
  
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/login/forgot-password'], // Example disallow
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
