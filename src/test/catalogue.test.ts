import { describe, expect, it } from 'vitest';
import { generateCatalogue, queryCatalogue } from '@/src/data/catalogue';

describe('20,000-Record Catalogue Scale & Benchmark Tests', () => {
  it('generates 20,000 deterministic records cleanly within latency budget', () => {
    const { products, generationMs, categoryCounts } = generateCatalogue(20000);

    expect(products).toHaveLength(20000);
    expect(generationMs).toBeGreaterThanOrEqual(0);
    expect(generationMs).toBeLessThan(1500);

    const sumCategories =
      categoryCounts.Lighting +
      categoryCounts.Furniture +
      categoryCounts.Audio +
      categoryCounts.Ceramics +
      categoryCounts.Hardware;
    expect(sumCategories).toBe(20000);
    expect(products[0].id).toBe('KLR-00001');
    expect(products[19999].id).toBe('KLR-20000');
  });

  it('filters by category, search, price, and paginates 20,000 records accurately', () => {
    const { products } = generateCatalogue(20000);

    const result = queryCatalogue(
      products,
      {
        category: 'Lighting',
        search: 'brass',
        minPrice: 200,
        maxPrice: 700,
        sortBy: 'price-asc',
      },
      1,
      24
    );

    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.length).toBeLessThanOrEqual(24);
    expect(result.filterMs).toBeLessThan(1000);
    expect(result.paginationMs).toBeLessThan(200);

    for (let i = 0; i < result.items.length; i++) {
      const item = result.items[i];
      expect(item.category).toBe('Lighting');
      expect(item.price).toBeGreaterThanOrEqual(200);
      expect(item.price).toBeLessThanOrEqual(700);
      if (i > 0) {
        expect(item.price).toBeGreaterThanOrEqual(result.items[i - 1].price);
      }
    }
  });

  it('handles out-of-range page numbers and zero-match searches gracefully', () => {
    const { products } = generateCatalogue(20000);

    const clampedHigh = queryCatalogue(
      products,
      { category: 'All', search: '', minPrice: null, maxPrice: null, sortBy: 'featured' },
      99999,
      24
    );
    expect(clampedHigh.currentPage).toBe(clampedHigh.totalPages);
    expect(clampedHigh.endItem).toBe(20000);

    const empty = queryCatalogue(
      products,
      {
        category: 'All',
        search: 'nonexistent_xyz_product_999',
        minPrice: null,
        maxPrice: null,
        sortBy: 'featured',
      },
      1,
      24
    );
    expect(empty.totalItems).toBe(0);
    expect(empty.items).toHaveLength(0);
    expect(empty.totalPages).toBe(1);
    expect(empty.startItem).toBe(0);
    expect(empty.endItem).toBe(0);
  });
});
