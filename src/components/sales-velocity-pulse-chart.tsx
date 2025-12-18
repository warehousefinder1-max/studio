'use client';
import { useMemo } from 'react';
import { Deal } from '@/lib/types';
import {
  Line,
  ComposedChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartConfig } from '@/components/ui/chart';
import { format, parseISO, startOfMonth } from 'date-fns';

interface SalesVelocityPulseChartProps {
  deals: (Deal & { velocity?: number })[];
}

const chartConfig = {
  velocity: {
    label: 'Sales Velocity',
    color: 'hsl(var(--primary))',
  },
  winRate: {
    label: 'Win Rate',
    color: 'hsl(var(--chart-2))',
  },
  cycleLength: {
    label: 'Avg. Cycle Length',
    color: 'hsl(var(--chart-3))',
  },
} satisfies ChartConfig;

export function SalesVelocityPulseChart({ deals }: SalesVelocityPulseChartProps) {
  const { chartData, companyWideVelocity } = useMemo(() => {
    const monthlyData: { [key: string]: { opportunities: number; concluded: number; totalValue: number; totalCycle: number, month: string } } = {};

    let totalOpportunities = 0;
    let totalConcluded = 0;
    let totalConcludedValue = 0;
    let totalCycleLength = 0;

    deals.forEach(deal => {
      const date = parseISO(deal.Date_Created);
      const monthKey = format(startOfMonth(date), 'yyyy-MM');

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          opportunities: 0,
          concluded: 0,
          totalValue: 0,
          totalCycle: 0,
          month: format(startOfMonth(date), 'MMM yyyy'),
        };
      }
      
      const month = monthlyData[monthKey];
      month.opportunities += 1;
      totalOpportunities += 1;

      if (deal.Stage === 'Deal Concluded' && deal.velocity) {
        month.concluded += 1;
        month.totalValue += deal.Est_Commission_ZAR;
        month.totalCycle += deal.velocity;

        totalConcluded += 1;
        totalConcludedValue += deal.Est_Commission_ZAR;
        totalCycleLength += deal.velocity;
      }
    });

    const overallWinRate = totalOpportunities > 0 ? (totalConcluded / totalOpportunities) : 0;
    const overallAvgValue = totalConcluded > 0 ? totalConcludedValue / totalConcluded : 0;
    const overallCycleLength = totalConcluded > 0 ? totalCycleLength / totalConcluded : 0;
    
    const companyWideVelocity = overallCycleLength > 0 ? (totalOpportunities * overallAvgValue * overallWinRate) / overallCycleLength : 0;

    const processedChartData = Object.values(monthlyData)
      .map(month => {
        const winRate = month.opportunities > 0 ? (month.concluded / month.opportunities) * 100 : 0;
        const avgValue = month.concluded > 0 ? month.totalValue / month.concluded : 0;
        const cycleLength = month.concluded > 0 ? month.totalCycle / month.concluded : 0;
        const velocity = cycleLength > 0 ? (month.opportunities * avgValue * (winRate / 100)) / cycleLength : 0;
        
        return {
          month: month.month,
          velocity,
          winRate,
          cycleLength,
        };
      })
      .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());
    
    return { chartData: processedChartData, companyWideVelocity: isNaN(companyWideVelocity) ? 0 : companyWideVelocity };

  }, [deals]);

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle>Sales Velocity Pulse</CardTitle>
                <CardDescription>Monthly Win Rate and Average Cycle Length.</CardDescription>
            </div>
            <div className="text-right">
                <p className="text-sm text-muted-foreground">Avg. Sales Velocity</p>
                <p className="text-2xl font-bold text-primary">
                    {new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(companyWideVelocity)}
                    <span className="text-sm font-normal text-muted-foreground">/day</span>
                </p>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" hide={true} />
              <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => (value > 100 ? `${Math.round(value)}d` : `${Math.round(value)}%`)} />
              <Tooltip
                content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                        return (
                        <div className="p-2 bg-background border rounded-lg shadow-sm">
                            <p className="font-bold">{label}</p>
                            <p style={{ color: chartConfig.winRate.color }}>
                                Win Rate: {Math.round(payload.find(p => p.dataKey === 'winRate')?.value as number || 0)}%
                            </p>
                             <p style={{ color: chartConfig.cycleLength.color }}>
                                Avg. Cycle: {Math.round(payload.find(p => p.dataKey === 'cycleLength')?.value as number || 0)} days
                            </p>
                        </div>
                        );
                    }
                    return null;
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="winRate" yAxisId="right" stroke={chartConfig.winRate.color} strokeWidth={2} name="Win Rate (%)" />
              <Line type="monotone" dataKey="cycleLength" yAxisId="right" stroke={chartConfig.cycleLength.color} strokeWidth={2} name="Avg. Cycle (Days)" />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
