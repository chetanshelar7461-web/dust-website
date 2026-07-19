/**
 * Normalizes a product document to the current schema.
 * Backwards-compatible: converts old single-image products to the new multi-image + variants shape.
 */
export function normalizeProduct(p) {
  if (!p) return p;
  const out = { ...p };
  // Images: single string → array of { url, alt }
  if (!Array.isArray(out.images)) {
    if (typeof out.image === 'string' && out.image) {
      out.images = [{ url: out.image, alt: out.name || 'Product image' }];
    } else {
      out.images = [];
    }
  }
  // First image for backwards compatibility
  out.image = out.images[0]?.url || out.image || '';
  // Variants
  if (!Array.isArray(out.variants)) out.variants = [];
  // Details
  out.details = out.details || {};
  out.details.sku          = out.details.sku          || '';
  out.details.barcode      = out.details.barcode      || '';
  out.details.brand        = out.details.brand        || 'DUST™';
  out.details.shelfLife    = out.details.shelfLife    || '';
  out.details.allergens    = out.details.allergens    || '';
  out.details.storage      = out.details.storage      || '';
  out.details.description  = out.details.description  || '';
  return out;
}

export function primaryImage(product) {
  const p = normalizeProduct(product);
  return p.images[0]?.url || 'https://images.pexels.com/photos/12738991/pexels-photo-12738991.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940';
}

export function priceRange(product) {
  const p = normalizeProduct(product);
  if (!p.variants || p.variants.length === 0) {
    return { min: p.price, max: p.price, hasVariants: false };
  }
  const prices = p.variants.map(v => Number(v.price) || 0).filter(Boolean);
  if (prices.length === 0) return { min: p.price, max: p.price, hasVariants: false };
  return { min: Math.min(...prices), max: Math.max(...prices), hasVariants: true };
}

export const CATEGORY_LABELS = {
  'fruit-drinks': 'Fruit Drinks',
  'digestive-shots': 'Digestive Shots',
  'herbal-wellness': 'Herbal Wellness',
  'tea-premixes': 'Tea Premixes',
  'protein-mixes': 'Protein Mixes',
  'functional-nutrition': 'Functional Nutrition',
};
