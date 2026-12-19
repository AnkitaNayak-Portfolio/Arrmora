import { ROUTES } from './config';

// Built-in campaign, used when no admin banners are available.
// Give a product a real `slug` (and `imageUrl`) to link it to its product page.
const discover = { label: 'Discover Our Story', to: ROUTES.about };
const explore = { label: 'Explore Collection', to: ROUTES.shop };

export const DEFAULT_SCENES = [
  {
    id: 'armour', theme: 'ivory', layout: 'trio', name: "Nature's armour",
    intro: 'ARRMORA Organic',
    headline: "Nature's armour.",
    description: 'Organic care made the way customers asked for it: natural, honest and kind.',
    primaryCta: explore, secondaryCta: discover,
    products: [
      { name: 'Seed', art: 'jar' }, { name: 'Leaf', art: 'dropper' }, { name: 'Root', art: 'tin' },
    ],
  },
  {
    id: 'leaf', theme: 'forest', layout: 'solo', name: 'Fresh from the leaf', word: 'Leaf',
    intro: 'It begins in the garden',
    headline: 'Fresh from the leaf.',
    description: 'Care that starts with living green, grown and gathered with patience.',
    primaryCta: explore, secondaryCta: discover,
    products: [{ name: 'Leaf', art: 'dropper' }],
  },
  {
    id: 'seed', theme: 'earth', layout: 'solo', name: 'Pressed, never rushed', word: 'Seed',
    intro: 'Slow by choice',
    headline: 'Pressed, never rushed.',
    description: 'Good things keep their character when nobody hurries them.',
    primaryCta: explore, secondaryCta: discover,
    products: [{ name: 'Seed', art: 'jar' }],
  },
  {
    id: 'collection', theme: 'sage', layout: 'collection', name: 'Four colours of nature',
    intro: 'The collection',
    headline: 'Four colours of nature.',
    description: 'Leaf, seed, root and bloom. Choose where your ritual starts.',
    primaryCta: explore, secondaryCta: discover,
    products: [
      { name: 'Leaf', art: 'dropper' }, { name: 'Seed', art: 'jar' },
      { name: 'Root', art: 'tin' }, { name: 'Bloom', art: 'pump' },
    ],
  },
];
