import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from '@/src/App';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { runContrastAudit } from '@/src/utils/contrast';
import { getNextTabIndex, getRovingTabIndex } from '@/src/utils/keyboardNav';

describe('WCAG 2.1 AA Accessibility & Keyboard Navigation', () => {
  it('computes roving tabIndex and ArrowLeft/ArrowRight/Home/End navigation correctly', () => {
    expect(getRovingTabIndex(0, 0)).toBe(0);
    expect(getRovingTabIndex(1, 0)).toBe(-1);

    expect(getNextTabIndex(0, 'ArrowRight', 6)).toBe(1);
    expect(getNextTabIndex(5, 'ArrowRight', 6)).toBe(0);
    expect(getNextTabIndex(0, 'ArrowLeft', 6)).toBe(5);
    expect(getNextTabIndex(3, 'Home', 6)).toBe(0);
    expect(getNextTabIndex(2, 'End', 6)).toBe(5);
    expect(getNextTabIndex(2, 'Enter', 6)).toBeNull();
  });

  it('verifies all palette color pairs meet >= 4.5:1 WCAG 2.1 AA contrast', () => {
    const audit = runContrastAudit();
    expect(audit.length).toBeGreaterThanOrEqual(8);
    for (const pair of audit) {
      expect(pair.ratio).toBeGreaterThanOrEqual(4.5);
      expect(pair.passes).toBe(true);
    }
  });

  it('renders semantic landmarks, skip link, aria-live region, and 20,000 records', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /skip to main content/i })).toHaveAttribute(
      'href',
      '#main-content'
    );

    expect(screen.getByText(/Showing 1 to 24 of 20,000 products in All/i)).toHaveAttribute(
      'aria-live',
      'polite'
    );
  });

  it('supports keyboard roving-tabindex navigation across category tabs', () => {
    render(<App />);

    const allTab = screen.getByRole('tab', { name: /All/i });
    const lightingTab = screen.getByRole('tab', { name: /Lighting/i });
    const hardwareTab = screen.getByRole('tab', { name: /Hardware/i });

    expect(allTab).toHaveAttribute('aria-selected', 'true');
    expect(allTab).toHaveAttribute('tabindex', '0');
    expect(lightingTab).toHaveAttribute('tabindex', '-1');

    allTab.focus();
    fireEvent.keyDown(allTab, { key: 'ArrowRight' });

    expect(lightingTab).toHaveAttribute('aria-selected', 'true');
    expect(lightingTab).toHaveAttribute('tabindex', '0');
    expect(allTab).toHaveAttribute('tabindex', '-1');
    expect(document.activeElement).toBe(lightingTab);

    fireEvent.keyDown(lightingTab, { key: 'End' });
    expect(hardwareTab).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(hardwareTab);

    fireEvent.keyDown(hardwareTab, { key: 'Home' });
    expect(allTab).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(allTab);
  });

  it('shows accessible role="alert" and aria-invalid on unsafe search input and out-of-range page jumps', () => {
    render(<App />);

    const searchInput = screen.getByLabelText(/search products, materials, or sku/i);
    fireEvent.change(searchInput, { target: { value: '<script>alert(1)</script>' } });

    expect(searchInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(/angle brackets/i);

    const jumpInput = screen.getByLabelText(/go to page/i);
    fireEvent.change(jumpInput, { target: { value: '99999' } });
    fireEvent.submit(jumpInput.closest('form')!);

    expect(jumpInput).toHaveAttribute('aria-invalid', 'true');
    const alerts = screen.getAllByRole('alert');
    expect(alerts.some((el) => /between 1 and/i.test(el.textContent ?? ''))).toBe(true);
  });

  it('renders ErrorBoundary fallback safely without exposing stack traces', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    function BrokenComponent(): never {
      throw new Error('SENSITIVE_INTERNAL_DB_TRACE');
    }

    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/something went wrong displaying the catalogue/i);
    expect(alert.textContent).not.toContain('SENSITIVE_INTERNAL_DB_TRACE');

    consoleSpy.mockRestore();
  });
});
