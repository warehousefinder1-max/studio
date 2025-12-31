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
import { subYears } from 'date-fns';

interface ScatterChartProps {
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
          <p className="text-primary mt-2">Total Commission: R {new Intl.NumberFormat('en-ZA').format(data.totalCommission)}</p>
          <p className="text-sm">Avg. Days on Market: {Math.round(data.avgVelocity)}</p>
        </div>
      );
    }
  
    return null;
};

export function ScatterChart({ deals }: ScatterChartProps) {
  const { data, xDomain, yDomain, xMid, yMid, xAverage, yAverage, chartConfig } = useMemo(() => {
    const brokerData: Map<string, { totalCommission: number, totalVelocity: number, dealCount: number }> = new Map();

    const activeDeals = deals.filter(deal => 
        deal.Stage !== 'Deal Concluded' &&
        deal.Status !== 'Invoiced' &&
        deal.Status !== 'Awaiting payment of deposit & rent'
    );
    const allBrokers = Array.from(new Set(deals.map(d => d.Broker_Name)));

    allBrokers.forEach(broker => {
        brokerData.set(broker, { totalCommission: 0, totalVelocity: 0, dealCount: 0 });
    });

    activeDeals.forEach(deal => {
      if (deal.velocity === undefined) return;

      const broker = brokerData.get(deal.Broker_Name)!;
      broker.totalCommission += deal.Est_Commission_ZAR;
      broker.totalVelocity += deal.velocity;
      broker.dealCount += 1;
      brokerData.set(deal.Broker_Name, broker);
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
      totalCommission: totals.totalCommission,
      avgVelocity: totals.dealCount > 0 ? totals.totalVelocity / totals.dealCount : 0,
      fill: brokerColors[brokerName]
    })).filter(d => isFinite(d.totalCommission) && isFinite(d.avgVelocity));
    
    if (aggregatedData.length === 0 || activeDeals.length === 0) {
        return { data: [], xDomain: [0, 100], yDomain: [0, 100000], xMid: 50, yMid: 50000, xAverage: 50, yAverage: 50000, chartConfig: {} };
    }

    const xValues = aggregatedData.map(d => d.avgVelocity).filter(v => v > 0);
    const yValues = aggregatedData.map(d => d.totalCommission).filter(v => v > 0);
    
    const xMax = xValues.length > 0 ? Math.max(...xValues) : 100;
    const yMax = yValues.length > 0 ? Math.max(...yValues) : 100000;
    const xMin = xValues.length > 0 ? Math.min(...xValues) : 0;
    const yMin = yValues.length > 0 ? Math.min(...yValues) : 0;

    const xMid = xValues.length > 0 ? (xMin + xMax) / 2 : 50;
    const yMid = yValues.length > 0 ? (yMin + yMax) / 2 : 50000;
    
    const oneYearAgo = subYears(new Date(), 1);
    const recentDeals = activeDeals.filter(deal => new Date(deal.Date_Created) >= oneYearAgo && deal.velocity !== undefined);

    const totalRecentVelocity = recentDeals.reduce((sum, deal) => sum + deal.velocity!, 0);
    const totalRecentCommission = activeDeals.reduce((sum, deal) => sum + deal.Est_Commission_ZAR, 0); // Use activeDeals for total commission
    
    const xAverage = recentDeals.length > 0 ? totalRecentVelocity / recentDeals.length : xMid;
    const yAverage = activeDeals.length > 0 ? totalRecentCommission / activeDeals.length : yMid;

    return {
      data: aggregatedData.filter(d => d.totalCommission > 0 || d.avgVelocity > 0),
      xDomain: [0, Math.ceil(xMax * 1.1) || 100],
      yDomain: [0, Math.ceil(yMax * 1.1) || 100000],
      xMid: xMid || 50,
      yMid: yMid || 50000,
      xAverage: xAverage || 50,
      yAverage: yAverage || 50000,
      chartConfig
    };
  }, [deals]);

  return (
    <Card className="w-full h-full">
      <CardHeader>
        <CardTitle>Broker Performance Quadrants (Active Pipeline)</CardTitle>
        <CardDescription>
          Visualizing broker performance by total commission and sales velocity. Averages based on last 12 months of active deals.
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
            
            {/* Quadrant Backgrounds and Labels */}
            <ReferenceArea x1={xAverage * 1.5} x2={xDomain[1]} y1={yAverage} y2={yDomain[1]} fill="hsl(var(--status-green))" fillOpacity={0.05} />
            <ReferenceArea x1={0} x2={xAverage * 1.5} y1={yAverage} y2={yDomain[1]} fill="hsl(var(--status-yellow))" fillOpacity={0.05} />
            <ReferenceArea x1={xAverage * 1.5} x2={xDomain[1]} y1={0} y2={yAverage} fill="hsl(var(--status-orange))" fillOpacity={0.05} />
            <ReferenceArea x1={0} x2={xAverage * 1.5} y1={0} y2={yAverage} fill="hsl(var(--status-red))" fillOpacity={0.05} />

            <XAxis
              dataKey="avgVelocity"
              type="number"
              name="Sales Velocity (Avg. Days on Market)"
              domain={xDomain}
              reversed={true}
              tickFormatter={(value) => `${Math.round(value)}`}
              label={{ value: "Sales Velocity (Avg. Days on Market)", position: 'insideBottom', offset: -20 }}
            />
            <YAxis
              dataKey="totalCommission"
              type="number"
              name="Total Commission (ZAR)"
              domain={yDomain}
              tickFormatter={(value) => `R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(value as number)}`}
              label={{ value: 'Total Commission (Margin)', angle: -90, position: 'insideLeft', offset: -40 }}
            />
            <ZAxis dataKey="brokerName" name="Broker" />

            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
            
            {/* Average Lines */}
            <ReferenceLine y={yAverage} stroke="hsl(var(--status-red))" strokeWidth={2}>
              <Label 
                value={`Avg Comm: R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(yAverage)}`}
                position="insideTopLeft" 
                fill="hsl(var(--status-red))" 
                fontSize={12} 
                offset={5} 
              />
            </ReferenceLine>
            <ReferenceLine x={xAverage * 1.5} stroke="hsl(var(--status-red))" strokeWidth={2}>
               <Label value={`Avg. Velocity +50%: ${Math.round(xAverage * 1.5)}d`} angle={-90} position="insideTopRight" fill="hsl(var(--status-red))" fontSize={12} offset={10} />
            </ReferenceLine>

            {/* Standard Average Lines */}
            <ReferenceLine y={yAverage} stroke="hsl(var(--foreground))" strokeDasharray="3 3" />
            <ReferenceLine x={xAverage} stroke="hsl(var(--foreground))" strokeDasharray="3 3">
                <Label value={`Avg. Velocity: ${Math.round(xAverage)}d`} angle={-90} position="insideTopRight" fill="hsl(var(--foreground))" fontSize={12} offset={10} />
            </ReferenceLine>

            <Scatter data={data} fill="fill"/>

            {/* Quadrant Labels */}
            <Label value="Hidden Gems" position="insideTopLeft" offset={25} fill="hsl(var(--foreground))" style={{fontSize: '16px', fontWeight: 'bold'}} content={() => <text x={xMid / 2} y={yDomain[1] * 0.9} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-bold text-lg opacity-40">Hidden Gems</text>} />
            <Label value="Stars" position="insideTopRight" offset={25} fill="hsl(var(--foreground))" style={{fontSize: '16px', fontWeight: 'bold'}} content={() => <text x={xMid + (xDomain[1] - xMid)/2} y={yDomain[1] * 0.9} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-bold text-lg opacity-40">Stars</text>} />
            <Label value="Dead Weight" position="insideBottomLeft" offset={25} fill="hsl(var(--foreground))" style={{fontSize: '16px', fontWeight: 'bold'}} content={() => <text x={xMid / 2} y={yAverage / 2} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-bold text-lg opacity-40">Dead Weight</text>} />
            <Label value="Traffic Drivers" position="insideBottomRight" offset={25} fill="hsl(var(--foreground))" style={{fontSize: '16px', fontWeight: 'bold'}} content={() => <text x={xMid + (xDomain[1] - xMid)/2} y={yAverage / 2} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-bold text-lg opacity-40">Traffic Drivers</text>} />

          </RechartsScatterChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
