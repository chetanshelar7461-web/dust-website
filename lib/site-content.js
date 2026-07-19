/**
 * Site content stored in MongoDB collection `site_content`, doc key = 'homepage'.
 * These defaults match the current hardcoded homepage exactly, so upgrade is seamless.
 */
export const DEFAULT_HOMEPAGE = {
  hero: {
    badge: 'Powder becomes real fruit drink in seconds',
    titleLine1: 'Choice of',
    titleLine2: 'Motherland',
    tagline: 'Real Fruit. Real Nutrition. No Preservatives.',
    description: 'DUST™ is a new Indian ritual — cold-processed fruit powder that turns into a full-flavour fruit drink the moment it meets water.',
    ctaShop: 'Shop Now',
    ctaDist: 'Become Distributor',
    ctaExplore: 'Explore Products',
    statCount: '12,000+',
    statLabel: 'happy sippers across India',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-strawberry-falling-into-water-1119-large.mp4',
    imageUrl: 'https://images.pexels.com/photos/12738991/pexels-photo-12738991.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1200&w=1920',
    cardTitle: '10g powder = 250ml drink',
    cardLabel: 'Just add water',
  },
  marquee: ['Real Fruit', 'No Preservatives', 'Made in India', 'Clean Label', 'Instant', 'Travel Friendly', 'Farmer First', 'Cold Processed'],
  story: {
    badge: 'Why Motherland',
    titleLine1: 'A brand born in',
    titleLine2: 'Indian soil',
    description: 'DUST™ exists because we believe India’s farmers deserve better markets, and Indian bodies deserve better beverages. We partner directly with small farms across Maharashtra, Andhra, and Himachal to source ripe, whole fruit — then cold-process it into powder that keeps its soul intact.',
    stats: [
      { k: '120+', v: 'Partner Farmers' },
      { k: '14', v: 'States Sourced' },
      { k: '0', v: 'Preservatives' },
    ],
    imageUrl: 'https://images.pexels.com/photos/29039800/pexels-photo-29039800.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1200&w=1920',
  },
  testimonials: [
    { name: 'Aarav Mehta',      role: 'Retailer, Mumbai',       quote: 'Sold out in a week. My customers keep coming back for the mango.', rating: 5 },
    { name: 'Dr. Nidhi Sharma', role: 'Nutritionist, Bengaluru', quote: 'Finally a clean-label Indian brand I can recommend without hesitation.', rating: 5 },
    { name: 'Karan Patel',      role: 'Customer, Ahmedabad',    quote: 'Tastes like a proper fruit stall drink. My kids beg for it every morning.', rating: 5 },
  ],
  instagram: [
    { img: 'https://images.pexels.com/photos/37816783/pexels-photo-37816783.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', caption: 'Alphonso season is here', likes: '4.2k' },
    { img: 'https://images.pexels.com/photos/31428126/pexels-photo-31428126.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', caption: 'Nagpur lemons at sunrise', likes: '3.1k' },
    { img: 'https://images.pexels.com/photos/2622185/pexels-photo-2622185.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', caption: 'Farm to sachet in 48hrs', likes: '2.9k' },
    { img: 'https://images.pexels.com/photos/12303101/pexels-photo-12303101.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', caption: 'Tropical drop coming soon', likes: '5.8k' },
    { img: 'https://images.pexels.com/photos/12738991/pexels-photo-12738991.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', caption: 'Add water. Sip magic.', likes: '6.4k' },
    { img: 'https://images.pexels.com/photos/34239783/pexels-photo-34239783.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940', caption: 'Ritual mornings', likes: '3.7k' },
  ],
  instagramHandle: '@dust.motherland',
  newsletter: {
    title: 'Sip the news first.',
    description: 'Early launches, farmer stories, recipe drops. Zero spam.',
  },
  footer: {
    tagline: 'Real Fruit. Real Nutrition. No Preservatives. A ritual crafted from Indian soil for the world to sip.',
    domain: 'www.dustofficial.com',
    instagram: 'https://www.instagram.com/dustofficial',
    twitter: 'https://twitter.com/dustofficial',
    facebook: 'https://www.facebook.com/dustofficial',
    youtube: 'https://www.youtube.com/@dustofficial',
  },
  whatsapp: {
    number: '919999999999',
    message: 'Hi DUST™ team! I’d like to learn more.',
  },
};

function deepMerge(base, patch) {
  if (!patch || typeof patch !== 'object') return base;
  if (Array.isArray(patch)) return patch;
  const out = { ...base };
  for (const k of Object.keys(patch)) {
    if (patch[k] && typeof patch[k] === 'object' && !Array.isArray(patch[k]) && base[k] && typeof base[k] === 'object') {
      out[k] = deepMerge(base[k], patch[k]);
    } else {
      out[k] = patch[k];
    }
  }
  return out;
}

export async function getHomepageContent(db) {
  try {
    const doc = await db.collection('site_content').findOne({ key: 'homepage' }, { projection: { _id: 0, key: 0 } });
    if (!doc) return DEFAULT_HOMEPAGE;
    return deepMerge(DEFAULT_HOMEPAGE, doc);
  } catch {
    return DEFAULT_HOMEPAGE;
  }
}

export async function saveHomepageContent(db, patch) {
  await db.collection('site_content').updateOne(
    { key: 'homepage' },
    { $set: { ...patch, updatedAt: new Date().toISOString() } },
    { upsert: true }
  );
}
