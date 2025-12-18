'use client';
import { useMemo } from 'react';
import type { Deal } from '@/lib/types';
import {
  ScatterChart as RechartsScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  ReferenceLine,
  Label,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ChartConfig, ChartContainer } from '@/components/ui/chart';

interface ConcludedScatterChartProps {
  deals: (Deal & { velocity: number })[];
}

interface CustomTooltipProps {
    active?: boolean;
    payload?: any[];
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      if (typeof data !== 'object' || data === null || !data.brokerName) return null;
      return (
        <div className="p-2 bg-background border rounded-lg shadow-sm">
          <p className="font-bold text-base">{data.brokerName}</p>
          <p className="text-primary mt-2">Avg. Concluded Commission: R {new Intl.NumberFormat('en-ZA').format(data.avgCommission)}</p>
          <p className="text-sm">Avg. Time to Close: {Math.round(data.avgVelocity)} days</p>
        </div>
      );
    }
  
    return null;
};

export function ConcludedScatterChart({ deals }: ConcludedScatterChartProps) {
  const { data, xDomain, yDomain, xMid, yMid, brokerColors, chartConfig } = useMemo(() => {
    const concludedDeals = deals.filter(d => d.Stage === 'Deal Concluded' || d.Status === 'Awaiting payment of deposit & rent' || d.Status === 'Invoiced');
    const allBrokers = Array.from(new Set(deals.map(d => d.Broker_Name)));

    const brokerData: Map<string, { totalCommission: number, totalVelocity: number, dealCount: number }> = new Map();

    allBrokers.forEach(broker => {
        brokerData.set(broker, { totalCommission: 0, totalVelocity: 0, dealCount: 0 });
    });

    concludedDeals.forEach(deal => {
      if (deal.velocity === undefined) return;

      const broker = brokerData.get(deal.Broker_Name);
      if (broker) {
        broker.totalCommission += deal.Est_Commission_ZAR;
        broker.totalVelocity += deal.velocity;
        broker.dealCount += 1;
        brokerData.set(deal.Broker_Name, broker);
      }
    });
    
    const colors = [
        "hsl(var(--chart-1))",
        "hsl(var(--chart-2))",
        "hsl(var(--chart-3))",
        "hsl(var(--chart-4))",
        "hsl(var(--chart-5))",
        "#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#c41c33",
        "#00C49F", "#FFBB28", "#FF8042", "#0088FE", "#AF19FF"
    ];
    const brokerColors: {[key: string]: string} = {};
    const chartConfig: ChartConfig = {};

    allBrokers.forEach((broker, index) => {
        const color = colors[index % colors.length];
        brokerColors[broker] = color;
        chartConfig[broker] = {
            label: broker,
            color: color,
        }
    });

    const aggregatedData = Array.from(brokerData.entries()).map(([brokerName, totals]) => ({
      brokerName,
      avgCommission: totals.dealCount > 0 ? totals.totalCommission / totals.dealCount : 0,
      avgVelocity: totals.dealCount > 0 ? totals.totalVelocity / totals.dealCount : 0,
      fill: brokerColors[brokerName]
    })).filter(d => isFinite(d.avgCommission) && isFinite(d.avgVelocity) && (d.avgCommission > 0 || d.avgVelocity > 0));
    
    if (aggregatedData.length === 0) {
      return { data: [], xDomain: [0, 100], yDomain: [0, 100000], xMid: 50, yMid: 50000, brokerColors: {}, chartConfig: {} };
    }

    const xValues = aggregatedData.map(d => d.avgVelocity);
    const yValues = aggregatedData.map(d => d.avgCommission);

    const xMax = xValues.length > 0 ? Math.max(...xValues) : 100;
    const yMax = yValues.length > 0 ? Math.max(...yValues) : 100000;
    const xMin = xValues.length > 0 ? Math.min(...xValues) : 0;
    const yMin = yValues.length > 0 ? Math.min(...yValues) : 0;

    const xMid = xMin + (xMax - xMin) / 2;
    const yMid = yMin + (yMax - yMin) / 2;
    
    return {
      data: aggregatedData,
      xDomain: [0, Math.ceil(xMax * 1.1)],
      yDomain: [0, Math.ceil(yMax * 1.1)],
      xMid: xMid || 50,
      yMid: yMid || 50000,
      brokerColors,
      chartConfig,
    };
  }, [deals]);

  return (
    <Card className="w-full h-full">
      <CardHeader>
        <CardTitle>Broker Concluded Deals (Invoiced)</CardTitle>
        <CardDescription>
          Performance based on average commission and time to close for concluded or near-concluded deals.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="w-full h-[600px]">
          <RechartsScatterChart
            margin={{
              top: 20,
              right: 20,
              bottom: 40,
              left: 60,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            
            <ReferenceArea x1={0} x2={xMid} y1={yMid} y2={yDomain[1]} fill="hsl(var(--status-green))" fillOpacity={0.05} />
            <ReferenceArea x1={xMid} x2={xDomain[1]} y1={yMid} y2={yDomain[1]} fill="hsl(var(--status-yellow))" fillOpacity={0.05} />
            <ReferenceArea x1={0} x2={xMid} y1={0} y2={yMid} fill="hsl(var(--status-orange))" fillOpacity={0.05} />
            <ReferenceArea x1={xMid} x2={xDomain[1]} y1={0} y2={yMid} fill="hsl(var(--status-red))" fillOpacity={0.05} />

            <XAxis
              dataKey="avgVelocity"
              type="number"
              name="Avg. Time to Close (Days)"
              domain={xDomain}
              tickFormatter={(value) => `${Math.round(value)}`}
              label={{ value: "Avg. Time to Close (Days)", position: 'insideBottom', offset: -20 }}
            />
            <YAxis
              dataKey="avgCommission"
              type="number"
              name="Avg. Commission (ZAR)"
              domain={yDomain}
              tickFormatter={(value) => `R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(value as number)}`}
              label={{ value: 'Avg. Concluded Commission', angle: -90, position: 'insideLeft', offset: -40 }}
            />
            <ZAxis dataKey="brokerName" name="Broker" />

            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
            
            <ReferenceLine y={yMid} stroke="hsl(var(--foreground))" strokeDasharray="3 3" />
            <ReferenceLine x={xMid} stroke="hsl(var(--foreground))" strokeDasharray="3 3" />

            <Scatter name="Brokers" data={data} fill="fill" />
            
            <Label value="Efficient Earners" position="insideTopLeft" offset={25} fill="hsl(var(--foreground))" style={{fontSize: '16px', fontWeight: 'bold'}} content={() => <text x={xMid / 2} y={yDomain[1] * 0.9} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-bold text-lg opacity-40">Efficient Earners</text>} />
            <Label value="High-Value Grinders" position="insideTopRight" offset={25} fill="hsl(var(--foreground))" style={{fontSize: '16px', fontWeight: 'bold'}} content={() => <text x={xMid + (xDomain[1] - xMid)/2} y={yDomain[1] * 0.9} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-bold text-lg opacity-40">High-Value Grinders</text>} />
            <Label value="Quick Wins" position="insideBottomLeft" offset={25} fill="hsl(var(--foreground))" style={{fontSize: '16px', fontWeight: 'bold'}} content={() => <text x={xMid / 2} y={yMid / 2} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-bold text-lg opacity-40">Quick Wins</text>} />
            <Label value="Low &amp; Slow" position="insideBottomRight" offset={25} fill="hsl(var(--foreground))" style={{fontSize: '16px', fontWeight: 'bold'}} content={() => <text x={xMid + (xDomain[1] - xMid)/2} y={yMid / 2} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-bold text-lg opacity-40">Low &amp; Slow</text>} />

          </RechartsScatterChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
