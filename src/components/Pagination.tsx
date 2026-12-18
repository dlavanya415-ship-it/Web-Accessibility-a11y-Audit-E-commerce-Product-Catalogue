import { useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { validateBoundedInteger } from '@/src/utils/validation';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  maxPageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  pageSize,
  maxPageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const [jumpInput, setJumpInput] = useState(String(currentPage));
  const [jumpError, setJumpError] = useState<string | null>(null);

  const pageSizeOptions = [12, 24, 48, 96].filter((size) => size <= maxPageSize);
  if (!pageSizeOptions.includes(pageSize)) {
    pageSizeOptions.push(pageSize);
    pageSizeOptions.sort((a, b) => a - b);
  }

  const handleJumpSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateBoundedInteger(jumpInput, 1, totalPages, 'Page number');
    if (!validation.valid) {
      setJumpError(validation.error);
      return;
    }
    setJumpError(null);
    onPageChange(validation.value);
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      const next = currentPage - 1;
      setJumpError(null);
      setJumpInput(String(next));
      onPageChange(next);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      const next = currentPage + 1;
      setJumpError(null);
      setJumpInput(String(next));
      onPageChange(next);
    }
  };

  return (
    <nav
      aria-label="Catalogue pagination"
      className="mt-10 pt-6 border-t border-[#E5E7EB] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handlePrevious}
          disabled={currentPage <= 1}
          aria-label="Go to previous page"
          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 border border-[#D1D5DB] bg-white text-[#111827] text-sm font-medium rounded-md hover:bg-[#F9FAFB] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Previous</span>
        </button>

        <span className="text-sm font-medium text-[#111827] tabular-nums px-2">
          Page {currentPage.toLocaleString()} of {totalPages.toLocaleString()}
        </span>

        <button
          type="button"
          onClick={handleNext}
          disabled={currentPage >= totalPages}
          aria-label="Go to next page"
          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 border border-[#D1D5DB] bg-white text-[#111827] text-sm font-medium rounded-md hover:bg-[#F9FAFB] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex items-center gap-2">
          <label htmlFor="page-size-select" className="text-sm font-medium text-[#374151]">
            Items per page
          </label>
          <select
            id="page-size-select"
            value={pageSize}
            onChange={(e) => {
              const parsed = validateBoundedInteger(
                e.target.value,
                1,
                maxPageSize,
                'Items per page'
              );
              if (parsed.valid) {
                onPageSizeChange(parsed.value);
              }
            }}
            className="min-h-[44px] px-3 py-2 border border-[#9CA3AF] bg-white text-[#111827] text-sm rounded-md tabular-nums"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleJumpSubmit} noValidate className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <label htmlFor="jump-page-input" className="text-sm font-medium text-[#374151]">
              Go to page
            </label>
            <input
              id="jump-page-input"
              type="text"
              inputMode="numeric"
              value={jumpInput}
              onChange={(e) => {
                setJumpInput(e.target.value);
                if (jumpError) setJumpError(null);
              }}
              aria-invalid={jumpError ? 'true' : 'false'}
              aria-describedby={jumpError ? 'jump-page-error' : undefined}
              className="w-24 min-h-[44px] px-3 py-2 border border-[#9CA3AF] bg-white text-[#111827] text-sm rounded-md tabular-nums"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 bg-[#1D4ED8] text-white text-sm font-medium rounded-md hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              Go
            </button>
          </div>
          {jumpError && (
            <p
              id="jump-page-error"
              role="alert"
              className="text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded px-2.5 py-1.5"
            >
              {jumpError}
            </p>
          )}
        </form>
      </div>
    </nav>
  );
}
