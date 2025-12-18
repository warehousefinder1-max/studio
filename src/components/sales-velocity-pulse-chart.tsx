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
import { format, parseISO, startOfMonth, subYears } from 'date-fns';

interface SalesVelocityPulseChartProps {
  deals: (Deal & { velocity?: number })[];
}

const chartConfig = {
  pipelineVelocity: {
    label: 'Pipeline Velocity',
    color: 'hsl(var(--status-orange))',
  },
  concludedVelocity: {
    label: 'Concluded Velocity',
    color: 'hsl(var(--status-green))',
  },
} satisfies ChartConfig;

export function SalesVelocityPulseChart({ deals }: SalesVelocityPulseChartProps) {
  const { chartData, companyWideVelocity } = useMemo(() => {
    const monthlyData: { [key: string]: { 
        pipelineValue: number; 
        pipelineCount: number;
        totalPipelineAge: number;
        concludedValue: number; 
        concludedCount: number; 
        totalCycle: number; 
        month: string 
    } } = {};

    const oneYearAgo = subYears(new Date(), 1);
    const wonDealStatuses: (string | undefined)[] = ['Deal Concluded', 'Invoiced', 'Awaiting payment of deposit & rent', 'Paid to CRE Africa', 'Awaiting commission payment'];

    deals.forEach(deal => {
      const isConcluded = wonDealStatuses.includes(deal.Stage) || wonDealStatuses.includes(deal.Status);
      const dateToUse = isConcluded && deal.ClosedDate ? parseISO(deal.ClosedDate) : parseISO(deal.Date_Created);
      
      const monthKey = format(startOfMonth(dateToUse), 'yyyy-MM');

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          pipelineValue: 0,
          pipelineCount: 0,
          totalPipelineAge: 0,
          concludedValue: 0,
          concludedCount: 0,
          totalCycle: 0,
          month: format(startOfMonth(dateToUse), 'MMM yyyy'),
        };
      }
      
      const month = monthlyData[monthKey];
      
      if (isConcluded && deal.velocity && deal.ClosedDate) {
        month.concludedValue += deal.Est_Commission_ZAR;
        month.concludedCount += 1;
        month.totalCycle += deal.velocity;
      } else if (!isConcluded && deal.velocity) { // This is an open/pipeline deal
        month.pipelineValue += deal.Est_Commission_ZAR;
        month.pipelineCount += 1;
        month.totalPipelineAge += deal.velocity;
      }
    });

    const activeDealsLast12Months = deals.filter(deal => {
        const isConcluded = wonDealStatuses.includes(deal.Stage) || wonDealStatuses.includes(deal.Status);
        const dateCreated = parseISO(deal.Date_Created);
        return !isConcluded && deal.velocity !== undefined && dateCreated >= oneYearAgo;
    });

    const totalPipelineValue = activeDealsLast12Months.reduce((sum, deal) => sum + deal.Est_Commission_ZAR, 0);
    const totalPipelineAge = activeDealsLast12Months.reduce((sum, deal) => sum + deal.velocity!, 0);

    const companyWideVelocity = totalPipelineAge > 0 ? totalPipelineValue / totalPipelineAge : 0;

    const processedChartData = Object.values(monthlyData)
      .map(month => {
        const avgCycleConcluded = month.concludedCount > 0 ? month.totalCycle / month.concludedCount : 0;
        const concludedVelocity = avgCycleConcluded > 0 ? month.concludedValue / avgCycleConcluded : 0;
        
        const avgAgePipeline = month.pipelineCount > 0 ? month.totalPipelineAge / month.pipelineCount : 0;
        const pipelineVelocity = avgAgePipeline > 0 ? month.pipelineValue / avgAgePipeline : 0;
        
        return {
          month: month.month,
          pipelineVelocity,
          concludedVelocity,
        };
      })
      .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());
    
    return { chartData: processedChartData, companyWideVelocity: isNaN(companyWideVelocity) ? 0 : companyWideVelocity };

  }, [deals]);

  const formatCurrency = (value: number) => new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', notation: 'compact', compactDisplay: 'short' }).format(value);

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle>Sales Velocity Pulse</CardTitle>
                <CardDescription>Monthly velocity for pipeline vs. concluded deals.</CardDescription>
            </div>
            <div className="text-right">
                <p className="text-sm text-muted-foreground">Avg. Pipeline Velocity</p>
                <p className="text-2xl font-bold text-primary">
                    {formatCurrency(companyWideVelocity)}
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
              <YAxis tickFormatter={(value) => formatCurrency(value as number)} />
              <Tooltip
                content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                        return (
                        <div className="p-2 bg-background border rounded-lg shadow-sm">
                            <p className="font-bold">{label}</p>
                            <p style={{ color: chartConfig.pipelineVelocity.color }}>
                                Pipeline Velocity: {formatCurrency(payload.find(p => p.dataKey === 'pipelineVelocity')?.value as number || 0)}/day
                            </p>
                             <p style={{ color: chartConfig.concludedVelocity.color }}>
                                Concluded Velocity: {formatCurrency(payload.find(p => p.dataKey === 'concludedVelocity')?.value as number || 0)}/day
                            </p>
                        </div>
                        );
                    }
                    return null;
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="pipelineVelocity" stroke={chartConfig.pipelineVelocity.color} strokeWidth={2} name="Pipeline Velocity" />
              <Line type="monotone" dataKey="concludedVelocity" stroke={chartConfig.concludedVelocity.color} strokeWidth={2} name="Concluded Velocity" />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
