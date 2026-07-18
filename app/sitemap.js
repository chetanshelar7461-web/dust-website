const SITE_URL = 'https://www.dustofficial.com';

const PRODUCT_IDS = [
  'mango-magic',
  'lemon-zing',
  'jamun-shot',
  'tulsi-tea',
  'ashwa-wellness',
  'plant-protein',
  'coconut-electro',
  'guava-chilli',
];

const CATEGORIES = [
  'fruit-drinks',
  'digestive-shots',
  'herbal-wellness',
  'tea-premixes',
  'protein-mixes',
  'functional-nutrition',
];

export default function sitemap() {
  const now = new Date();
  const staticRoutes = [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${SITE_URL}/products`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/#products`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/#story`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/#distributor`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/#investor`, changeFrequency: 'monthly', priority: 0.6 },
  ].map((r) => ({ ...r, lastModified: now }));

  const productRoutes = PRODUCT_IDS.map((id) => ({
    url: `${SITE_URL}/products/${id}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const categoryRoutes = CATEGORIES.map((slug) => ({
    url: `${SITE_URL}/products?category=${slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes, ...categoryRoutes];
}
