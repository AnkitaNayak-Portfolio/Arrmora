// SAMPLE catalogue: invented names and prices for layout only. Never publish these as real offers.
// [name, category, subcategory, art, hue, price, regular price, sections]  t=trending b=best n=new
const ROWS = [
  ['Neem face serum', 'Skin care', 'Serums', 'dropper', 0, 649, 899, 'tbn'],
  ['Saffron glow serum', 'Skin care', 'Serums', 'dropper', -55, 899, 0, 'tb'],
  ['Aloe day cream', 'Skin care', 'Creams', 'jar', 55, 549, 699, 'tn'],
  ['Turmeric night cream', 'Skin care', 'Creams', 'jar', 0, 599, 0, 'b'],
  ['Cucumber face wash', 'Skin care', 'Cleansers', 'tube', 0, 299, 399, 'tn'],
  ['Rose clay cleanser', 'Skin care', 'Cleansers', 'tube', 240, 349, 499, 'n'],
  ['Bhringraj hair oil', 'Hair care', 'Hair oils', 'dropper', -35, 449, 599, 'tb'],
  ['Cold-pressed coconut oil', 'Hair care', 'Hair oils', 'jar', 30, 399, 0, 'b'],
  ['Amla shampoo', 'Hair care', 'Shampoos', 'pump', 100, 379, 540, 'tn'],
  ['Hibiscus shampoo', 'Hair care', 'Shampoos', 'pump', 0, 399, 499, 'b'],
  ['Shikakai conditioner', 'Hair care', 'Conditioners', 'tube', -60, 349, 0, 'n'],
  ['Onion seed hair mask', 'Hair care', 'Conditioners', 'jar', -30, 499, 799, 't'],
  ['Damask rose perfume', 'Fragrance', 'Perfumes', 'perfume', 0, 1299, 1799, 'tbn'],
  ['Sandalwood perfume', 'Fragrance', 'Perfumes', 'perfume', 55, 1499, 0, 'b'],
  ['Vetiver body mist', 'Fragrance', 'Body mists', 'pump', 140, 449, 649, 'tn'],
  ['Jasmine body mist', 'Fragrance', 'Body mists', 'pump', -30, 449, 599, 'n'],
  ['Tulsi green tea', 'Tea and wellness', 'Herbal teas', 'box', 0, 249, 349, 'tbn'],
  ['Chamomile tea', 'Tea and wellness', 'Herbal teas', 'box', -45, 299, 0, 'n'],
  ['Moringa leaf powder', 'Tea and wellness', 'Powders', 'tin', 75, 329, 449, 'tb'],
  ['Ashwagandha powder', 'Tea and wellness', 'Powders', 'tin', 0, 359, 0, 'bn'],
  ['Wild forest honey', 'Tea and wellness', 'Honey', 'jar', 0, 475, 650, 'tb'],
  ['Lemongrass body wash', 'Bath and body', 'Body wash', 'pump', 90, 329, 449, 'bn'],
  ['Shea body butter', 'Bath and body', 'Body butters', 'jar', -12, 525, 750, 'tn'],
  ['Coffee body scrub', 'Bath and body', 'Scrubs', 'tin', -10, 399, 570, 'n'],
];

export const SAMPLES = ROWS.map(([name, category, subcategory, art, hue, price, regular, tags]) => ({
  id: name, name, category, subcategory, art, hue, price, regular: regular || null, tags, sample: true,
}));
