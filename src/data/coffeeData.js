export const ROBUSTA_PILLARS = [
  {
    id: 'global-stature',
    index: '01',
    eyebrow: 'GLOBAL STATURE & CREMA',
    title: "World's Second Most Popular Bean",
    subtitle: 'Prized globally right after Arabica for unmatched body and velvety crema.',
    description:
      'Accounting for nearly 40% of global specialty and espresso harvests, Coffea canephora—Indian Robusta—is the architectural backbone of authentic Italian espresso and traditional South Indian filter coffee. Its dense cellular structure yields a thick, hazelnut-gold crema that holds its form from the first pour to the final sip.',
    image: '/images/crema-pour.webp',
    metrics: [
      { label: 'Global Coffee Share', value: '~40%' },
      { label: 'Crema Density', value: 'Velvety & Thick' },
      { label: 'Body Profile', value: 'Full & Syrupy' },
    ],
  },
  {
    id: 'high-caffeine',
    index: '02',
    eyebrow: 'POTENT NATURAL ENERGY',
    title: 'High Caffeine & Bold Strength',
    subtitle: 'Nearly double the natural caffeine of Arabica for unapologetic vitality.',
    description:
      'Grown under dense tropical canopies, our single-origin Indian Robusta naturally synthesizes 2.2% to 2.7% caffeine—delivering an assertive, sustained clarity without artificial additives. Each cup commands attention with a clean, lingering vigor crafted for purists who refuse watered-down mornings.',
    image: '/images/hero-beans.webp',
    metrics: [
      { label: 'Caffeine Content', value: '2.2% – 2.7%' },
      { label: 'Chlorogenic Depth', value: 'High Antioxidant' },
      { label: 'Roast Character', value: 'Dark & Assertive' },
    ],
  },
  {
    id: 'flavor-profile',
    index: '03',
    eyebrow: 'SENSORY ARCHITECTURE',
    title: 'Roasted Walnut, Earth & Arabica Synergy',
    subtitle: 'Strong bitter notes, toasted nut undertones, and rich earthy complexity.',
    description:
      'Unlike bright, floral high-altitude beans, washed Indian Robusta delivers deep caramelized molasses, warm roasted walnut, and monsoon-kissed forest earth. Blended with Arabica (at 20%–40%), it elevates sweetness into a structured, café-grade espresso with formidable crema and deep roast character.',
    image: '/images/kaapi-royale.webp',
    metrics: [
      { label: 'Primary Notes', value: 'Roasted Nut & Earth' },
      { label: 'Acidity', value: 'Low & Smooth' },
      { label: 'Arabica Pairing', value: 'Master Blend Base' },
    ],
  },
  {
    id: 'low-altitude',
    index: '04',
    eyebrow: 'RESILIENT ORIGIN',
    title: 'Low-Altitude Tropical Terroir',
    subtitle: 'Warm Western Ghats microclimates forge dense, resilient coffee cherries.',
    description:
      'Cultivated between 400m and 900m across sun-dappled hills of Kerala and Tamil Nadu, thriving alongside black pepper and cardamom vines. Warm humidity and monsoon rains encourage slow maturation and natural pest resilience—producing large, uniform parchment beans brimming with aromatic oils.',
    image: '/images/robusta-parchment.webp',
    metrics: [
      { label: 'Elevation Belt', value: '450m – 900m' },
      { label: 'Canopy Intercrop', value: 'Pepper & Cardamom' },
      { label: 'Processing', value: 'Washed & Sun-Dried' },
    ],
  },
];

export const FLAVOR_WHEEL_NOTES = [
  {
    id: 'bitter',
    title: 'Strong Bitter Notes',
    intensity: 94,
    notes: ['Charred Caramel', 'Espresso Crema', 'Charred Oak'],
    description: 'Clean, structured bitterness that anchors milk beverages and pure black ristretto.',
  },
  {
    id: 'roast',
    title: 'Deep Roasted Undertones',
    intensity: 90,
    notes: ['Toasted Hazelnut', 'Molasses', 'Warm Caramel'],
    description: 'Slow drum-roasting caramelizes natural bean sugars into rich, lingering caramelized warmth.',
  },
  {
    id: 'earthy',
    title: 'Rich Earthy Flavors',
    intensity: 88,
    notes: ['Monsoon Cedar', 'Warm Clove', 'Malabar Spice'],
    description: 'Grounded terroir nuances absorbed from shade canopies and red laterite estate soils.',
  },
];

export const TERROIR_REGIONS = [
  {
    id: 'wayanad',
    name: 'Wayanad',
    state: 'Kerala',
    badge: 'Flagship Parchment Belt',
    coordinates: { x: 205, y: 270 },
    altitude: '700m – 900m',
    rainfall: '2,600 mm Monsoon',
    soil: 'Humus-Rich Red Laterite',
    flavor: 'Deep roasted walnut, velvety crema, subtle Malabar spice finish.',
    description:
      'Nestled high in the misty Western Ghats of northern Kerala, Wayanad’s shade-grown Robusta estates are renowned worldwide for producing India’s highest-grade washed Millennium Royal coffee beans.',
  },
  {
    id: 'travancore',
    name: 'Travancore',
    state: 'Kerala',
    badge: 'Heritage Southern Estates',
    coordinates: { x: 228, y: 372 },
    altitude: '450m – 750m',
    rainfall: '2,900 mm Tropical',
    soil: 'Mineral Forest Loam',
    flavor: 'Heavy syrupy body, intense earthy warmth, bold roasted bitterness.',
    description:
      'Warm tropical breezes from the Arabian Sea nurture dense, oil-rich cherries in Travancore’s heritage foothills—yielding a bold, unapologetically strong cup with towering crema.',
  },
  {
    id: 'tamilnadu',
    name: 'Tamil Nadu Estates',
    state: 'Tamil Nadu (Nilgiri & Lower Palani)',
    badge: 'Sun-Cured Reserve',
    coordinates: { x: 295, y: 315 },
    altitude: '600m – 880m',
    rainfall: '1,650 mm Dual Monsoon',
    soil: 'Volcanic Gneiss & Loam',
    flavor: 'Toasted walnut, roasted caramel, crisp traditional filter strength.',
    description:
      'Protected along the eastern slopes of the Western Ghats, Tamil Nadu’s family-run estates combine mountain mist with warm afternoon sun for balanced, high-caffeine Reserve lots.',
  },
];

export const PRODUCTS = [
  {
    id: 'kaapi-royale',
    name: 'Millennium Royal',
    subtitle: 'Grade AB • Coffee Beans',
    tag: "India's Finest Washed Robusta",
    origin: 'Wayanad, Kerala • Screen 17+ Bold',
    roastLevel: 'Medium-Dark Velvet Roast',
    caffeineRating: '2.5% High Caffeine',
    cremaRating: 98,
    bodyRating: 95,
    acidityRating: 18,
    image: '/images/kaapi-royale.webp',
    formatLabel: 'Coffee Beans Only',
    formatDesc: '100% pure roasted coffee beans',
    formatBadge: 'Fresh Roasted',
    cartGrind: 'Coffee Beans',
    profile:
      '100% pure roasted single-origin Robusta coffee beans—full-bodied, bold, low acidity, and thick golden crema.',
    tastingNotes: ['100% Pure Coffee Beans', 'Velvet Crema', 'Full Body', 'Low Acidity'],
    brewTips:
      'Pure whole coffee beans—grind fresh at home for espresso or traditional South Indian filter.',
    weights: [
      { label: '250g', price: 680, cups: '~28 cups' },
      { label: '500g', price: 1290, cups: '~56 cups' },
      { label: '1kg', price: 2450, cups: '~112 cups' },
    ],
  },
  {
    id: 'robusta-parchment',
    name: 'Millennium Parchment',
    subtitle: 'Estate Reserve • Coffee Powder',
    tag: 'Classic Bold & Strong Roast',
    origin: 'Travancore & Tamil Nadu • Hand-Picked Lot',
    roastLevel: 'Dark Italian Espresso Roast',
    caffeineRating: '2.7% Maximum Kick',
    cremaRating: 99,
    bodyRating: 99,
    acidityRating: 12,
    image: '/images/robusta-parchment.webp',
    formatLabel: 'Coffee Powder Only',
    formatDesc: '100% pure freshly milled powder',
    formatBadge: 'Freshly Milled',
    cartGrind: 'Coffee Powder',
    profile:
      '100% pure freshly milled Robusta coffee powder—intense caffeine punch, rich coffee aroma, and heavy body.',
    tastingNotes: ['100% Pure Coffee Powder', 'Heavy Body', 'Rich Crema', 'Zero Additives'],
    brewTips:
      'Pure freshly ground coffee powder—ready for strong black coffee, Moka Pot, or filter decoction.',
    weights: [
      { label: '250g', price: 590, cups: '~28 cups' },
      { label: '500g', price: 1120, cups: '~56 cups' },
      { label: '1kg', price: 2150, cups: '~112 cups' },
    ],
  },
];

export const GRIND_OPTIONS = [
  { id: 'coffee-beans', label: 'Coffee Beans Only', desc: '100% pure roasted coffee beans' },
  { id: 'coffee-powder', label: 'Coffee Powder Only', desc: '100% pure freshly milled powder' },
];
