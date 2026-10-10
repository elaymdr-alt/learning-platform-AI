import { render, screen } from '@testing-library/react';
import * as RechartsPrimitive from 'recharts';
import { describe, expect, it } from 'vitest';

import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, useChart } from './Chart.js';

const CONFIG: ChartConfig = {
  mastery: { label: 'Mastery', color: 'var(--chart-1)' },
  confidence: { label: 'Confidence', color: 'var(--chart-2)' },
};

const DATA = [
  { domain: 'Problem solving', mastery: 55, confidence: 30 },
  { domain: 'Communication', mastery: 72, confidence: 61 },
];

/** Reads the config back out of context, the way a custom tooltip or legend does. */
function ConfigProbe() {
  const { config } = useChart();
  return <p>series: {Object.keys(config).join(', ')}</p>;
}

describe('ChartContainer', () => {
  it('renders the chart with its own dimension in a zero-width test DOM', () => {
    const { container } = render(
      <ChartContainer config={CONFIG} width={320} height={200}>
        <RechartsPrimitive.BarChart data={DATA}>
          <RechartsPrimitive.XAxis dataKey="domain" />
          <RechartsPrimitive.YAxis />
          <RechartsPrimitive.Bar dataKey="mastery" />
        </RechartsPrimitive.BarChart>
      </ChartContainer>,
    );

    // `initialDimension` is what makes this renderable under jsdom, where
    // `ResizeObserver` never fires and the container measures 0×0. Without it the
    // chart silently draws nothing and a real regression would look like a pass.
    const shell = container.querySelector('[data-slot="chart"]');
    expect(shell).not.toBeNull();
    expect(shell?.querySelector('svg')).not.toBeNull();
    expect(screen.getByText('Problem solving')).toBeInTheDocument();
  });

  it('exposes the config to descendants through context', () => {
    render(
      <ChartContainer config={CONFIG} width={320} height={200}>
        <ConfigProbe />
      </ChartContainer>,
    );

    expect(screen.getByText('series: mastery, confidence')).toBeInTheDocument();
  });

  it('names the chart after the id prop so gradients can reference it', () => {
    const { container } = render(
      <ChartContainer id="mastery" config={CONFIG}>
        <ConfigProbe />
      </ChartContainer>,
    );

    // Recharts gradients are addressed by this id (`url(#chart-mastery)`), so a
    // silently dropped `id` means bars render with no fill rather than erroring.
    expect(container.querySelector('[data-chart="chart-mastery"]')).not.toBeNull();
  });

  it('still renders when no id is given', () => {
    const { container } = render(
      <ChartContainer config={CONFIG}>
        <ConfigProbe />
      </ChartContainer>,
    );

    // The fallback must still be a valid, collision-free id — React's `useId`
    // emits colons, which are illegal in a `url(#…)` reference.
    const chartId = container.querySelector('[data-chart]')?.getAttribute('data-chart') ?? '';
    expect(chartId).toMatch(/^chart-[A-Za-z0-9_-]+$/);
    expect(container.querySelector('[data-chart]')).not.toBeNull();
  });

  it('refuses to read the config outside a ChartContainer', () => {
    // A missing provider would otherwise surface as `undefined.label` deep
    // inside recharts, which is far harder to trace back to its cause.
    expect(() => render(<ConfigProbe />)).toThrow('useChart must be used within a <ChartContainer />');
  });
});

describe('Chart re-exports', () => {
  it('re-exports recharts’ own tooltip and legend components', () => {
    // `ChartTooltip` and `ChartTooltipContent` are handed to recharts as the
    // `content` prop and must be recharts' implementations — a hand-rolled
    // wrapper would receive the props recharts passes and render nothing.
    expect(ChartTooltip).toBe(RechartsPrimitive.Tooltip);
    expect(ChartTooltipContent).toBe(RechartsPrimitive.DefaultTooltipContent);
    expect(ChartLegend).toBe(RechartsPrimitive.Legend);
    expect(ChartLegendContent).toBe(RechartsPrimitive.DefaultLegendContent);
  });
});
