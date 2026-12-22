import dotenv from 'dotenv';
dotenv.config();

import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Banner from '../models/Banner.js';
import Coupon from '../models/Coupon.js';
import Setting from '../models/Setting.js';

const seedDatabase = async () => {
  await connectDB();
  console.log('Seeding ARRMORA development data...');

  const adminExists = await Admin.findOne({ email: 'admin@arrmora.com' });
  if (!adminExists) {
    await Admin.create({
      name: 'ARRMORA Super Admin',
      email: 'admin@arrmora.com',
      password: process.env.SEED_ADMIN_PASSWORD || 'Admin@1234',
      role: 'super_admin',
    });
    console.log('Created dev admin: admin@arrmora.com');
  }

  await Setting.findOneAndUpdate(
    { key: 'site_config' },
    {
      businessName: 'ARRMORA',
      tagline: 'Pure Organic Luxury',
      announcementText:
        'Complimentary Express Shipping Above ₹1,499 · 10% Off First Order: ARRMORA10 · 100% Certified Organic',
    },
    { upsert: true }
  );

  const catData = [
    {
      name: 'Botanical Skincare',
      slug: 'botanical-skincare',
      description: 'Cold-pressed serums, elixirs, and restorative creams.',
      image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=800&q=80',
      isFeatured: true,
      displayOrder: 1,
    },
    {
      name: 'Organic Hair Rituals',
      slug: 'organic-hair-rituals',
      description: 'Nourishing oils and botanical cleansers for luminous hair.',
      image: 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=800&q=80',
      isFeatured: true,
      displayOrder: 2,
    },
    {
      name: 'Artisanal Fragrances',
      slug: 'artisanal-fragrances',
      description: 'Small-batch botanical parfums crafted with rare extracts.',
      image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=800&q=80',
      isFeatured: true,
      displayOrder: 3,
    },
    {
      name: 'Wellness & Tea',
      slug: 'wellness-tea',
      description: 'Single-origin herbal infusions and adaptogenic blends.',
      image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&q=80',
      isFeatured: true,
      displayOrder: 4,
    },
  ];

  const categories = {};
  for (const c of catData) {
    const doc = await Category.findOneAndUpdate({ slug: c.slug }, c, { upsert: true, new: true });
    categories[c.slug] = doc._id;
  }

  const subData = [
    { name: 'Face Elixirs & Serums', slug: 'face-elixirs-serums', parent: categories['botanical-skincare'], displayOrder: 1 },
    { name: 'Creams, Mists & Masks', slug: 'creams-mists-masks', parent: categories['botanical-skincare'], displayOrder: 2 },
    { name: 'Hair Oils & Scalp Tonics', slug: 'hair-oils-scalp-tonics', parent: categories['organic-hair-rituals'], displayOrder: 3 },
    { name: 'Cleansers, Masks & Mists', slug: 'cleansers-masks-mist', parent: categories['organic-hair-rituals'], displayOrder: 4 },
    { name: 'Extraits & Parfums', slug: 'extraits-parfums', parent: categories['artisanal-fragrances'], displayOrder: 5 },
    { name: 'Attars & Linen Mists', slug: 'attars-linen-mists', parent: categories['artisanal-fragrances'], displayOrder: 6 },
    { name: 'Matcha & Green Teas', slug: 'ceremonial-matcha-green', parent: categories['wellness-tea'], displayOrder: 7 },
    { name: 'Herbal Tisanes & Adaptogens', slug: 'herbal-tisanes-adaptogens', parent: categories['wellness-tea'], displayOrder: 8 },
  ];

  const subcategories = {};
  for (const s of subData) {
    const doc = await Category.findOneAndUpdate({ slug: s.slug }, { ...s, isVisible: true }, { upsert: true, new: true });
    subcategories[s.slug] = doc._id;
  }

  const productsData = [
    // --- 1. BOTANICAL SKINCARE (4 unique products) ---
    {
      name: 'Saffron & Rosehip Radiance Elixir',
      slug: 'saffron-rosehip-radiance-elixir',
      sku: 'ARM-SKN-001',
      category: categories['botanical-skincare'],
      shortDescription: 'Cold-pressed Kashmiri saffron & wild rosehip facial oil.',
      description:
        'Crafted in small batches using wild-harvested Himalayan rosehip and pure Kashmiri saffron threads. Restores luminosity and refines skin texture.',
      regularPrice: 3200,
      sellingPrice: 2499,
      stock: 42,
      images: [{ url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=900&q=80', isPrimary: true }],
      variants: [
        { sku: 'ARM-SKN-001-30', size: '30 ml', color: 'Amber Glass', regularPrice: 3200, sellingPrice: 2499, stock: 25 },
        { sku: 'ARM-SKN-001-50', size: '50 ml', color: 'Amber Glass', regularPrice: 4600, sellingPrice: 3699, stock: 17 },
      ],
      isFeatured: true,
      isTrending: true,
      isNewArrival: true,
      isBestSeller: true,
      ratingAverage: 4.9,
      ratingCount: 38,
      soldCount: 120,
    },
    {
      name: 'Bakuchiol & Neroli Night Cream',
      slug: 'bakuchiol-neroli-night-cream',
      sku: 'ARM-SKN-002',
      category: categories['botanical-skincare'],
      shortDescription: 'Plant-based retinol alternative with Moroccan neroli.',
      description:
        'A velvety overnight barrier cream infused with 2% cold-extracted bakuchiol, shea butter, and steam-distilled neroli blossom.',
      regularPrice: 2800,
      sellingPrice: 2299,
      stock: 30,
      images: [{ url: 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=900&q=80', isPrimary: true }],
      isTrending: true,
      isBestSeller: true,
      ratingAverage: 4.8,
      ratingCount: 21,
      soldCount: 75,
    },
    {
      name: 'Damask Rose Hydrosol Mist',
      slug: 'damask-rose-hydrosol-mist',
      sku: 'ARM-SKN-003',
      category: categories['botanical-skincare'],
      shortDescription: 'Pure copper-alembic distilled Kannauj rose water.',
      description:
        'Single-harvest morning Damask roses distilled in traditional copper vessels to calm, tone, and hydrate sensitive skin.',
      regularPrice: 1450,
      sellingPrice: 1199,
      stock: 55,
      images: [{ url: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=900&q=80', isPrimary: true }],
      isNewArrival: true,
      ratingAverage: 4.7,
      ratingCount: 16,
      soldCount: 52,
    },
    {
      name: 'Matcha & Kaolin Detox Clay Mask',
      slug: 'matcha-kaolin-detox-clay-mask',
      sku: 'ARM-SKN-004',
      category: categories['botanical-skincare'],
      shortDescription: 'Ceremonial Uji matcha with French white kaolin clay.',
      description:
        'Gently draws out impurities while replenishing antioxidants with organic green tea, spirulina, and aloe.',
      regularPrice: 1950,
      sellingPrice: 1649,
      stock: 34,
      images: [{ url: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=900&q=80', isPrimary: true }],
      isFeatured: true,
      ratingAverage: 4.8,
      ratingCount: 14,
      soldCount: 40,
    },

    // --- 2. ORGANIC HAIR RITUALS (4 unique products) ---
    {
      name: 'Bhringraj & Argan Hair Nectar',
      slug: 'bhringraj-argan-hair-nectar',
      sku: 'ARM-HAR-001',
      category: categories['organic-hair-rituals'],
      shortDescription: 'Intensive root-to-tip botanical hair oil.',
      description:
        'Infused over slow wood fire with organic Bhringraj, Moroccan Argan, and Rosemary leaf for dense, lustrous hair.',
      regularPrice: 1850,
      sellingPrice: 1499,
      stock: 60,
      images: [{ url: 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=900&q=80', isPrimary: true }],
      isTrending: true,
      isNewArrival: true,
      ratingAverage: 4.7,
      ratingCount: 19,
      soldCount: 64,
    },
    {
      name: 'Hibiscus & Shikakai Botanical Cleanser',
      slug: 'hibiscus-shikakai-botanical-cleanser',
      sku: 'ARM-HAR-002',
      category: categories['organic-hair-rituals'],
      shortDescription: 'Sulfate-free Ayurvedic scalp and hair wash.',
      description:
        'Gently cleanses without stripping natural oils using cold-steeped hibiscus petals, shikakai pods, and reetha.',
      regularPrice: 1550,
      sellingPrice: 1299,
      stock: 45,
      images: [{ url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=900&q=80', isPrimary: true }],
      isBestSeller: true,
      ratingAverage: 4.6,
      ratingCount: 15,
      soldCount: 48,
    },
    {
      name: 'Rosemary & Peppermint Scalp Tonic',
      slug: 'rosemary-peppermint-scalp-tonic',
      sku: 'ARM-HAR-003',
      category: categories['organic-hair-rituals'],
      shortDescription: 'Lightweight water-based follicle awakening serum.',
      description:
        'Stimulates micro-circulation and soothes dry scalps with organic rosemary hydrosol, peppermint, and horsetail extract.',
      regularPrice: 1750,
      sellingPrice: 1449,
      stock: 38,
      images: [{ url: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=900&q=80', isPrimary: true }],
      isFeatured: true,
      isNewArrival: true,
      ratingAverage: 4.9,
      ratingCount: 27,
      soldCount: 91,
    },
    {
      name: 'Shea & Moringa Restorative Hair Mask',
      slug: 'shea-moringa-restorative-hair-mask',
      sku: 'ARM-HAR-004',
      category: categories['organic-hair-rituals'],
      shortDescription: 'Deep-conditioning butter mask for brittle strands.',
      description:
        'Whipped unrefined shea butter blended with cold-pressed moringa seed oil and oat protein for silky repair.',
      regularPrice: 2100,
      sellingPrice: 1799,
      stock: 26,
      images: [{ url: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=900&q=80', isPrimary: true }],
      ratingAverage: 4.8,
      ratingCount: 12,
      soldCount: 33,
    },

    // --- 3. ARTISANAL FRAGRANCES (4 unique products) ---
    {
      name: 'Velvet Vetiver Botanical Parfum',
      slug: 'velvet-vetiver-botanical-parfum',
      sku: 'ARM-FRG-001',
      category: categories['artisanal-fragrances'],
      shortDescription: 'Earthy Haitian vetiver layered with bergamot and cedarwood.',
      description:
        'An intimate, long-wearing botanical extrait de parfum macerated in organic grape alcohol for 90 days.',
      regularPrice: 4800,
      sellingPrice: 3999,
      stock: 28,
      images: [{ url: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=900&q=80', isPrimary: true }],
      isFeatured: true,
      isTrending: true,
      isBestSeller: true,
      ratingAverage: 4.8,
      ratingCount: 24,
      soldCount: 85,
    },
    {
      name: 'Oud & Wild Fig Extrait',
      slug: 'oud-wild-fig-extrait',
      sku: 'ARM-FRG-002',
      category: categories['artisanal-fragrances'],
      shortDescription: 'Smoky Assam agarwood softened by green Mediterranean fig.',
      description:
        'A rich, resinous evening scent balancing sustainably harvested oud with sun-ripened fig leaf and black cardamom.',
      regularPrice: 5400,
      sellingPrice: 4499,
      stock: 19,
      images: [{ url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=900&q=80', isPrimary: true }],
      isTrending: true,
      isNewArrival: true,
      ratingAverage: 4.9,
      ratingCount: 31,
      soldCount: 68,
    },
    {
      name: 'White Jasmine & Sandalwood Attar',
      slug: 'white-jasmine-sandalwood-attar',
      sku: 'ARM-FRG-003',
      category: categories['artisanal-fragrances'],
      shortDescription: 'Alcohol-free Mysore sandalwood & Madurai jasmine oil.',
      description:
        'Hand-distilled in Kannauj over 40 days, capturing night-blooming jasmine suspended in aged sandalwood.',
      regularPrice: 3900,
      sellingPrice: 3299,
      stock: 22,
      images: [{ url: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=900&q=80', isPrimary: true }],
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      ratingAverage: 4.9,
      ratingCount: 18,
      soldCount: 44,
    },
    {
      name: 'Cedar & Bergamot Linen Mist',
      slug: 'cedar-bergamot-linen-mist',
      sku: 'ARM-FRG-004',
      category: categories['artisanal-fragrances'],
      shortDescription: 'Crisp Calabrian bergamot and Atlas cedar room & linen spray.',
      description:
        'Transforms living spaces and fine textiles with pure essential oils of cedarwood, bergamot, and white sage.',
      regularPrice: 1800,
      sellingPrice: 1499,
      stock: 40,
      images: [{ url: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=900&q=80', isPrimary: true }],
      isTrending: true,
      isNewArrival: true,
      ratingAverage: 4.7,
      ratingCount: 11,
      soldCount: 29,
    },

    // --- 4. WELLNESS & TEA (4 unique products) ---
    {
      name: 'Chamomile & Silver Needle Infusion',
      slug: 'chamomile-silver-needle-infusion',
      sku: 'ARM-TEA-001',
      category: categories['wellness-tea'],
      shortDescription: 'Single-estate white tea with whole Egyptian chamomile.',
      description:
        'Hand-plucked spring buds paired with calming whole chamomile blossoms for an unhurried evening ritual.',
      regularPrice: 1400,
      sellingPrice: 1199,
      stock: 35,
      images: [{ url: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=900&q=80', isPrimary: true }],
      isFeatured: true,
      isNewArrival: true,
      ratingAverage: 4.9,
      ratingCount: 15,
      soldCount: 42,
    },
    {
      name: 'Tulsi & Ashwagandha Adaptogen Blend',
      slug: 'tulsi-ashwagandha-adaptogen-blend',
      sku: 'ARM-TEA-002',
      category: categories['wellness-tea'],
      shortDescription: 'Caffeine-free stress-relief botanical tisane.',
      description:
        'Organic Rama & Krishna tulsi leaves blended with Himalayan ashwagandha root, lemongrass, and ginger.',
      regularPrice: 1250,
      sellingPrice: 999,
      stock: 48,
      images: [{ url: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=900&q=80', isPrimary: true }],
      isTrending: true,
      isBestSeller: true,
      ratingAverage: 4.8,
      ratingCount: 22,
      soldCount: 58,
    },
    {
      name: 'Ceremonial First-Harvest Uji Matcha',
      slug: 'ceremonial-first-harvest-uji-matcha',
      sku: 'ARM-TEA-003',
      category: categories['wellness-tea'],
      shortDescription: 'Stone-ground shade-grown Japanese green tea.',
      description:
        'Vibrant emerald ceremonial-grade matcha delivering calm, sustained focus with rich umami sweetness.',
      regularPrice: 2400,
      sellingPrice: 1999,
      stock: 25,
      images: [{ url: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=900&q=80', isPrimary: true }],
      isFeatured: true,
      isNewArrival: true,
      ratingAverage: 4.9,
      ratingCount: 29,
      soldCount: 77,
    },
    {
      name: 'Kashmiri Kahwa & Almond Tisane',
      slug: 'kashmiri-kahwa-almond-tisane',
      sku: 'ARM-TEA-004',
      category: categories['wellness-tea'],
      shortDescription: 'Whole green tea leaves with saffron, cinnamon & cardamom.',
      description:
        'A warming heritage blend of Darjeeling green tea, Pampore saffron strands, green cardamom, and toasted almonds.',
      regularPrice: 1650,
      sellingPrice: 1399,
      stock: 32,
      images: [{ url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=900&q=80', isPrimary: true }],
      ratingAverage: 4.8,
      ratingCount: 17,
      soldCount: 39,
    },
    // --- EXTRA BOTANICAL SKINCARE (4 MORE) ---
    {
      name: 'Kumkumadi & Wild Honey Brightening Balm',
      slug: 'kumkumadi-wild-honey-brightening-balm',
      sku: 'ARM-SKN-005',
      category: categories['botanical-skincare'],
      shortDescription: 'Traditional 16-herb saffron balm for luminous overnight repair.',
      description: 'Slow-infused Kashmiri saffron, wild forest honey, and lotus stamen in cold-pressed sesame oil.',
      regularPrice: 3600,
      sellingPrice: 2499,
      stock: 28,
      images: [{ url: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=900&q=80', isPrimary: true }],
      isFeatured: true,
      isTrending: true,
      isNewArrival: true,
      ratingAverage: 4.9,
      ratingCount: 34,
      soldCount: 82,
    },
    {
      name: 'Blue Tansy & Tamanu Clarifying Serum',
      slug: 'blue-tansy-tamanu-clarifying-serum',
      sku: 'ARM-SKN-006',
      category: categories['botanical-skincare'],
      shortDescription: 'Azulene-rich botanical oil for calm, balanced skin.',
      description: 'Moroccan blue tansy, cold-pressed tamanu, and jojoba esters soothe redness and restore barrier clarity.',
      regularPrice: 2950,
      sellingPrice: 2199,
      stock: 30,
      images: [{ url: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=900&q=80', isPrimary: true }],
      isTrending: true,
      isBestSeller: true,
      ratingAverage: 4.8,
      ratingCount: 27,
      soldCount: 71,
    },
    {
      name: 'Gotu Kola & Centella Barrier Essence',
      slug: 'gotu-kola-centella-barrier-essence',
      sku: 'ARM-SKN-007',
      category: categories['botanical-skincare'],
      shortDescription: 'Weightless fermented botanical essence for deep hydration.',
      description: 'Wild-harvested Himalayan centella asiatica and snow mushroom deeply plump and calm sensitized skin.',
      regularPrice: 2400,
      sellingPrice: 1649,
      stock: 35,
      images: [{ url: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=900&q=80', isPrimary: true }],
      isNewArrival: true,
      isBestSeller: true,
      ratingAverage: 4.7,
      ratingCount: 22,
      soldCount: 58,
    },
    {
      name: 'Sea Buckthorn & Marula Lip & Cheek Velvet',
      slug: 'sea-buckthorn-marula-lip-cheek-velvet',
      sku: 'ARM-SKN-008',
      category: categories['botanical-skincare'],
      shortDescription: 'Omega-rich botanical tint & barrier salve.',
      description: 'Ladakhi sea buckthorn berry oil and cold-pressed marula butter nourish dry lips with a sheer warm glow.',
      regularPrice: 1500,
      sellingPrice: 999,
      stock: 44,
      images: [{ url: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=900&q=80', isPrimary: true }],
      isFeatured: true,
      isNewArrival: true,
      ratingAverage: 4.8,
      ratingCount: 19,
      soldCount: 64,
    },
    // --- EXTRA ORGANIC HAIR RITUALS (4 MORE) ---
    {
      name: 'Amla & Black Sesame Root Elixir',
      slug: 'amla-black-sesame-root-elixir',
      sku: 'ARM-HIR-005',
      category: categories['organic-hair-rituals'],
      shortDescription: 'Cold-pressed Indian gooseberry & black sesame pre-wash oil.',
      description: 'Strengthens follicles and deepens natural lustre with iron-rich amla and roasted black sesame.',
      regularPrice: 1900,
      sellingPrice: 1299,
      stock: 38,
      images: [{ url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=900&q=80', isPrimary: true }],
      isTrending: true,
      isBestSeller: true,
      ratingAverage: 4.9,
      ratingCount: 33,
      soldCount: 95,
    },
    {
      name: 'Cedarwood & Silk Protein Leave-In Mist',
      slug: 'cedarwood-silk-protein-leave-in-mist',
      sku: 'ARM-HIR-006',
      category: categories['organic-hair-rituals'],
      shortDescription: 'Weightless botanical detangler & heat-shield mist.',
      description: 'Himalayan cedar hydrosol, oat amino acids, and flaxseed mucilage tame frizz without buildup.',
      regularPrice: 1650,
      sellingPrice: 1149,
      stock: 41,
      images: [{ url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=900&q=80', isPrimary: true }],
      isNewArrival: true,
      isTrending: true,
      ratingAverage: 4.7,
      ratingCount: 21,
      soldCount: 49,
    },
    {
      name: 'Neem & Tea Tree Purifying Scalp Scrub',
      slug: 'neem-tea-tree-purifying-scalp-scrub',
      sku: 'ARM-HIR-007',
      category: categories['organic-hair-rituals'],
      shortDescription: 'Fine Himalayan pink salt & neem leaf exfoliating polish.',
      description: 'Gently lifts buildup and rebalances the scalp microbiome with organic neem, tea tree, and aloe.',
      regularPrice: 2100,
      sellingPrice: 1399,
      stock: 27,
      images: [{ url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=900&q=80', isPrimary: true }],
      isFeatured: true,
      isNewArrival: true,
      ratingAverage: 4.8,
      ratingCount: 24,
      soldCount: 53,
    },
    {
      name: 'Camellia & Tamanu Gloss Finishing Drops',
      slug: 'camellia-tamanu-gloss-finishing-drops',
      sku: 'ARM-HIR-008',
      category: categories['organic-hair-rituals'],
      shortDescription: 'Featherlight Japanese camellia seed shine serum.',
      description: 'Seals split ends and imparts mirror-like softness with zero silicones or mineral oils.',
      regularPrice: 2250,
      sellingPrice: 1599,
      stock: 31,
      images: [{ url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900&q=80', isPrimary: true }],
      isBestSeller: true,
      isNewArrival: true,
      ratingAverage: 4.9,
      ratingCount: 28,
      soldCount: 74,
    },
    // --- EXTRA ARTISANAL FRAGRANCES (4 MORE) ---
    {
      name: 'Mysore Sandalwood & Ambergris Reserve',
      slug: 'mysore-sandalwood-ambergris-reserve',
      sku: 'ARM-FRG-005',
      category: categories['artisanal-fragrances'],
      shortDescription: 'Creamy aged sandalwood layered with warm labdanum.',
      description: 'Macerated for 90 days in organic grape alcohol for a meditative, skin-hugging dry down.',
      regularPrice: 5600,
      sellingPrice: 3899,
      stock: 19,
      images: [{ url: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=900&q=80', isPrimary: true }],
      isTrending: true,
      isBestSeller: true,
      ratingAverage: 5.0,
      ratingCount: 31,
      soldCount: 68,
    },
    {
      name: 'Bitter Orange & Petitgrain Eau Botanique',
      slug: 'bitter-orange-petitgrain-eau-botanique',
      sku: 'ARM-FRG-006',
      category: categories['artisanal-fragrances'],
      shortDescription: 'Sun-drenched Mediterranean neroli, green twig & white musk.',
      description: 'Crisp citrus blossom opening into crushed petitgrain leaves and clean botanical woods.',
      regularPrice: 4200,
      sellingPrice: 2899,
      stock: 25,
      images: [{ url: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=900&q=80', isPrimary: true }],
      isNewArrival: true,
      isTrending: true,
      ratingAverage: 4.8,
      ratingCount: 20,
      soldCount: 52,
    },
    {
      name: 'Smoked Cardamom & Black Tea Parfum',
      slug: 'smoked-cardamom-black-tea-parfum',
      sku: 'ARM-FRG-007',
      category: categories['artisanal-fragrances'],
      shortDescription: 'Spiced Assam black tea, crushed cardamom & guaiac wood.',
      description: 'An intoxicating unisex extrait balancing smoky tea leaves with warm Malabar spice.',
      regularPrice: 4900,
      sellingPrice: 3499,
      stock: 22,
      images: [{ url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=900&q=80', isPrimary: true }],
      isFeatured: true,
      isNewArrival: true,
      ratingAverage: 4.9,
      ratingCount: 26,
      soldCount: 61,
    },
    {
      name: 'Monsoon Petrichor & Mitti Attar',
      slug: 'monsoon-petrichor-mitti-attar',
      sku: 'ARM-FRG-008',
      category: categories['artisanal-fragrances'],
      shortDescription: 'Distilled baked earth, rain-washed vetiver & sandalwood oil.',
      description: 'Crafted in Kannauj copper degs to capture the unmistakable poetry of first monsoon rain.',
      regularPrice: 3800,
      sellingPrice: 2599,
      stock: 29,
      images: [{ url: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=900&q=80', isPrimary: true }],
      isBestSeller: true,
      isNewArrival: true,
      ratingAverage: 4.9,
      ratingCount: 37,
      soldCount: 89,
    },
    // --- EXTRA WELLNESS & TEA (4 MORE) ---
    {
      name: 'Himalayan Nettle & Mint Clarifying Tisane',
      slug: 'himalayan-nettle-mint-clarifying-tisane',
      sku: 'ARM-TEA-005',
      category: categories['wellness-tea'],
      shortDescription: 'Mineral-rich wild nettle leaf with crisp spearmint.',
      description: 'Hand-foraged at 7,000 ft for a clean, earthy infusion that supports daily vitality.',
      regularPrice: 1350,
      sellingPrice: 899,
      stock: 46,
      images: [{ url: 'https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?w=900&q=80', isPrimary: true }],
      isTrending: true,
      isNewArrival: true,
      ratingAverage: 4.8,
      ratingCount: 18,
      soldCount: 47,
    },
    {
      name: 'Blue Pea Flower & Lemongrass Dusk Blend',
      slug: 'blue-pea-flower-lemongrass-dusk-blend',
      sku: 'ARM-TEA-006',
      category: categories['wellness-tea'],
      shortDescription: 'Cobalt-blue butterfly pea blossoms & organic lemongrass.',
      description: 'Antioxidant-rich caffeine-free tisane that brews sapphire blue and turns violet with lemon.',
      regularPrice: 1500,
      sellingPrice: 999,
      stock: 39,
      images: [{ url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=900&q=80', isPrimary: true }],
      isFeatured: true,
      isTrending: true,
      ratingAverage: 4.9,
      ratingCount: 29,
      soldCount: 73,
    },
    {
      name: 'Roasted Dandelion & Chicory Root Ritual',
      slug: 'roasted-dandelion-chicory-root-ritual',
      sku: 'ARM-TEA-007',
      category: categories['wellness-tea'],
      shortDescription: 'Velvety caffeine-free roasted root brew with Ceylon cinnamon.',
      description: 'A rich, grounding morning alternative crafted from slow-roasted organic dandelion and chicory roots.',
      regularPrice: 1600,
      sellingPrice: 1099,
      stock: 34,
      images: [{ url: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=900&q=80', isPrimary: true }],
      isNewArrival: true,
      isBestSeller: true,
      ratingAverage: 4.7,
      ratingCount: 16,
      soldCount: 44,
    },
    {
      name: 'Rose Petal & Hibiscus Velvet Infusion',
      slug: 'rose-petal-hibiscus-velvet-infusion',
      sku: 'ARM-TEA-008',
      category: categories['wellness-tea'],
      shortDescription: 'Whole Damask rose buds, ruby hibiscus & sweet licorice root.',
      description: 'Tart, floral, and deeply restorative—delicious steeped hot or chilled over ice.',
      regularPrice: 1450,
      sellingPrice: 949,
      stock: 42,
      images: [{ url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=900&q=80', isPrimary: true }],
      isBestSeller: true,
      isNewArrival: true,
      ratingAverage: 4.9,
      ratingCount: 25,
      soldCount: 66,
    },
  ];

  const subByCategory = {
    [categories['botanical-skincare']]: [subcategories['face-elixirs-serums'], subcategories['creams-mists-masks']],
    [categories['organic-hair-rituals']]: [subcategories['hair-oils-scalp-tonics'], subcategories['cleansers-masks-mist']],
    [categories['artisanal-fragrances']]: [subcategories['extraits-parfums'], subcategories['attars-linen-mists']],
    [categories['wellness-tea']]: [subcategories['ceremonial-matcha-green'], subcategories['herbal-tisanes-adaptogens']],
  };

  for (let idx = 0; idx < productsData.length; idx++) {
    const prod = productsData[idx];
    const pair = subByCategory[prod.category];
    const subId = pair ? pair[idx % pair.length] : null;
    await Product.findOneAndUpdate(
      { slug: prod.slug },
      { ...prod, ...(subId && { subcategory: subId }) },
      { upsert: true, new: true }
    );
  }
  console.log(`Seeded ${productsData.length} unique products across 4 categories.`);

  const bannerCount = await Banner.countDocuments();
  if (bannerCount === 0) {
    await Banner.create({
      title: 'Nature, Distilled to Pure Luxury',
      subtitle: 'AUTUMN / WINTER BOTANICAL COLLECTION',
      description:
        'Small-batch organic formulations crafted with cold-pressed botanicals and timeless restraint.',
      videoUrl: '/videos/arrmora-hero.mp4',
      imageUrl: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=1600&q=80',
      ctaText: 'SHOP NOW',
      ctaLink: '/categories',
      secondaryCtaText: 'EXPLORE COLLECTION',
      secondaryCtaLink: '/categories',
      placement: 'hero',
      isActive: true,
    });
  }

  await Coupon.findOneAndUpdate(
    { code: 'ARRMORA10' },
    {
      code: 'ARRMORA10',
      description: '10% off on orders above ₹1,000',
      type: 'percentage',
      value: 10,
      minOrderAmount: 1000,
      maxDiscountAmount: 1000,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    { upsert: true }
  );

  console.log('ARRMORA development seed complete.');
  process.exit(0);
};

seedDatabase().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
