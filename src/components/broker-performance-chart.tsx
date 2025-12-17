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
  const { totalPipelineData, concludedDealsData, totalPipelineValue, totalConcludedValue } = useMemo(() => {
    const pipelineMap = new Map<string, number>();
    const concludedMap = new Map<string, number>();
    let totalPipeline = 0;
    let totalConcluded = 0;

    deals.forEach(deal => {
      // Ensure all brokers are in both maps, even with 0 value initially
      if (!pipelineMap.has(deal.Broker_Name)) {
        pipelineMap.set(deal.Broker_Name, 0);
      }
      if (!concludedMap.has(deal.Broker_Name)) {
        concludedMap.set(deal.Broker_Name, 0);
      }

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
    });

    const formatData = (dataMap: Map<string, number>) => Array.from(dataMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return { 
      totalPipelineData: formatData(pipelineMap),
      concludedDealsData: formatData(concludedMap),
      totalPipelineValue: totalPipeline,
      totalConcludedValue: totalConcluded
    };
  }, [deals]);

  const chartConfig = {
    value: {
      label: 'Value',
      color: 'hsl(var(--primary))',
    },
  };

  const renderBarChart = (title: string, description: string, data: {name: string, value: number}[]) => (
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

  return (
    <div className="space-y-6">
        {renderBarChart(
            "Broker Pipeline Value", 
            `Total Pipeline Value: R ${new Intl.NumberFormat('en-ZA').format(totalPipelineValue)}`,
            totalPipelineData
        )}
        {renderBarChart(
            "Broker Deals Concluded (Invoiced)",
            `Total Concluded Value: R ${new Intl.NumberFormat('en-ZA').format(totalConcludedValue)}`,
            concludedDealsData
        )}
    </div>
  );
}
