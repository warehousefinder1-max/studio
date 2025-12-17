'use client';
import { useMemo } from 'react';
import type { Deal } from '@/lib/types';
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LabelList
} from 'recharts';
import {
  ChartContainer,
} from '@/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';


interface BrokerPerformanceChartProps {
  deals: Deal[];
}

export function BrokerPerformanceChart({ deals }: BrokerPerformanceChartProps) {
  const { totalPipelineData, concludedDealsData, lostDealsData, totalPipelineValue, totalConcludedValue, totalLostDeals } = useMemo(() => {
    const pipelineMap = new Map<string, number>();
    const concludedMap = new Map<string, number>();
    const lostDealsMap = new Map<string, number>();
    const brokerSet = new Set<string>();

    let totalPipeline = 0;
    let totalConcluded = 0;
    let totalLost = 0;

    deals.forEach(deal => {
      brokerSet.add(deal.Broker_Name);
    });

    brokerSet.forEach(broker => {
        pipelineMap.set(broker, 0);
        concludedMap.set(broker, 0);
        lostDealsMap.set(broker, 0);
    });

    deals.forEach(deal => {
      if (deal.Stage !== 'Deal Concluded') {
        const pipelineValue = pipelineMap.get(deal.Broker_Name) || 0;
        pipelineMap.set(deal.Broker_Name, pipelineValue + deal.Est_Commission_ZAR);
        totalPipeline += deal.Est_Commission_ZAR;
      }

      if (deal.Stage === 'Deal Concluded') {
        const concludedValue = concludedMap.get(deal.Broker_Name) || 0;
        concludedMap.set(deal.Broker_Name, concludedValue + deal.Est_Commission_ZAR);
        totalConcluded += deal.Est_Commission_ZAR;
      }

      if (deal.Status.includes('Lost') || deal.Status === 'On hold') {
        const lostCount = lostDealsMap.get(deal.Broker_Name) || 0;
        lostDealsMap.set(deal.Broker_Name, lostCount + 1);
        totalLost += 1;
      }
    });

    const formatCurrencyData = (dataMap: Map<string, number>) => Array.from(dataMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const formatCountData = (dataMap: Map<string, number>) => Array.from(dataMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return {
      totalPipelineData: formatCurrencyData(pipelineMap),
      concludedDealsData: formatCurrencyData(concludedMap),
      lostDealsData: formatCountData(lostDealsMap),
      totalPipelineValue: totalPipeline,
      totalConcludedValue: totalConcluded,
      totalLostDeals: totalLost,
    };
  }, [deals]);

  const chartConfig = {
    value: {
      label: 'Value',
      color: 'hsl(var(--primary))',
    },
    count: {
        label: 'Count',
        color: 'hsl(var(--destructive))',
    }
  };

  const renderCurrencyBarChart = (title: string, description: string, data: {name: string, value: number}[]) => (
    <Card className="w-full">
        <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>
                {description}
            </CardDescription>
        </CardHeader>
        <CardContent>
            <ChartContainer config={chartConfig} className="h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ left: 20, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number"
                    tickFormatter={(value) => `R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(value as number)}`}
                    axisLine={false}
                    tickLine={false}
                />
                <YAxis
                    dataKey="name"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    width={120}
                />
                <Tooltip
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                           return (
                             <div className="p-2 bg-background border rounded-lg shadow-sm">
                               <p className="font-bold">{`${payload[0].payload.name}`}</p>
                               <p className="text-primary">{`Value: R ${new Intl.NumberFormat('en-ZA').format(payload[0].value as number)}`}</p>
                             </div>
                           );
                         }
                         return null;
                    }}
                />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} >
                    <LabelList 
                        dataKey="value" 
                        position="right"
                        offset={10}
                        formatter={(value: number) => `R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(value)}`}
                        className="fill-foreground font-medium"
                    />
                </Bar>
                </BarChart>
            </ResponsiveContainer>
            </ChartContainer>
        </CardContent>
    </Card>
  )

  const renderCountBarChart = (title: string, description: string, data: {name: string, value: number}[]) => (
    <Card className="w-full">
        <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>
                {description}
            </CardDescription>
        </CardHeader>
        <CardContent>
            <ChartContainer config={chartConfig} className="h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ left: 20, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number"
                    tickFormatter={(value) => `${value}`}
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                />
                <YAxis
                    dataKey="name"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    width={120}
                />
                <Tooltip
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                           return (
                             <div className="p-2 bg-background border rounded-lg shadow-sm">
                               <p className="font-bold">{`${payload[0].payload.name}`}</p>
                               <p className="text-destructive">{`Count: ${payload[0].value}`}</p>
                             </div>
                           );
                         }
                         return null;
                    }}
                />
                <Bar dataKey="value" fill="hsl(var(--destructive))" radius={[0, 4, 4, 0]} >
                    <LabelList 
                        dataKey="value" 
                        position="right"
                        offset={10}
                        formatter={(value: number) => `${value}`}
                        className="fill-foreground font-medium"
                    />
                </Bar>
                </BarChart>
            </ResponsiveContainer>
            </ChartContainer>
        </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
        {renderCurrencyBarChart(
            "Broker Pipeline Value", 
            `Total Pipeline Value: R ${new Intl.NumberFormat('en-ZA').format(totalPipelineValue)}`,
            totalPipelineData
        )}
        {renderCurrencyBarChart(
            "Broker Deals Concluded (Invoiced)",
            `Total Concluded Value: R ${new Intl.NumberFormat('en-ZA').format(totalConcludedValue)}`,
            concludedDealsData
        )}
        {renderCountBarChart(
            "Lost & On Hold Deals per Broker",
            `Total Lost & On Hold Deals: ${totalLostDeals}`,
            lostDealsData
        )}
    </div>
  );
}
