export type TabKey = 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End';

/**
 * Computes the next tab index for WAI-ARIA Tabs Pattern with roving tabindex.
 * Returns null if the pressed key is not a horizontal tablist navigation key.
 */
export function getNextTabIndex(
  currentIndex: number,
  key: string,
  totalTabs: number
): number | null {
  if (totalTabs <= 0) {
    return null;
  }

  const normalizedCurrent = Math.max(0, Math.min(totalTabs - 1, currentIndex));

  switch (key) {
    case 'ArrowRight':
      return (normalizedCurrent + 1) % totalTabs;
    case 'ArrowLeft':
      return (normalizedCurrent - 1 + totalTabs) % totalTabs;
    case 'Home':
      return 0;
    case 'End':
      return totalTabs - 1;
    default:
      return null;
  }
}

/**
 * Returns 0 for the active/focused tab and -1 for all other tabs (roving tabindex).
 */
export function getRovingTabIndex(index: number, activeIndex: number): 0 | -1 {
  return index === activeIndex ? 0 : -1;
}
