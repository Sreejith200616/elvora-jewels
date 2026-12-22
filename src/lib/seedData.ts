import type { FaqItem, GalleryItem, Product, ServiceItem, SiteSettings } from '../types';

export const OFFICIAL_LOGO_URL = '/assets/aistudio/image_ca62d2c0.png';

export const GENERATED_IMAGES = {
  hero: '/src/assets/images/hero_elvora_necklace_1797920861788.jpg',
  bridalNecklace: '/src/assets/images/product_bridal_necklace_1797920863335.jpg',
  bangles: '/src/assets/images/product_gold_bangles_1797920861920.jpg',
  earrings: '/src/assets/images/product_gold_earrings_1797920863857.jpg',
  ring: '/src/assets/images/product_gold_ring_1797920863631.jpg',
  mangalsutra: '/src/assets/images/product_gold_mangalsutra_1797920865737.jpg',
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'ELVORA JEWELS',
  tagline: 'Timeless Gold Craftsmanship · Coimbatore',
  heroHeadline: 'Gold crafted with quiet permanence.',
  heroSubheadline:
    'Handcrafted traditional, bridal, and contemporary gold ornaments created in Coimbatore. Explore specifications online and connect directly for live weight, pricing, and bespoke customization.',
  heroImageUrl: GENERATED_IMAGES.hero,
  logoUrl: OFFICIAL_LOGO_URL,
  announcementEnabled: false,
  announcementText: 'Private bridal and custom jewellery consultations open in Coimbatore.',
  aboutTitle: 'Traditional artistry shaped for modern elegance.',
  aboutStory:
    'Founded in 2026 in Coimbatore by Manikandan, ELVORA JEWELS specializes in the design, manufacturing, and curation of fine gold jewellery. Every ornament brings together skilled goldsmith craftsmanship, balanced finishing, and lasting durability — created for weddings, family milestones, and everyday grace.',
  craftPromise:
    'Our commitment rests on four pillars: transparent gold weight and purity details, attentive custom design guidance, honest pricing enquiries without hidden pressure, and personal care from sketch to final polish.',
  phone: '9566556901',
  whatsapp: '9566556901',
  email: 'kmanikandan231977@gmail.com',
  city: 'Coimbatore, Tamil Nadu',
  streetAddress: '',
  mapsEmbedUrl: '',
  businessHours: 'Monday – Saturday · 10:00 AM – 8:00 PM (By Appointment)',
  instagramUrl: '',
  facebookUrl: '',
  youtubeUrl: '',
  seoTitle: 'ELVORA JEWELS – Luxury Gold Jewellery in Coimbatore',
  seoDescription:
    'Discover handcrafted 22K and 18K gold jewellery at ELVORA JEWELS, Coimbatore. Explore bridal necklaces, bangles, earrings, rings, and custom designs.',
  seededInitialCatalog: false,
};

export const INITIAL_SAMPLE_PRODUCTS: Omit<Product, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'elv-sample-bridal-haram',
    name: 'Kalyana Temple Mango Haram',
    category: 'Bridal',
    sku: 'ELV-BR-001',
    purity: '22K Gold',
    weightGrams: 58.4,
    sizes: ['22 inch', '24 inch', 'Custom'],
    stockQty: 2,
    lowStockThreshold: 2,
    status: 'Low Stock',
    featured: true,
    description:
      'Signature South Indian bridal long necklace crafted with layered mango motifs, fine antique gold granulation, and delicate pearl drops suited for wedding ensembles.',
    craftNote: 'Hand-carved repoussé motif finish · Sample display piece (editable in Admin)',
    imageUrl: GENERATED_IMAGES.hero,
  },
  {
    id: 'elv-sample-choker',
    name: 'Veda Layered Gold Choker',
    category: 'Necklaces',
    sku: 'ELV-NK-002',
    purity: '22K Gold',
    weightGrams: 34.2,
    sizes: ['16 inch', 'Adjustable Dori'],
    stockQty: 3,
    lowStockThreshold: 1,
    status: 'In Stock',
    featured: true,
    description:
      'Sculpted bridal choker featuring paisley filigree detailing, bead fringes, and an heirloom silhouette designed to frame silk sarees effortlessly.',
    craftNote: 'High-relief textured gold finish · Sample display piece (editable in Admin)',
    imageUrl: GENERATED_IMAGES.bridalNecklace,
  },
  {
    id: 'elv-sample-bangles',
    name: 'Mayura Carved Bridal Bangles',
    category: 'Bangles',
    sku: 'ELV-BG-003',
    purity: '22K Gold',
    weightGrams: 28.6,
    sizes: ['2.4', '2.6', '2.8'],
    stockQty: 4,
    lowStockThreshold: 2,
    status: 'In Stock',
    featured: true,
    description:
      'Matched pair of floral scrollwork gold bangles shaped for balanced wrist comfort, hinge security, and rich metallic brilliance for festive occasions.',
    craftNote: 'Openable screw clasp available on request · Sample display piece',
    imageUrl: GENERATED_IMAGES.bangles,
  },
  {
    id: 'elv-sample-jhumka',
    name: 'Nila Heritage Jhumka Earrings',
    category: 'Earrings',
    sku: 'ELV-ER-004',
    purity: '22K Gold',
    weightGrams: 14.8,
    sizes: ['Standard', 'With Ear Chain'],
    stockQty: 5,
    lowStockThreshold: 2,
    status: 'In Stock',
    featured: true,
    description:
      'Ornate bell-shaped traditional gold jhumkas accented with hand-strung gold droplets and removable ear chains for versatile bridal and festive styling.',
    craftNote: 'Balanced lightweight hollow bell construction · Sample display piece',
    imageUrl: GENERATED_IMAGES.earrings,
  },
  {
    id: 'elv-sample-ring',
    name: 'Aurelia Brushed Band Ring',
    category: 'Rings',
    sku: 'ELV-RG-005',
    purity: '22K Gold',
    weightGrams: 6.4,
    sizes: ['10', '12', '14', '16', '18', '20'],
    stockQty: 6,
    lowStockThreshold: 2,
    status: 'In Stock',
    featured: true,
    description:
      'Minimalist contemporary gold ring pairing a satin-brushed center band with mirror-polished beveled edges — ideal for daily wear or milestone gifting.',
    craftNote: 'Comfort-fit inner profile · Sample display piece',
    imageUrl: GENERATED_IMAGES.ring,
  },
  {
    id: 'elv-sample-mangalsutra',
    name: 'Tara Modern Floral Mangalsutra',
    category: 'Mangalsutras',
    sku: 'ELV-MG-006',
    purity: '22K Gold',
    weightGrams: 11.2,
    sizes: ['18 inch', '20 inch', '22 inch'],
    stockQty: 3,
    lowStockThreshold: 1,
    status: 'Made to Order',
    featured: true,
    description:
      'Graceful fine gold chain paired with a geometric lotus-inspired filigree pendant and delicate black bead accents, blending everyday wearability with tradition.',
    craftNote: 'Custom chain length and pendant weight available · Sample display piece',
    imageUrl: GENERATED_IMAGES.mangalsutra,
  },
];

export const INITIAL_SERVICES: Omit<ServiceItem, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'srv-custom-design',
    title: 'Bespoke Custom Jewellery',
    summary:
      'Share a reference sketch, heirloom photo, or idea and collaborate directly with our goldsmith team to craft an ornament matched to your preferred weight and style.',
    emoji: '✨',
    highlight: 'Personal design consultation from sketch to finish',
    sortOrder: 1,
  },
  {
    id: 'srv-bridal',
    title: 'Bridal & Wedding Sets',
    summary:
      'Curated consultations for brides, grooms, and families looking to coordinate harams, chokers, bangles, jhumkas, and mangalsutras for the wedding ceremony.',
    emoji: '💍',
    highlight: 'Coordinated weight planning & private viewing',
    sortOrder: 2,
  },
  {
    id: 'srv-traditional',
    title: 'Traditional Gold Crafting',
    summary:
      'Heritage South Indian designs shaped through skilled manual detailing, balancing classic temple and floral motifs with durable everyday structure.',
    emoji: '🏺',
    highlight: 'Timeless craftsmanship built for generations',
    sortOrder: 3,
  },
  {
    id: 'srv-sizing',
    title: 'Sizing, Finishing & Care',
    summary:
      'Precise ring and bangle resizing, clasp adjustments, gentle cleaning, and surface re-polishing to keep cherished gold ornaments radiant over time.',
    emoji: '🛠️',
    highlight: 'Careful finishing with transparent weight checks',
    sortOrder: 4,
  },
  {
    id: 'srv-enquiry',
    title: 'Direct Quotation & Guidance',
    summary:
      'Because gold rates fluctuate daily, every enquiry receives clear, current weight, purity, making, and timeline guidance directly over WhatsApp or phone.',
    emoji: '💬',
    highlight: 'Fast response within Coimbatore',
    sortOrder: 5,
  },
];

export const INITIAL_FAQS: Omit<FaqItem, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'faq-pricing',
    question: 'Why are prices not listed directly on every ornament?',
    answer:
      'Gold prices change daily based on market rates and chosen ornament weight. Tap "Enquire on WhatsApp" on any piece to receive an accurate, transparent quotation based on today’s rate and your preferred size or weight.',
    sortOrder: 1,
  },
  {
    id: 'faq-custom',
    question: 'Can I customize a gold design, weight, or chain length?',
    answer:
      'Yes. You can adjust length, bangle size, ring size, finish, or commission a fully bespoke ornament. Share your requirements through the enquiry form or book a consultation appointment.',
    sortOrder: 2,
  },
  {
    id: 'faq-order-track',
    question: 'How do I check my custom order status?',
    answer:
      'After confirming an order with ELVORA JEWELS, you will receive an Order Reference Code (for example, ELV-2026-001). Enter that code on our Track Order page anytime to view crafting progress.',
    sortOrder: 3,
  },
  {
    id: 'faq-delivery',
    question: 'Do you offer delivery outside Coimbatore?',
    answer:
      'Currently we provide personal handover and local delivery within Coimbatore. For special requests or showroom collection scheduling, please contact us directly at 9566556901.',
    sortOrder: 4,
  },
  {
    id: 'faq-account',
    question: 'Do I need to create an account to browse or enquire?',
    answer:
      'No account is required. You can freely browse the catalogue, submit product enquiries, book appointments, share a review, and track your order status directly.',
    sortOrder: 5,
  },
  {
    id: 'faq-appointment',
    question: 'How do showroom or private design consultations work?',
    answer:
      'Use the Book Visit form on the Contact page to choose your preferred date, time slot, and jewellery interest. Our team will confirm your appointment promptly via phone or WhatsApp.',
    sortOrder: 6,
  },
];

export const INITIAL_GALLERY_ITEMS: Omit<GalleryItem, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'gal-bridal-haram',
    title: 'Kalyana Mango Haram Study',
    category: 'Bridal',
    mediaType: 'image',
    mediaUrl: GENERATED_IMAGES.hero,
    caption: 'Warm studio lighting revealing handcrafted filigree and pearl droplet balance.',
    sortOrder: 1,
  },
  {
    id: 'gal-choker-detail',
    title: 'Sculpted Bridal Choker',
    category: 'Necklaces',
    mediaType: 'image',
    mediaUrl: GENERATED_IMAGES.bridalNecklace,
    caption: 'Layered paisley detailing crafted for South Indian silk ensembles.',
    sortOrder: 2,
  },
  {
    id: 'gal-bangles-pair',
    title: 'Carved Floral Bangle Pair',
    category: 'Bangles',
    mediaType: 'image',
    mediaUrl: GENERATED_IMAGES.bangles,
    caption: 'Intricate relief motifs polished for enduring daily and festive gleam.',
    sortOrder: 3,
  },
  {
    id: 'gal-jhumka-macro',
    title: 'Heritage Jhumka Macro',
    category: 'Earrings',
    mediaType: 'image',
    mediaUrl: GENERATED_IMAGES.earrings,
    caption: 'Hand-finished beadwork and articulated gold droplets.',
    sortOrder: 4,
  },
  {
    id: 'gal-brushed-ring',
    title: 'Modern Brushed Band',
    category: 'Rings',
    mediaType: 'image',
    mediaUrl: GENERATED_IMAGES.ring,
    caption: 'Contrasting satin and mirror-polish planes for everyday comfort.',
    sortOrder: 5,
  },
  {
    id: 'gal-mangalsutra-drape',
    title: 'Contemporary Mangalsutra',
    category: 'Craftsmanship',
    mediaType: 'image',
    mediaUrl: GENERATED_IMAGES.mangalsutra,
    caption: 'Fine gold link chain paired with geometric floral filigree.',
    sortOrder: 6,
  },
];
