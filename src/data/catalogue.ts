export type ProductCategory =
  | 'Lighting'
  | 'Furniture'
  | 'Audio'
  | 'Ceramics'
  | 'Hardware';

export type CategoryFilter = 'All' | ProductCategory;

export type StockStatus = 'In Stock' | 'Made to Order' | 'Low Stock';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  material: string;
  designer: string;
  price: number;
  rating: number;
  stockStatus: StockStatus;
  stockCount: number;
  imageUrl: string;
  imageAlt: string;
  dimensions: string;
  searchIndex: string;
}

export interface CatalogueQuery {
  category: CategoryFilter;
  search: string;
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: SortOption;
}

export interface CatalogueTimings {
  generationMs: number;
  filterMs: number;
  paginationMs: number;
  totalRecords: number;
  filteredRecords: number;
}

export interface PaginatedResult {
  items: Product[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  startItem: number;
  endItem: number;
  filterMs: number;
  paginationMs: number;
}

export const CATEGORIES: CategoryFilter[] = [
  'All',
  'Lighting',
  'Furniture',
  'Audio',
  'Ceramics',
  'Hardware',
];

const CATEGORY_META: Record<
  ProductCategory,
  {
    imageUrl: string;
    prefixes: string[];
    nouns: string[];
    materials: string[];
    dimensions: string[];
    basePrice: number;
    priceSpread: number;
  }
> = {
  Lighting: {
    imageUrl: '/src/assets/images/product_studio_lamp_1797574431411.jpg',
    prefixes: ['Vester', 'Solis', 'Krono', 'Lumen', 'Nordic', 'Atelier', 'Aalto', 'Tact'],
    nouns: [
      'Articulated Desk Lamp',
      'Architectural Pendant',
      'Cantilever Floor Light',
      'Wall Sconce',
      'Task Beam',
    ],
    materials: [
      'Brushed Brass & Matte Steel',
      'Anodized Obsidian Aluminum',
      'Spun Copper & Opal Glass',
      'Bead-Blasted Bronze',
    ],
    dimensions: ['420 × 180 × 540 mm', '310 × 310 × 260 mm', '240 × 140 × 1350 mm'],
    basePrice: 185,
    priceSpread: 780,
  },
  Furniture: {
    imageUrl: '/src/assets/images/product_oak_chair_1797574431879.jpg',
    prefixes: ['Sorensen', 'Holm', 'Lind', 'Birk', 'Kors', 'Mellem', 'Oslo', 'Fjord'],
    nouns: [
      'Solid Oak Chair',
      'Paper-Cord Lounge',
      'Joinery Dining Bench',
      'Architectural Stool',
      'Timber Side Table',
    ],
    materials: [
      'Kiln-Dried White Oak',
      'Smoked European Ash',
      'Oiled Heartwood Walnut',
      'Natural Paper Cord & Beech',
    ],
    dimensions: ['560 × 510 × 780 mm', '1600 × 400 × 450 mm', '480 × 480 × 460 mm'],
    basePrice: 340,
    priceSpread: 1850,
  },
  Audio: {
    imageUrl: '/src/assets/images/product_audio_monitor_1797574433227.jpg',
    prefixes: ['Monolith', 'Wave', 'Klang', 'Takt', 'Sona', 'Hertz', 'Reference', 'Vektor'],
    nouns: [
      'Studio Monitor',
      'Waveguide Speaker',
      'Nearfield Acoustic Pair',
      'Desktop DAC Amp',
      'Isolation Plinth',
    ],
    materials: [
      'Anodized 6061 Aluminum',
      'Cast Slate Composite',
      'Milled Magnesium Alloy',
      'Damped Birch & Steel',
    ],
    dimensions: ['210 × 245 × 340 mm', '185 × 220 × 295 mm', '290 × 310 × 420 mm'],
    basePrice: 290,
    priceSpread: 1650,
  },
  Ceramics: {
    imageUrl: '/src/assets/images/product_ceramic_carafe_1797574434029.jpg',
    prefixes: ['Keram', 'Silt', 'Basalt', 'Terra', 'Kaolin', 'Kiln', 'Mori', 'Nori'],
    nouns: [
      'Pour-Over Carafe Set',
      'Stoneware Espresso Cup',
      'Fluted Serving Vessel',
      'Matte Tea Pot',
      'Architectural Planter',
    ],
    materials: [
      'Iron-Rich Charcoal Stoneware',
      'Raw Unsealed Travertine Clay',
      'Wood-Ash Glazed Porcelain',
      'High-Fired Basalt Clay',
    ],
    dimensions: ['145 × 145 × 210 mm', '90 × 90 × 85 mm', '280 × 280 × 190 mm'],
    basePrice: 48,
    priceSpread: 260,
  },
  Hardware: {
    imageUrl: '/src/assets/images/product_milled_hardware_1797574442036.jpg',
    prefixes: ['Klara', 'Datum', 'Axis', 'Plumb', 'Milled', 'Form', 'Rivet', 'Latch'],
    nouns: [
      'Door Lever & Backplate',
      'Knurled Cabinet Pull',
      'Flush Pocket Pull',
      'Architectural Coat Hook',
      'Mortise Escutcheon',
    ],
    materials: [
      '316L Brushed Stainless Steel',
      'Unlacquered Solid Brass',
      'PVD Matte Graphite Steel',
      'CNC-Milled Bronze',
    ],
    dimensions: ['220 × 52 × 64 mm', '160 × 24 × 36 mm', '95 × 45 × 12 mm'],
    basePrice: 65,
    priceSpread: 390,
  },
};

const DESIGNERS = [
  'Studio Lindholm',
  'Maren Kjeldsen',
  'Atelier Nord',
  'Henrik Dalgaard',
  'Sora Industrial',
  'Birk & Partners',
];

const CATEGORY_KEYS: ProductCategory[] = [
  'Lighting',
  'Furniture',
  'Audio',
  'Ceramics',
  'Hardware',
];

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

/**
 * Generates deterministic product records at scale (default 20,000) and measures generation time.
 */
export function generateCatalogue(count = 20000): {
  products: Product[];
  generationMs: number;
  categoryCounts: Record<CategoryFilter, number>;
} {
  const start = nowMs();
  const safeCount = Math.max(1, Math.min(100000, Math.floor(count)));
  const products = new Array<Product>(safeCount);
  const categoryCounts: Record<CategoryFilter, number> = {
    All: safeCount,
    Lighting: 0,
    Furniture: 0,
    Audio: 0,
    Ceramics: 0,
    Hardware: 0,
  };

  for (let i = 0; i < safeCount; i++) {
    const category = CATEGORY_KEYS[i % CATEGORY_KEYS.length];
    const meta = CATEGORY_META[category];
    categoryCounts[category]++;

    const prefix = meta.prefixes[(i * 7) % meta.prefixes.length];
    const noun = meta.nouns[(i * 3) % meta.nouns.length];
    const material = meta.materials[(i * 5) % meta.materials.length];
    const designer = DESIGNERS[(i * 11) % DESIGNERS.length];
    const dimensions = meta.dimensions[i % meta.dimensions.length];

    const seriesNum = String((i % 999) + 1).padStart(3, '0');
    const idNum = String(i + 1).padStart(5, '0');
    const id = `KLR-${idNum}`;
    const sku = `${category.slice(0, 3).toUpperCase()}-${seriesNum}-${idNum}`;
    const name = `${prefix} ${noun} ${seriesNum}`;

    // Deterministic price curve
    const hash = ((i + 1) * 2654435761) >>> 0;
    const price = meta.basePrice + (hash % meta.priceSpread);
    const rating = Number((4.2 + ((hash % 9) * 0.1)).toFixed(1));

    const stockRoll = i % 10;
    const stockStatus: StockStatus =
      stockRoll < 6 ? 'In Stock' : stockRoll < 9 ? 'Made to Order' : 'Low Stock';
    const stockCount =
      stockStatus === 'In Stock' ? 12 + (i % 45) : stockStatus === 'Low Stock' ? 1 + (i % 4) : 0;

    const imageAlt = `${name} crafted from ${material} in ${category} collection`;
    const searchIndex = `${name} ${category} ${material} ${designer} ${sku}`.toLowerCase();

    products[i] = {
      id,
      sku,
      name,
      category,
      material,
      designer,
      price,
      rating,
      stockStatus,
      stockCount,
      imageUrl: meta.imageUrl,
      imageAlt,
      dimensions,
      searchIndex,
    };
  }

  const generationMs = Number((nowMs() - start).toFixed(2));
  return { products, generationMs, categoryCounts };
}

/**
 * Filters, sorts, and slices a catalogue page with explicit performance.now() timing.
 */
export function queryCatalogue(
  products: Product[],
  query: CatalogueQuery,
  requestedPage: number,
  pageSize: number
): PaginatedResult {
  const filterStart = nowMs();

  const normalizedSearch = query.search.trim().toLowerCase();
  const hasSearch = normalizedSearch.length > 0;
  const hasCategory = query.category !== 'All';
  const minPrice = query.minPrice;
  const maxPrice = query.maxPrice;

  const filtered: Product[] = [];
  for (let i = 0; i < products.length; i++) {
    const item = products[i];
    if (hasCategory && item.category !== query.category) {
      continue;
    }
    if (minPrice !== null && item.price < minPrice) {
      continue;
    }
    if (maxPrice !== null && item.price > maxPrice) {
      continue;
    }
    if (hasSearch && !item.searchIndex.includes(normalizedSearch)) {
      continue;
    }
    filtered.push(item);
  }

  if (query.sortBy === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (query.sortBy === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (query.sortBy === 'name-asc') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  const filterMs = Number((nowMs() - filterStart).toFixed(2));

  const pageStart = nowMs();
  const safePageSize = Math.max(1, pageSize);
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.max(1, Math.min(totalPages, requestedPage));

  const offset = (currentPage - 1) * safePageSize;
  const items = filtered.slice(offset, offset + safePageSize);
  const startItem = totalItems === 0 ? 0 : offset + 1;
  const endItem = totalItems === 0 ? 0 : offset + items.length;
  const paginationMs = Number((nowMs() - pageStart).toFixed(2));

  return {
    items,
    totalItems,
    totalPages,
    currentPage,
    pageSize: safePageSize,
    startItem,
    endItem,
    filterMs,
    paginationMs,
  };
}
