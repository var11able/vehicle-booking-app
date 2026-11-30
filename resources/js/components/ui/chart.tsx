import * as React from 'react';
import * as RechartsPrimitive from 'recharts';

import { cn } from '@/lib/utils';

export type ChartConfig = Record<string, { label?: React.ReactNode; color?: string }>;

const ChartContext = React.createContext<{ config: ChartConfig } | null>(null);

function useChart() {
    const context = React.useContext(ChartContext);
    if (!context) {
        throw new Error('useChart must be used within a <ChartContainer />');
    }
    return context;
}

function ChartContainer({
    id,
    className,
    children,
    config,
    ...props
}: React.ComponentProps<'div'> & {
    config: ChartConfig;
    children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>['children'];
}) {
    const uniqueId = React.useId();
    const chartId = `chart-${id || uniqueId.replace(/:/g, '')}`;

    return (
        <ChartContext.Provider value={{ config }}>
            <div
                data-chart={chartId}
                className={cn(
                    "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border flex aspect-video justify-center text-xs [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden",
                    className,
                )}
                {...props}
            >
                <ChartStyle id={chartId} config={config} />
                <RechartsPrimitive.ResponsiveContainer>{children}</RechartsPrimitive.ResponsiveContainer>
            </div>
        </ChartContext.Provider>
    );
}

function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
    const colors = Object.entries(config).filter(([, item]) => item.color);
    if (!colors.length) {
        return null;
    }

    const css = `[data-chart=${id}] {\n${colors.map(([key, item]) => `  --color-${key}: ${item.color};`).join('\n')}\n}`;

    return <style dangerouslySetInnerHTML={{ __html: css }} />;
}

const ChartTooltip = RechartsPrimitive.Tooltip;

type TooltipItem = {
    name?: string | number;
    value?: string | number;
    dataKey?: string | number;
    color?: string;
    payload?: Record<string, unknown> & { fill?: string };
};

function ChartTooltipContent({
    active,
    payload,
    label,
    hideLabel = false,
    nameKey,
}: {
    active?: boolean;
    payload?: TooltipItem[];
    label?: React.ReactNode;
    hideLabel?: boolean;
    nameKey?: string;
}) {
    const { config } = useChart();

    if (!active || !payload?.length) {
        return null;
    }

    return (
        <div className="border-border/50 bg-background grid min-w-[8rem] items-start gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl">
            {!hideLabel && label && <div className="font-medium">{label}</div>}
            <div className="grid gap-1.5">
                {payload.map((item, index) => {
                    const key = String((nameKey && item.payload?.[nameKey]) ?? item.dataKey ?? item.name ?? 'value');
                    const itemConfig = config[key];
                    const color = item.payload?.fill ?? item.color;

                    return (
                        <div key={index} className="flex w-full items-center gap-2">
                            <div className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: color }} />
                            <div className="flex flex-1 items-center justify-between gap-4 leading-none">
                                <span className="text-muted-foreground">{itemConfig?.label ?? item.name}</span>
                                <span className="text-foreground font-mono font-medium tabular-nums">{item.value?.toLocaleString('id-ID')}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

const ChartLegend = RechartsPrimitive.Legend;

function ChartLegendContent({
    payload,
    nameKey,
    className,
}: {
    payload?: { value?: string; dataKey?: string | number; color?: string; payload?: Record<string, unknown> }[];
    nameKey?: string;
    className?: string;
}) {
    const { config } = useChart();

    if (!payload?.length) {
        return null;
    }

    return (
        <div className={cn('flex flex-wrap items-center justify-center gap-4 pt-3', className)}>
            {payload.map((item) => {
                const key = String((nameKey && item.payload?.[nameKey]) ?? item.dataKey ?? 'value');
                const itemConfig = config[key];

                return (
                    <div key={key} className="flex items-center gap-1.5">
                        <div className="h-2 w-2 shrink-0 rounded-[2px]" style={{ backgroundColor: item.color }} />
                        {itemConfig?.label ?? item.value}
                    </div>
                );
            })}
        </div>
    );
}

export { ChartContainer, ChartLegend, ChartLegendContent, ChartStyle, ChartTooltip, ChartTooltipContent };
