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
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';


interface BrokerPerformanceChartProps {
  deals: Deal[];
}

export function BrokerPerformanceChart({ deals }: BrokerPerformanceChartProps) {
  const chartData = useMemo(() => {
    const brokerData = new Map<string, number>();

    deals.forEach(deal => {
      const currentVal = brokerData.get(deal.Broker_Name) || 0;
      brokerData.set(deal.Broker_Name, currentVal + deal.Est_Commission_ZAR);
    });

    return Array.from(brokerData.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [deals]);

  const chartConfig = {
    value: {
      label: 'Pipeline Value',
      color: 'hsl(var(--primary))',
    },
  };

  const totalPipelineValue = useMemo(() => {
    return deals.reduce((sum, deal) => sum + deal.Est_Commission_ZAR, 0);
  }, [deals]);


  return (
    <Card className="w-full">
        <CardHeader>
            <CardTitle>Broker Performance</CardTitle>
            <CardDescription>
                Total Pipeline Value: R {new Intl.NumberFormat('en-ZA').format(totalPipelineValue)}
            </CardDescription>
        </CardHeader>
        <CardContent>
            <ChartContainer config={chartConfig} className="h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 40 }}>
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
                               <p className="text-primary">{`Pipeline: R ${new Intl.NumberFormat('en-ZA').format(payload[0].value as number)}`}</p>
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
  );
}
