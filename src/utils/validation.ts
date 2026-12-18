export interface ValidationResult<T> {
  valid: boolean;
  value: T;
  error: string | null;
}

export const SEARCH_MAX_LENGTH = 80;
export const MIN_RECORD_COUNT = 1;
export const MAX_RECORD_COUNT = 100000;
export const MIN_PAGE_SIZE = 1;
export const MAX_PAGE_SIZE = 100;
export const MIN_PRICE = 0;
export const MAX_PRICE = 100000;

const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;
const CONTROL_CHAR_GLOBAL_REGEX = /[\u0000-\u001F\u007F]/g;
const ANGLE_BRACKET_REGEX = /[<>]/;

/**
 * Strips CR, LF, and all ASCII control characters (0x00-0x1F, 0x7F).
 */
export function stripControlChars(input: string): string {
  return input.replace(CONTROL_CHAR_GLOBAL_REGEX, '');
}

/**
 * Validates search query strings:
 * - Rejects CR/LF and ASCII control characters
 * - Rejects HTML angle brackets (< or >)
 * - Enforces maximum length
 */
export function validateSearchQuery(raw: string): ValidationResult<string> {
  if (typeof raw !== 'string') {
    return {
      valid: false,
      value: '',
      error: 'Search query must be a text string.',
    };
  }

  if (CONTROL_CHAR_REGEX.test(raw)) {
    return {
      valid: false,
      value: stripControlChars(raw).slice(0, SEARCH_MAX_LENGTH),
      error: 'Search query cannot contain line breaks or control characters.',
    };
  }

  if (ANGLE_BRACKET_REGEX.test(raw)) {
    return {
      valid: false,
      value: raw.replace(/[<>]/g, '').slice(0, SEARCH_MAX_LENGTH),
      error: 'Search query cannot contain HTML angle brackets (< or >).',
    };
  }

  if (raw.length > SEARCH_MAX_LENGTH) {
    return {
      valid: false,
      value: raw.slice(0, SEARCH_MAX_LENGTH),
      error: `Search query must be ${SEARCH_MAX_LENGTH} characters or fewer.`,
    };
  }

  return {
    valid: true,
    value: raw.trim(),
    error: null,
  };
}

/**
 * Validates plain text strings (e.g. externalized app name) against control chars and HTML brackets.
 */
export function sanitizeBoundedLabel(
  raw: string | undefined,
  fallback: string,
  maxLength = 64
): string {
  if (!raw || typeof raw !== 'string') {
    return fallback;
  }
  const cleaned = stripControlChars(raw).replace(/[<>]/g, '').trim();
  if (!cleaned) {
    return fallback;
  }
  return cleaned.slice(0, maxLength);
}

/**
 * Strictly validates an integer string or number within [min, max].
 */
export function validateBoundedInteger(
  raw: string | number,
  min: number,
  max: number,
  fieldLabel: string
): ValidationResult<number> {
  const stringified = typeof raw === 'number' ? String(raw) : raw;

  if (CONTROL_CHAR_REGEX.test(stringified) || ANGLE_BRACKET_REGEX.test(stringified)) {
    return {
      valid: false,
      value: min,
      error: `${fieldLabel} contains unsupported characters.`,
    };
  }

  const trimmed = stringified.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return {
      valid: false,
      value: min,
      error: `${fieldLabel} must be a whole number between ${min} and ${max}.`,
    };
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    return {
      valid: false,
      value: Math.min(max, Math.max(min, Number.isNaN(parsed) ? min : parsed)),
      error: `${fieldLabel} must be between ${min.toLocaleString()} and ${max.toLocaleString()}.`,
    };
  }

  return {
    valid: true,
    value: parsed,
    error: null,
  };
}

/**
 * Validates optional min/max price filter inputs within [0, 100000].
 */
export function validatePriceFilter(
  minRaw: string,
  maxRaw: string
): ValidationResult<{ min: number | null; max: number | null }> {
  const checkSingle = (raw: string, label: string): ValidationResult<number | null> => {
    if (CONTROL_CHAR_REGEX.test(raw) || ANGLE_BRACKET_REGEX.test(raw)) {
      return {
        valid: false,
        value: null,
        error: `${label} contains invalid characters.`,
      };
    }
    const trimmed = raw.trim();
    if (trimmed === '') {
      return { valid: true, value: null, error: null };
    }
    if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
      return {
        valid: false,
        value: null,
        error: `${label} must be a valid non-negative amount.`,
      };
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < MIN_PRICE || parsed > MAX_PRICE) {
      return {
        valid: false,
        value: null,
        error: `${label} must be between $${MIN_PRICE} and $${MAX_PRICE.toLocaleString()}.`,
      };
    }
    return { valid: true, value: parsed, error: null };
  };

  const minRes = checkSingle(minRaw, 'Minimum price');
  if (!minRes.valid) {
    return { valid: false, value: { min: null, max: null }, error: minRes.error };
  }

  const maxRes = checkSingle(maxRaw, 'Maximum price');
  if (!maxRes.valid) {
    return { valid: false, value: { min: null, max: null }, error: maxRes.error };
  }

  if (minRes.value !== null && maxRes.value !== null && minRes.value > maxRes.value) {
    return {
      valid: false,
      value: { min: minRes.value, max: maxRes.value },
      error: 'Minimum price cannot exceed maximum price.',
    };
  }

  return {
    valid: true,
    value: { min: minRes.value, max: maxRes.value },
    error: null,
  };
}
