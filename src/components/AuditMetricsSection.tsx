import type { CatalogueTimings } from '@/src/data/catalogue';
import { runContrastAudit } from '@/src/utils/contrast';

interface AuditMetricsSectionProps {
  timings: CatalogueTimings;
}

export function AuditMetricsSection({ timings }: AuditMetricsSectionProps) {
  const contrastResults = runContrastAudit();

  return (
    <section
      id="performance-metrics"
      aria-labelledby="performance-heading"
      className="mt-16 pt-12 border-t border-[#E5E7EB]"
    >
      <div className="max-w-3xl">
        <h2 id="performance-heading" className="text-2xl font-semibold text-[#111827]">
          Scale Timing &amp; Accessibility Verification
        </h2>
        <p className="mt-2 text-base text-[#4B5563]">
          Live client-side execution measurements via <code className="font-mono text-sm">performance.now()</code> across{' '}
          <span className="tabular-nums font-medium text-[#111827]">
            {timings.totalRecords.toLocaleString()}
          </span>{' '}
          catalogue records, alongside programmatic WCAG 2.1 AA color contrast ratios.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-lg p-5">
          <p className="text-xs font-medium text-[#4B5563]">Total Indexed Records</p>
          <p className="mt-2 text-2xl font-semibold text-[#111827] tabular-nums">
            {timings.totalRecords.toLocaleString()}
          </p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-lg p-5">
          <p className="text-xs font-medium text-[#4B5563]">Catalogue Generation</p>
          <p className="mt-2 text-2xl font-semibold text-[#111827] tabular-nums">
            {timings.generationMs.toFixed(2)} ms
          </p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-lg p-5">
          <p className="text-xs font-medium text-[#4B5563]">Filter &amp; Sort Pass</p>
          <p className="mt-2 text-2xl font-semibold text-[#111827] tabular-nums">
            {timings.filterMs.toFixed(2)} ms
          </p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-lg p-5">
          <p className="text-xs font-medium text-[#4B5563]">Pagination Slice</p>
          <p className="mt-2 text-2xl font-semibold text-[#111827] tabular-nums">
            {timings.paginationMs.toFixed(2)} ms
          </p>
        </div>
      </div>

      <div id="contrast-audit" className="mt-12">
        <h3 className="text-xl font-semibold text-[#111827]">
          Verified WCAG 2.1 AA Color Contrast Matrix
        </h3>
        <p className="mt-1 text-sm text-[#4B5563]">
          Every foreground and background color pairing is calculated dynamically and enforced to meet or exceed 4.5:1.
        </p>

        <div className="mt-4 overflow-x-auto bg-white border border-[#E5E7EB] rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[#111827]">
                <th scope="col" className="py-3 px-4 font-semibold">
                  Color Pair
                </th>
                <th scope="col" className="py-3 px-4 font-semibold">
                  Foreground / Background
                </th>
                <th scope="col" className="py-3 px-4 font-semibold">
                  Usage
                </th>
                <th scope="col" className="py-3 px-4 font-semibold text-right">
                  Ratio
                </th>
                <th scope="col" className="py-3 px-4 font-semibold text-right">
                  WCAG AA
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {contrastResults.map((pair) => (
                <tr key={pair.id} className="text-[#111827]">
                  <td className="py-3 px-4 font-medium">{pair.label}</td>
                  <td className="py-3 px-4 font-mono text-xs text-[#374151]">
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="inline-block w-3.5 h-3.5 rounded border border-[#D1D5DB]"
                        style={{ backgroundColor: pair.foreground }}
                      />
                      {pair.foreground}
                      <span aria-hidden="true">/</span>
                      <span
                        aria-hidden="true"
                        className="inline-block w-3.5 h-3.5 rounded border border-[#D1D5DB]"
                        style={{ backgroundColor: pair.background }}
                      />
                      {pair.background}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#4B5563]">{pair.usage}</td>
                  <td className="py-3 px-4 font-mono text-right tabular-nums">
                    {pair.ratio.toFixed(2)}:1
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-[#111827]">
                    {pair.passes ? 'Pass (>= 4.5:1)' : 'Fail'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
