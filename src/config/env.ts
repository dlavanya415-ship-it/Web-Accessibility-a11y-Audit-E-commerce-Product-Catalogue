import {
  MAX_PAGE_SIZE,
  MAX_RECORD_COUNT,
  MIN_PAGE_SIZE,
  MIN_RECORD_COUNT,
  sanitizeBoundedLabel,
  validateBoundedInteger,
} from '@/src/utils/validation';

export interface AppConfig {
  appName: string;
  recordCount: number;
  defaultPageSize: number;
  maxPageSize: number;
}

export interface EnvInput {
  VITE_APP_NAME?: string;
  VITE_RECORD_COUNT?: string;
  VITE_PAGE_SIZE?: string;
  VITE_MAX_PAGE_SIZE?: string;
}

const DEFAULT_APP_NAME = 'Klara Architectural Goods';
const DEFAULT_RECORD_COUNT = 20000;
const DEFAULT_PAGE_SIZE = 24;
const DEFAULT_MAX_PAGE_SIZE = 96;

export function resolveAppConfig(env: EnvInput): AppConfig {
  const appName = sanitizeBoundedLabel(env.VITE_APP_NAME, DEFAULT_APP_NAME, 64);

  const maxPageSizeResult = env.VITE_MAX_PAGE_SIZE
    ? validateBoundedInteger(
        env.VITE_MAX_PAGE_SIZE,
        MIN_PAGE_SIZE,
        MAX_PAGE_SIZE,
        'Max page size'
      )
    : { valid: true, value: DEFAULT_MAX_PAGE_SIZE, error: null };
  const maxPageSize = maxPageSizeResult.valid
    ? maxPageSizeResult.value
    : DEFAULT_MAX_PAGE_SIZE;

  const pageSizeResult = env.VITE_PAGE_SIZE
    ? validateBoundedInteger(env.VITE_PAGE_SIZE, MIN_PAGE_SIZE, maxPageSize, 'Page size')
    : { valid: true, value: Math.min(DEFAULT_PAGE_SIZE, maxPageSize), error: null };
  const defaultPageSize = pageSizeResult.valid
    ? pageSizeResult.value
    : Math.min(DEFAULT_PAGE_SIZE, maxPageSize);

  const recordCountResult = env.VITE_RECORD_COUNT
    ? validateBoundedInteger(
        env.VITE_RECORD_COUNT,
        MIN_RECORD_COUNT,
        MAX_RECORD_COUNT,
        'Record count'
      )
    : { valid: true, value: DEFAULT_RECORD_COUNT, error: null };
  const recordCount = recordCountResult.valid
    ? recordCountResult.value
    : DEFAULT_RECORD_COUNT;

  return {
    appName,
    recordCount,
    defaultPageSize,
    maxPageSize,
  };
}

export const appConfig: AppConfig = resolveAppConfig({
  VITE_APP_NAME: import.meta.env?.VITE_APP_NAME,
  VITE_RECORD_COUNT: import.meta.env?.VITE_RECORD_COUNT,
  VITE_PAGE_SIZE: import.meta.env?.VITE_PAGE_SIZE,
  VITE_MAX_PAGE_SIZE: import.meta.env?.VITE_MAX_PAGE_SIZE,
});
