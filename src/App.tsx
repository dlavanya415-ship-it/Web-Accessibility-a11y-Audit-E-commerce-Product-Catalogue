import { useCallback, useMemo, useRef, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { appConfig } from '@/src/config/env';
import {
  CATEGORIES,
  generateCatalogue,
  queryCatalogue,
  type CategoryFilter,
  type Product,
  type SortOption,
} from '@/src/data/catalogue';
import {
  validatePriceFilter,
  validateSearchQuery,
} from '@/src/utils/validation';
import { Header } from '@/src/components/Header';
import { CategoryTabs } from '@/src/components/CategoryTabs';
import { ProductCard } from '@/src/components/ProductCard';
import { Pagination } from '@/src/components/Pagination';
import { ProductDetailDialog } from '@/src/components/ProductDetailDialog';
import { CartDrawer, type CartItem } from '@/src/components/CartDrawer';
import { AuditMetricsSection } from '@/src/components/AuditMetricsSection';

export default function App() {
  const { products, generationMs, categoryCounts } = useMemo(
    () => generateCatalogue(appConfig.recordCount),
    []
  );

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [rawSearchInput, setRawSearchInput] = useState('');
  const [validatedSearch, setValidatedSearch] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);

  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [validatedPriceRange, setValidatedPriceRange] = useState<{
    min: number | null;
    max: number | null;
  }>({ min: null, max: null });
  const [priceError, setPriceError] = useState<string | null>(null);

  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(appConfig.defaultPageSize);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const lastInspectedTriggerRef = useRef<HTMLElement | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const pageResult = useMemo(
    () =>
      queryCatalogue(
        products,
        {
          category: activeCategory,
          search: validatedSearch,
          minPrice: validatedPriceRange.min,
          maxPrice: validatedPriceRange.max,
          sortBy,
        },
        currentPage,
        pageSize
      ),
    [products, activeCategory, validatedSearch, validatedPriceRange, sortBy, currentPage, pageSize]
  );

  const handleSearchChange = (value: string) => {
    setRawSearchInput(value);
    const result = validateSearchQuery(value);
    if (!result.valid) {
      setSearchError(result.error);
      return;
    }
    setSearchError(null);
    setValidatedSearch(result.value);
    setCurrentPage(1);
  };

  const handlePriceApply = (nextMin: string, nextMax: string) => {
    setMinPriceInput(nextMin);
    setMaxPriceInput(nextMax);
    const result = validatePriceFilter(nextMin, nextMax);
    if (!result.valid) {
      setPriceError(result.error);
      return;
    }
    setPriceError(null);
    setValidatedPriceRange(result.value);
    setCurrentPage(1);
  };

  const handleCategorySelect = useCallback((category: CategoryFilter) => {
    setActiveCategory(category);
    setCurrentPage(1);
  }, []);

  const handleResetFilters = () => {
    setActiveCategory('All');
    setRawSearchInput('');
    setValidatedSearch('');
    setSearchError(null);
    setMinPriceInput('');
    setMaxPriceInput('');
    setValidatedPriceRange({ min: null, max: null });
    setPriceError(null);
    setSortBy('featured');
    setCurrentPage(1);
    setLiveAnnouncement('All catalogue filters cleared.');
  };

  const handleAddToBag = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((entry) => entry.product.id === product.id);
      if (existing) {
        return prev.map((entry) =>
          entry.product.id === product.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setLiveAnnouncement(`Added ${product.name} to shopping bag.`);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((entry) =>
          entry.product.id === productId
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((entry) => entry.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleInspectProduct = (product: Product, triggerElement: HTMLElement | null) => {
    lastInspectedTriggerRef.current = triggerElement;
    setSelectedProduct(product);
  };

  const handleCloseProductDialog = useCallback(() => {
    setSelectedProduct(null);
    lastInspectedTriggerRef.current?.focus();
  }, []);

  const totalBagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const resultSummaryText =
    pageResult.totalItems === 0
      ? `No products matched your filters in ${activeCategory}.`
      : `Showing ${pageResult.startItem.toLocaleString()} to ${pageResult.endItem.toLocaleString()} of ${pageResult.totalItems.toLocaleString()} products in ${activeCategory}.`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#111827]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header
        appName={appConfig.appName}
        cartCount={totalBagCount}
        isCartOpen={isCartOpen}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {/* Storefront Hero */}
        <section
          aria-labelledby="hero-heading"
          className="border-b border-[#E5E7EB] bg-white"
        >
          <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#4B5563] tracking-wide">
                Architectural Collection
                <span aria-hidden="true" className="mx-2">
                  ·
                </span>
                WCAG 2.1 AA Audited Catalogue
              </p>
              <h1
                id="hero-heading"
                className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111827] text-balance leading-[1.12]"
              >
                Precision furniture, lighting, and hardware at full scale.
              </h1>
              <p className="mt-5 text-base text-[#4B5563] max-w-xl leading-relaxed">
                Browse{' '}
                <span className="font-semibold text-[#111827] tabular-nums">
                  {products.length.toLocaleString()}
                </span>{' '}
                individually indexed architectural specifications with full keyboard navigation, verified contrast ratios, and instant client-side pagination.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#catalogue-section"
                  className="min-h-[44px] inline-flex items-center px-6 py-2.5 bg-[#111827] text-white text-sm font-medium rounded-md hover:bg-[#1F2937] transition-colors"
                >
                  Browse Catalogue
                </a>
                <a
                  href="#performance-metrics"
                  className="min-h-[44px] inline-flex items-center px-5 py-2.5 border border-[#D1D5DB] bg-white text-[#111827] text-sm font-medium rounded-md hover:bg-[#F9FAFB] transition-colors"
                >
                  Inspect Audit Metrics
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/9] lg:h-full w-full rounded-lg overflow-hidden bg-[#EFECE6] border border-[#E5E7EB]">
                <img
                  src="/src/assets/images/hero_architectural_studio_1797574432012.jpg"
                  alt="Minimalist Scandinavian showroom displaying a sculpted solid oak lounge chair, brushed aluminum studio monitor, and brass pendant light"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Main Catalogue Section */}
        <section
          id="catalogue-section"
          aria-labelledby="catalogue-heading"
          className="max-w-[1280px] mx-auto px-6 lg:px-8 py-12"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 id="catalogue-heading" className="text-2xl font-semibold text-[#111827]">
                Product Catalogue
              </h2>
              <p className="mt-1 text-sm text-[#4B5563]">
                Use ArrowLeft, ArrowRight, Home, or End keys to move between category tabs.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="min-h-[44px] px-4 py-2 border border-[#D1D5DB] bg-white text-[#111827] text-sm font-medium rounded-md hover:bg-[#F9FAFB] self-start md:self-auto cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>

          <div className="mt-6">
            <CategoryTabs
              categories={CATEGORIES}
              activeCategory={activeCategory}
              categoryCounts={categoryCounts}
              onSelectCategory={handleCategorySelect}
            />
          </div>

          {/* Search & Filter Controls */}
          <div className="mt-6 bg-white border border-[#E5E7EB] rounded-lg p-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-5">
                <label
                  htmlFor="catalogue-search"
                  className="block text-sm font-medium text-[#111827]"
                >
                  Search products, materials, or SKU
                </label>
                <div className="mt-1.5 relative">
                  <Search
                    className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="catalogue-search"
                    type="text"
                    value={rawSearchInput}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="e.g., Oak Chair, Brass, KLR-00012"
                    aria-invalid={searchError ? 'true' : 'false'}
                    aria-describedby={
                      searchError ? 'search-hint search-error' : 'search-hint'
                    }
                    className="w-full min-h-[44px] pl-10 pr-3 py-2 border border-[#9CA3AF] bg-white text-[#111827] text-sm rounded-md"
                  />
                </div>
                <p id="search-hint" className="mt-1 text-xs text-[#4B5563]">
                  Plain text only (max 80 characters; HTML angle brackets and control characters rejected).
                </p>
                {searchError && (
                  <p
                    id="search-error"
                    role="alert"
                    className="mt-2 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded px-3 py-2"
                  >
                    {searchError}
                  </p>
                )}
              </div>

              <div className="md:col-span-4">
                <fieldset>
                  <legend className="text-sm font-medium text-[#111827] flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#4B5563]" aria-hidden="true" />
                    <span>Price range (USD)</span>
                  </legend>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="min-price-input" className="sr-only">
                        Minimum price
                      </label>
                      <input
                        id="min-price-input"
                        type="text"
                        inputMode="numeric"
                        value={minPriceInput}
                        onChange={(e) => handlePriceApply(e.target.value, maxPriceInput)}
                        placeholder="Min ($)"
                        aria-invalid={priceError ? 'true' : 'false'}
                        aria-describedby={priceError ? 'price-error' : undefined}
                        className="w-full min-h-[44px] px-3 py-2 border border-[#9CA3AF] bg-white text-[#111827] text-sm rounded-md tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="max-price-input" className="sr-only">
                        Maximum price
                      </label>
                      <input
                        id="max-price-input"
                        type="text"
                        inputMode="numeric"
                        value={maxPriceInput}
                        onChange={(e) => handlePriceApply(minPriceInput, e.target.value)}
                        placeholder="Max ($)"
                        aria-invalid={priceError ? 'true' : 'false'}
                        aria-describedby={priceError ? 'price-error' : undefined}
                        className="w-full min-h-[44px] px-3 py-2 border border-[#9CA3AF] bg-white text-[#111827] text-sm rounded-md tabular-nums"
                      />
                    </div>
                  </div>
                  {priceError && (
                    <p
                      id="price-error"
                      role="alert"
                      className="mt-2 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded px-3 py-2"
                    >
                      {priceError}
                    </p>
                  )}
                </fieldset>
              </div>

              <div className="md:col-span-3">
                <label htmlFor="sort-select" className="block text-sm font-medium text-[#111827]">
                  Sort order
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as SortOption);
                    setCurrentPage(1);
                  }}
                  className="mt-1.5 w-full min-h-[44px] px-3 py-2 border border-[#9CA3AF] bg-white text-[#111827] text-sm rounded-md"
                >
                  <option value="featured">Catalogue Order</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Live announcement bar for screen readers and sighted summary */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p aria-live="polite" className="text-sm font-medium text-[#111827] tabular-nums">
              {resultSummaryText}
            </p>
            <p className="text-xs font-mono text-[#4B5563] tabular-nums">
              Query {pageResult.filterMs.toFixed(2)} ms · Page slice {pageResult.paginationMs.toFixed(2)} ms
            </p>
          </div>

          {/* Screen-reader-only announcement for cart updates & resets */}
          <div aria-live="polite" className="sr-only">
            {liveAnnouncement}
          </div>

          {/* Tabpanel holding Product Grid */}
          <div
            id="catalogue-panel"
            role="tabpanel"
            aria-labelledby={`tab-${activeCategory.toLowerCase()}`}
            className="mt-6"
          >
            {pageResult.items.length === 0 ? (
              <div className="bg-white border border-[#E5E7EB] rounded-lg p-12 text-center">
                <h3 className="text-lg font-semibold text-[#111827]">No matching products</h3>
                <p className="mt-2 text-sm text-[#4B5563]">
                  Try widening your price bounds, selecting All categories, or clearing your search query.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 min-h-[44px] px-5 py-2.5 bg-[#111827] text-white text-sm font-medium rounded-md hover:bg-[#1F2937] cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pageResult.items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onInspect={handleInspectProduct}
                    onAddToBag={handleAddToBag}
                  />
                ))}
              </div>
            )}
          </div>

          <Pagination
            currentPage={pageResult.currentPage}
            totalPages={pageResult.totalPages}
            pageSize={pageSize}
            maxPageSize={appConfig.maxPageSize}
            onPageChange={(nextPage) => setCurrentPage(nextPage)}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setCurrentPage(1);
            }}
          />

          <AuditMetricsSection
            timings={{
              generationMs,
              filterMs: pageResult.filterMs,
              paginationMs: pageResult.paginationMs,
              totalRecords: products.length,
              filteredRecords: pageResult.totalItems,
            }}
          />
        </section>
      </main>

      <footer className="bg-white border-t border-[#E5E7EB] mt-16">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#4B5563]">
          <p className="font-medium text-[#111827]">{appConfig.appName}</p>
          <p>
            WCAG 2.1 AA Compliant Storefront · {products.length.toLocaleString()} Indexed Records
          </p>
        </div>
      </footer>

      <ProductDetailDialog
        product={selectedProduct}
        onClose={handleCloseProductDialog}
        onAddToBag={handleAddToBag}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
