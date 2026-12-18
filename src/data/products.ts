import { DeliveryMethod, Product, ProductCategory } from '../types/store';

export const BRAND_LOGO = '/assets/tonia-logo-gold.png';
export const BRAND_LOGO_FOIL = '/assets/tonia-logo-foil.png';
export const BRAND_CROWN_GOLD = '/assets/tonia-crown-gold.png';
export const BRAND_CROWN_FOIL = '/assets/tonia-crown-foil.png';

export const CAMPAIGN_IMAGES = {
  heroCampaign: '/src/assets/images/hero_tonia_campaign_1797611406971.jpg',
  editorialVelvetOud: '/src/assets/images/editorial_velvet_oud_1797611406862.jpg',
  prodSovereignOud: '/src/assets/images/prod_sovereign_oud_1797611408013.jpg',
  prodIvoryNeroli: '/src/assets/images/prod_ivory_neroli_1797611408730.jpg',
  prodAmberVelour: '/src/assets/images/prod_amber_velour_1797611409434.jpg',
  prodRoyalCoffret: '/src/assets/images/prod_royal_coffret_1797611407760.jpg',
} as const;

export const ADMIN_EMAIL = 'afamefulachigoziesamuel@gmail.com';

export const HERO_SLIDES = [
  {
    id: 'slide-1',
    kicker: 'Maison Tonia Luxe Prestige',
    headline: 'Where Lux Meets Fragrance',
    subcopy:
      'High-concentration Extrait de Parfum crafted for lasting elegance from Lagos to London.',
    ctaLabel: 'Shop Collection',
    ctaCategory: 'all' as ProductCategory | 'all',
    image: CAMPAIGN_IMAGES.heroCampaign,
    objectPosition: 'object-[68%_22%]',
  },
  {
    id: 'slide-2',
    kicker: 'Private Reserve · New Season',
    headline: 'The Sovereign Oud Series',
    subcopy:
      'Aged resinous oud, warm saffron, and molten amber layered in 30% pure parfum oil.',
    ctaLabel: 'Explore Oud & Amber',
    ctaCategory: 'oud' as ProductCategory | 'all',
    image: CAMPAIGN_IMAGES.editorialVelvetOud,
    objectPosition: 'object-center',
  },
];

export const CATEGORY_TILES: Array<{
  id: ProductCategory;
  title: string;
  subtitle: string;
  image: string;
  objectPosition: string;
  filterClass?: string;
}> = [
  {
    id: 'extrait',
    title: 'Extrait de Parfum',
    subtitle: 'Signature 30% oil concentration',
    image: CAMPAIGN_IMAGES.prodIvoryNeroli,
    objectPosition: 'object-center',
  },
  {
    id: 'oud',
    title: 'Oud & Amber',
    subtitle: 'Warm, deep & commanding trails',
    image: CAMPAIGN_IMAGES.editorialVelvetOud,
    objectPosition: 'object-[30%_55%]',
  },
  {
    id: 'floral',
    title: 'Floral & Neroli',
    subtitle: 'Luminous petals & golden musk',
    image: CAMPAIGN_IMAGES.prodAmberVelour,
    objectPosition: 'object-center',
  },
  {
    id: 'sets',
    title: 'Discovery Coffrets',
    subtitle: 'Gift-ready luxury presentation',
    image: CAMPAIGN_IMAGES.prodRoyalCoffret,
    objectPosition: 'object-center',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'sovereign-oud-extrait',
    sku: 'TLP-SOU-100',
    name: 'Sovereign Oud Reserve',
    subtitle: 'Saffron · Smoked Oud · Ambergris',
    category: 'oud',
    categoryLabel: 'Oud & Amber',
    concentration: 'Extrait de Parfum',
    description:
      'Our flagship nocturnal composition. Crimson saffron and crushed black pepper melt over aged Assamese oud and velvet ambergris, leaving an unmistakable trail for over fourteen hours.',
    image: CAMPAIGN_IMAGES.prodSovereignOud,
    featured: true,
    isLimited: true,
    stock: 18,
    longevity: '12–16 hours',
    projection: 'Strong & refined',
    season: 'Evening & year-round',
    notes: {
      top: ['Crimson Saffron', 'Calabrian Bergamot', 'Black Pepper'],
      heart: ['Smoked Oud', 'Damask Rose', 'Incense Resin'],
      base: ['Ambergris', 'Sandalwood', 'Dark Leather'],
    },
    sizes: [
      { label: '50ml', volumeMl: 50, price: 68000 },
      { label: '100ml', volumeMl: 100, price: 118000 },
      { label: '15ml Travel', volumeMl: 15, price: 28000 },
    ],
    defaultSizeIndex: 1,
  },
  {
    id: 'ivory-neroli-elixir',
    sku: 'TLP-INE-100',
    name: 'Ivory Neroli Elixir',
    subtitle: 'White Neroli · Pear Blossom · Silk Musk',
    category: 'floral',
    categoryLabel: 'Floral & Neroli',
    concentration: 'Extrait de Parfum',
    description:
      'Radiant sunlight bottled in faceted crystal. Crisp Italian neroli and juicy pear blossom soften into creamy jasmine sambac and clean skin-hugging cashmere musk.',
    image: CAMPAIGN_IMAGES.prodIvoryNeroli,
    featured: true,
    isNew: true,
    stock: 24,
    longevity: '9–12 hours',
    projection: 'Moderate & airy',
    season: 'Daytime & warm climates',
    notes: {
      top: ['Italian Neroli', 'Mandarin Zest', 'Pear Blossom'],
      heart: ['Jasmine Sambac', 'Orange Flower', 'White Tea'],
      base: ['Silk Musk', 'Blonde Cedar', 'Ambrette'],
    },
    sizes: [
      { label: '50ml', volumeMl: 50, price: 54000 },
      { label: '100ml', volumeMl: 100, price: 92000 },
      { label: '15ml Travel', volumeMl: 15, price: 24000 },
    ],
    defaultSizeIndex: 1,
  },
  {
    id: 'amber-velour-gold',
    sku: 'TLP-AVG-100',
    name: 'Amber Velour Gold',
    subtitle: 'Wild Honey · Turkish Rose · Madagascar Vanilla',
    category: 'extrait',
    categoryLabel: 'Extrait de Parfum',
    concentration: 'Extrait de Parfum',
    description:
      'Opulent, magnetic, and deeply comforting. Golden wildflower honey illuminates velvety rose petals before settling into roasted tonka bean and silky Bourbon vanilla.',
    image: CAMPAIGN_IMAGES.prodAmberVelour,
    featured: true,
    onSale: true,
    stock: 14,
    longevity: '12+ hours',
    projection: 'Enveloping',
    season: 'All seasons',
    notes: {
      top: ['Wild Honey', 'Pink Pepper', 'Peach Nectar'],
      heart: ['Turkish Rose', 'Ylang-Ylang', 'Toasted Almond'],
      base: ['Madagascar Vanilla', 'Labdanum Amber', 'Tonka Bean'],
    },
    sizes: [
      { label: '50ml', volumeMl: 50, price: 52000, compareAtPrice: 62000 },
      { label: '100ml', volumeMl: 100, price: 86000, compareAtPrice: 102000 },
      { label: '15ml Travel', volumeMl: 15, price: 22000, compareAtPrice: 26000 },
    ],
    defaultSizeIndex: 1,
  },
  {
    id: 'royal-discovery-coffret',
    sku: 'TLP-RDC-004',
    name: 'The Royal Discovery Coffret',
    subtitle: '4 × 15ml Signature Extrait Vials',
    category: 'sets',
    categoryLabel: 'Discovery Sets',
    concentration: 'Gift Edition',
    description:
      'Presented in matte obsidian linen with gold foil edging, this four-piece coffret pairs Sovereign Oud, Ivory Neroli, Amber Velour, and Velvet Noir for effortless gifting or travel.',
    image: CAMPAIGN_IMAGES.prodRoyalCoffret,
    featured: true,
    isNew: true,
    stock: 30,
    longevity: '10–14 hours',
    projection: 'Varies by scent',
    season: 'Year-round gifting',
    notes: {
      top: ['Saffron', 'Neroli', 'Honey', 'Bergamot'],
      heart: ['Oud Wood', 'Jasmine', 'Rose', 'Cardamom'],
      base: ['Ambergris', 'Musk', 'Vanilla', 'Cedar'],
    },
    sizes: [
      { label: '4 × 15ml Box', volumeMl: 60, price: 79000 },
      { label: '4 × 30ml Luxe', volumeMl: 120, price: 145000 },
    ],
    defaultSizeIndex: 0,
  },
  {
    id: 'velvet-noir-intense',
    sku: 'TLP-VNI-100',
    name: 'Velvet Noir Intense',
    subtitle: 'Cardamom · Smoked Plum · Dark Oud',
    category: 'oud',
    categoryLabel: 'Oud & Amber',
    concentration: 'Parfum Intense',
    description:
      'Tailored for black-tie evenings. Aromatic Guatemalan cardamom and dark spiced plum glide over dry cedarwood and rich midnight oud.',
    image: CAMPAIGN_IMAGES.editorialVelvetOud,
    imagePosition: 'object-[18%_55%]',
    featured: true,
    stock: 11,
    longevity: '14+ hours',
    projection: 'Commanding',
    season: 'Evening & events',
    notes: {
      top: ['Cardamom', 'Smoked Plum', 'Elemi'],
      heart: ['Guaiac Wood', 'Black Iris', 'Cinnamon Bark'],
      base: ['Dark Oud', 'Patchouli', 'Benzoin'],
    },
    sizes: [
      { label: '50ml', volumeMl: 50, price: 72000 },
      { label: '100ml', volumeMl: 100, price: 128000 },
    ],
    defaultSizeIndex: 1,
  },
  {
    id: 'champagne-magnolia',
    sku: 'TLP-CMA-100',
    name: 'Champagne Magnolia',
    subtitle: 'Bergamot · Magnolia · White Suede',
    category: 'floral',
    categoryLabel: 'Floral & Neroli',
    concentration: 'Eau de Parfum',
    description:
      'Effervescent and effortlessly polished. Sparkling citrus lifts dewy magnolia petals resting gently on warm white suede and soft amber woods.',
    image: CAMPAIGN_IMAGES.prodIvoryNeroli,
    imageFilter: 'hue-rotate(-8deg) saturate(1.08)',
    featured: true,
    onSale: true,
    stock: 19,
    longevity: '8–10 hours',
    projection: 'Soft elegance',
    season: 'Daytime & bridal',
    notes: {
      top: ['Champagne Accord', 'Bergamot', 'White Peach'],
      heart: ['Magnolia', 'Peony', 'Freesia'],
      base: ['White Suede', 'Cashmeran', 'Clear Amber'],
    },
    sizes: [
      { label: '50ml', volumeMl: 50, price: 48000, compareAtPrice: 58000 },
      { label: '100ml', volumeMl: 100, price: 78000, compareAtPrice: 94000 },
    ],
    defaultSizeIndex: 1,
  },
  {
    id: 'golden-sandal-extrait',
    sku: 'TLP-GSE-100',
    name: 'Golden Sandalwood',
    subtitle: 'Fig Leaf · Mysore Sandal · Cashmere',
    category: 'extrait',
    categoryLabel: 'Extrait de Parfum',
    concentration: 'Extrait de Parfum',
    description:
      'Creamy architectural minimalism. Green fig leaf opens into meditative Mysore sandalwood layered with glowing golden musk and iris butter.',
    image: CAMPAIGN_IMAGES.prodSovereignOud,
    imageFilter: 'brightness(1.06) contrast(0.96)',
    featured: true,
    stock: 16,
    longevity: '10–12 hours',
    projection: 'Intimate luxury',
    season: 'All seasons',
    notes: {
      top: ['Fig Leaf', 'Green Mandarin', 'Coriander'],
      heart: ['Iris Butter', 'Cedar', 'Violet Leaf'],
      base: ['Mysore Sandalwood', 'Golden Musk', 'Iso E Super'],
    },
    sizes: [
      { label: '50ml', volumeMl: 50, price: 64000 },
      { label: '100ml', volumeMl: 100, price: 112000 },
    ],
    defaultSizeIndex: 1,
  },
  {
    id: 'prestige-bridal-trio',
    sku: 'TLP-PBT-003',
    name: 'Prestige Signature Trio',
    subtitle: '3 × 30ml Curated Collector Set',
    category: 'sets',
    categoryLabel: 'Discovery Sets',
    concentration: 'Limited Gift Set',
    description:
      'Three travel-sculpted flacons housed in our signature presentation box—designed for anniversaries, weddings, and distinguished gifting.',
    image: CAMPAIGN_IMAGES.editorialVelvetOud,
    imagePosition: 'object-[55%_52%]',
    featured: true,
    isLimited: true,
    onSale: true,
    stock: 9,
    longevity: '12+ hours',
    projection: 'Refined sillage',
    season: 'Gifting & celebrations',
    notes: {
      top: ['Saffron', 'Neroli', 'Honey'],
      heart: ['Oud', 'Rose', 'Magnolia'],
      base: ['Amber', 'Vanilla', 'Sandalwood'],
    },
    sizes: [
      { label: '3 × 30ml Set', volumeMl: 90, price: 115000, compareAtPrice: 138000 },
    ],
    defaultSizeIndex: 0,
  },
];

export interface DeliveryOption {
  id: DeliveryMethod;
  label: string;
  eta: string;
  fee: number;
}

export const DELIVERY_OPTIONS: DeliveryOption[] = [
  {
    id: 'express_lagos',
    label: 'Same-Day Express (Lagos)',
    eta: 'Within 4–8 hours',
    fee: 4500,
  },
  {
    id: 'standard_nationwide',
    label: 'Nationwide Insured Courier',
    eta: '2–4 business days',
    fee: 7500,
  },
  {
    id: 'boutique_pickup',
    label: 'Victoria Island Boutique Pickup',
    eta: 'Ready in 2 hours',
    fee: 0,
  },
];

export const FREE_SHIPPING_THRESHOLD = 150000;

export const PROMO_CODES: Record<string, { discountRate: number; label: string }> = {
  PRESTIGE10: { discountRate: 0.1, label: '10% Welcome Privilege' },
  LUXE15: { discountRate: 0.15, label: '15% VIP Offer' },
};

export const STORE_CONTACT = {
  email: 'concierge@tonialuxeprestige.com',
  phone: '+234 800 589 7420',
  boutiqueAddress: '14 Adeola Odeku Street, Victoria Island, Lagos',
  hours: 'Mon – Sat · 10:00 AM – 7:00 PM WAT',
  bankDetails: {
    bankName: 'Zenith Bank Plc',
    accountName: 'Tonia Luxe Prestige Limited',
    accountNumber: '1220 4890 31',
  },
};

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}
