import { useI18n } from '../lib/i18n/index.js';
import { Card } from './Card.js';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from './Chart.js';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import type { DomainState } from '../lib/queries.js';

/** Unit-interval double → 55, clamped the way MasteryCard clamps. */
function percent(value: number): number {
  return Math.round(Math.min(Math.max(value, 0), 1) * 100);
}

/**
 * Chart colours bind to the shadcn `--chart-*` tokens (mapped in tokens.css
 * onto MASTER.md's own palette) rather than hex literals, so the bars follow
 * the light-theme switch without a second definition here.
 */
function buildChartConfig(labels: { readonly mastery: string; readonly confidence: string }): ChartConfig {
  return {
    mastery: { label: labels.mastery, color: 'var(--chart-1)' },
    confidence: { label: labels.confidence, color: 'var(--chart-4)' },
  };
}

/**
 * Mastery and confidence per domain, as a grouped bar chart.
 *
 * The numbers are the server's `mastery_projection` and
 * `confidence_projection`, passed through the same clamp MasteryCard uses —
 * this is a second *view* of the canonical record, not a second derivation.
 *
 * The chart is decorative for assistive tech (`role="img"` with a summary in
 * its accessible name): every value it shows already exists as text in the
 * MasteryCards below, so a screen-reader user is given the summary and the
 * full text, never an SVG to decode. The `aria-busy` parent in the page covers
 * the loading frame; the container keeps a fixed height so the layout does not
 * jump when data arrives.
 */
export function MasteryChart({ domains }: { readonly domains: readonly DomainState[] }): React.JSX.Element {
  const { t, label } = useI18n();
  const chartConfig = buildChartConfig({ mastery: t('metric.mastery'), confidence: t('metric.confidence') });
  const data = domains.map((domain) => ({
    name: label('domain', domain.domain_slug),
    mastery: percent(domain.mastery_projection),
    confidence: percent(domain.confidence_projection),
  }));

  const summary = data
    .map((row) => t('chart.summaryRow', { name: row.name, mastery: row.mastery, confidence: row.confidence }))
    .join('; ');

  return (
    <Card>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-heading text-h3 text-foreground">{t('chart.title')}</h3>
        <p className="font-body text-small text-muted-foreground">{t('chart.subtitle')}</p>
      </div>
      <div role="img" aria-label={summary} className="mt-4 h-64 w-full">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={48}
              domain={[0, 100]}
              tick={{ fontSize: 12 }}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            {/* `--chart-4`/`--chart-1` are the *defined* series tokens (warm grey
                for confidence, gold for mastery). `--color-confidence` and
                `--color-mastery` were never declared, so those two bars resolved
                to no colour at all and drew invisible — the same two values the
                legend below is already keyed to. */}
            <Bar dataKey="confidence" fill="var(--chart-4)" radius={[3, 3, 0, 0]} />
            <Bar dataKey="mastery" fill="var(--chart-1)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </div>
      <div className="mt-3 flex flex-wrap gap-4 font-body text-small text-muted-foreground">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-[var(--chart-1)]" />
          {t('metric.mastery')}
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-[var(--chart-4)]" />
          {t('metric.confidence')}
        </span>
      </div>
    </Card>
  );
}
