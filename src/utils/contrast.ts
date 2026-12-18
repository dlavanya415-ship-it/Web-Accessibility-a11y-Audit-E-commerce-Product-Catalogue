export interface ContrastPair {
  id: string;
  label: string;
  foreground: string;
  background: string;
  requiredRatio: number;
  usage: string;
}

export interface ContrastAuditResult extends ContrastPair {
  ratio: number;
  passes: boolean;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
}

function channelLuminance(channel255: number): number {
  const srgb = channel255 / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export const PALETTE_AUDIT_PAIRS: ContrastPair[] = [
  {
    id: 'primary-ink-canvas',
    label: 'Primary Ink on Warm Alabaster Canvas',
    foreground: '#111827',
    background: '#FAF9F6',
    requiredRatio: 4.5,
    usage: 'Headings, product names, primary prices',
  },
  {
    id: 'secondary-ink-canvas',
    label: 'Secondary Ink on Warm Alabaster Canvas',
    foreground: '#4B5563',
    background: '#FAF9F6',
    requiredRatio: 4.5,
    usage: 'Metadata, category descriptors, helper text',
  },
  {
    id: 'primary-ink-surface',
    label: 'Primary Ink on White Product Surface',
    foreground: '#111827',
    background: '#FFFFFF',
    requiredRatio: 4.5,
    usage: 'Card titles, dialog headers, table cells',
  },
  {
    id: 'secondary-ink-surface',
    label: 'Secondary Ink on White Product Surface',
    foreground: '#4B5563',
    background: '#FFFFFF',
    requiredRatio: 4.5,
    usage: 'SKUs, dimensions, muted labels',
  },
  {
    id: 'cobalt-accent-surface',
    label: 'Cobalt Focus / Link Accent on White Surface',
    foreground: '#1D4ED8',
    background: '#FFFFFF',
    requiredRatio: 4.5,
    usage: 'Interactive links, active focus rings, indicators',
  },
  {
    id: 'white-on-obsidian',
    label: 'White Text on Obsidian Primary Button',
    foreground: '#FFFFFF',
    background: '#111827',
    requiredRatio: 4.5,
    usage: 'Primary CTA buttons, active category tab',
  },
  {
    id: 'white-on-cobalt',
    label: 'White Text on Cobalt Action Button',
    foreground: '#FFFFFF',
    background: '#1D4ED8',
    requiredRatio: 4.5,
    usage: 'Checkout CTA, active pagination button',
  },
  {
    id: 'error-ink-banner',
    label: 'Alert Text on Validation Error Surface',
    foreground: '#991B1B',
    background: '#FEF2F2',
    requiredRatio: 4.5,
    usage: 'role="alert" validation banners and input errors',
  },
];

export function runContrastAudit(pairs: ContrastPair[] = PALETTE_AUDIT_PAIRS): ContrastAuditResult[] {
  return pairs.map((pair) => {
    const ratio = contrastRatio(pair.foreground, pair.background);
    return {
      ...pair,
      ratio,
      passes: ratio >= pair.requiredRatio,
    };
  });
}
