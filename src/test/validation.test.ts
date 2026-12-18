import { describe, expect, it } from 'vitest';
import {
  SEARCH_MAX_LENGTH,
  stripControlChars,
  validateBoundedInteger,
  validatePriceFilter,
  validateSearchQuery,
} from '@/src/utils/validation';
import { resolveAppConfig } from '@/src/config/env';

describe('Security & Input Validation', () => {
  it('accepts normal alphanumeric and hyphenated search queries', () => {
    const res = validateSearchQuery('Solid Oak Chair 014');
    expect(res.valid).toBe(true);
    expect(res.value).toBe('Solid Oak Chair 014');
    expect(res.error).toBeNull();
  });

  it('rejects CR, LF, CRLF, NUL, and ASCII control characters in search', () => {
    for (const payload of ['lamp\r\n', 'chair\n', 'desk\r', 'test\u0000id', 'bell\u0007', 'del\u007F']) {
      const res = validateSearchQuery(payload);
      expect(res.valid).toBe(false);
      expect(res.error).toMatch(/control characters|line breaks/i);
    }
    expect(stripControlChars('abc\r\n\u0000def\u007F')).toBe('abcdef');
  });

  it('rejects HTML angle brackets (< and >) to block markup injection payloads', () => {
    for (const payload of ['<script>alert(1)</script>', 'lamp > 50', '<img src=x>']) {
      const res = validateSearchQuery(payload);
      expect(res.valid).toBe(false);
      expect(res.error).toMatch(/angle brackets/i);
    }
  });

  it('enforces search query max length boundary', () => {
    const atLimit = 'a'.repeat(SEARCH_MAX_LENGTH);
    const overLimit = 'a'.repeat(SEARCH_MAX_LENGTH + 1);
    expect(validateSearchQuery(atLimit).valid).toBe(true);
    expect(validateSearchQuery(overLimit).valid).toBe(false);
  });

  it('enforces strict integer bounds on page numbers and record counts', () => {
    expect(validateBoundedInteger('1', 1, 834, 'Page number').valid).toBe(true);
    expect(validateBoundedInteger('0', 1, 834, 'Page number').valid).toBe(false);
    expect(validateBoundedInteger('835', 1, 834, 'Page number').valid).toBe(false);
    expect(validateBoundedInteger('12.5', 1, 834, 'Page number').valid).toBe(false);
    expect(validateBoundedInteger('1\n2', 1, 834, 'Page number').valid).toBe(false);
  });

  it('enforces price filter bounds and rejects min > max', () => {
    expect(validatePriceFilter('100', '500')).toEqual({
      valid: true,
      value: { min: 100, max: 500 },
      error: null,
    });
    expect(validatePriceFilter('600', '200').valid).toBe(false);
    expect(validatePriceFilter('-10', '200').valid).toBe(false);
    expect(validatePriceFilter('0', '100001').valid).toBe(false);
    expect(validatePriceFilter('<script>', '200').valid).toBe(false);
  });

  it('clamps and sanitizes externalized environment config safely', () => {
    const cfg = resolveAppConfig({
      VITE_APP_NAME: 'Klara\r\n<script>Goods',
      VITE_RECORD_COUNT: '9999999',
      VITE_PAGE_SIZE: '200',
      VITE_MAX_PAGE_SIZE: '48',
    });
    expect(cfg.appName).toBe('KlarascriptGoods');
    expect(cfg.recordCount).toBe(20000);
    expect(cfg.maxPageSize).toBe(48);
    expect(cfg.defaultPageSize).toBe(24);
  });
});
