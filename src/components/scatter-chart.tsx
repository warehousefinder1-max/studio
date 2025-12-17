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
  LabelList
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
          <p className="text-primary mt-2">Avg. Commission: R {new Intl.NumberFormat('en-ZA').format(data.avgCommission)}</p>
          <p className="text-sm">Avg. Days on Market: {Math.round(data.avgVelocity)}</p>
        </div>
      );
    }
  
    return null;
};

export function ScatterChart({ deals }: ScatterChartProps) {
  const { data, xDomain, yDomain, xMid, yMid, xAverage, yAverage } = useMemo(() => {
    const brokerData: Map<string, { totalCommission: number, totalVelocity: number, dealCount: number }> = new Map();

    const activeDeals = deals.filter(deal => deal.Stage !== 'Deal Concluded');

    activeDeals.forEach(deal => {
      if (deal.velocity === undefined) return;

      const broker = brokerData.get(deal.Broker_Name) || { totalCommission: 0, totalVelocity: 0, dealCount: 0 };
      broker.totalCommission += deal.Est_Commission_ZAR;
      broker.totalVelocity += deal.velocity;
      broker.dealCount += 1;
      brokerData.set(deal.Broker_Name, broker);
    });

    const aggregatedData = Array.from(brokerData.entries()).map(([brokerName, totals]) => ({
      brokerName,
      avgCommission: totals.dealCount > 0 ? totals.totalCommission / totals.dealCount : 0,
      avgVelocity: totals.dealCount > 0 ? totals.totalVelocity / totals.dealCount : 0,
    }));
    
    if (aggregatedData.length === 0) {
      return { data: [], xDomain: [0, 100], yDomain: [0, 100000], xMid: 50, yMid: 50000, xAverage: 50, yAverage: 50000 };
    }

    const xValues = aggregatedData.map(d => d.avgVelocity).filter(v => v > 0);
    const yValues = aggregatedData.map(d => d.avgCommission).filter(v => v > 0);
    
    const xMax = xValues.length > 0 ? Math.max(...xValues) : 100;
    const yMax = yValues.length > 0 ? Math.max(...yValues) : 100000;
    const xMin = xValues.length > 0 ? Math.min(...xValues) : 0;
    const yMin = yValues.length > 0 ? Math.min(...yValues) : 0;

    const xMid = (xMin + xMax) / 2;
    const yMid = (yMin + yMax) / 2;
    
    const oneYearAgo = subYears(new Date(), 1);
    const recentDeals = activeDeals.filter(deal => new Date(deal.Date_Created) >= oneYearAgo && deal.velocity !== undefined);

    const totalRecentVelocity = recentDeals.reduce((sum, deal) => sum + deal.velocity!, 0);
    const totalRecentCommission = recentDeals.reduce((sum, deal) => sum + deal.Est_Commission_ZAR, 0);
    
    const xAverage = recentDeals.length > 0 ? totalRecentVelocity / recentDeals.length : 0;
    const yAverage = recentDeals.length > 0 ? totalRecentCommission / recentDeals.length : 0;

    return {
      data: aggregatedData,
      xDomain: [0, Math.ceil(xMax * 1.1)],
      yDomain: [0, Math.ceil(yMax * 1.1)],
      xMid,
      yMid,
      xAverage,
      yAverage,
    };
  }, [deals]);

  const getQuadrantColor = (x: number, y: number, xMid: number, yMid: number) => {
    if (x > xMid && y > yMid) return 'hsl(var(--status-green))'; // Stars (High Margin, High Velocity -> low days)
    if (x <= xMid && y > yMid) return 'hsl(var(--status-yellow))'; // Hidden Gems (High Margin, Low Velocity)
    if (x > xMid && y <= yMid) return 'hsl(var(--status-orange))'; // Traffic Drivers (Low Margin, High Velocity)
    return 'hsl(var(--status-red))'; // Dead Weight (Low Margin, Low Velocity)
  };
  
  const coloredData = useMemo(() => {
      return data.map(d => ({
        ...d,
        fill: getQuadrantColor(d.avgVelocity, d.avgCommission, xMid, yMid)
      }));
    }, [data, xMid, yMid]);

  return (
    <Card className="w-full h-full">
      <CardHeader>
        <CardTitle>Broker Performance Quadrants (Active Pipeline)</CardTitle>
        <CardDescription>
          Visualizing broker performance by average commission and sales velocity. Averages based on last 12 months of active deals.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={600}>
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
            <ReferenceArea x1={xMid} x2={xDomain[1]} y1={yMid} y2={yDomain[1]} fill="hsl(var(--status-green))" fillOpacity={0.05} />
            <ReferenceArea x1={0} x2={xMid} y1={yMid} y2={yDomain[1]} fill="hsl(var(--status-yellow))" fillOpacity={0.05} />
            <ReferenceArea x1={xMid} x2={xDomain[1]} y1={0} y2={yMid} fill="hsl(var(--status-orange))" fillOpacity={0.05} />
            <ReferenceArea x1={0} x2={xMid} y1={0} y2={yMid} fill="hsl(var(--status-red))" fillOpacity={0.05} />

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
              dataKey="avgCommission"
              type="number"
              name="Avg. Commission (ZAR)"
              domain={yDomain}
              tickFormatter={(value) => `R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(value as number)}`}
              label={{ value: 'Avg. Commission (Margin)', angle: -90, position: 'insideLeft', offset: -40 }}
            />
            <ZAxis dataKey="brokerName" name="Broker" />

            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
            
            {/* Average Lines */}
            <ReferenceLine y={yAverage} stroke="hsl(var(--foreground))" strokeDasharray="3 3">
              <Label 
                value={`Avg Comm: R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(yAverage)}`}
                position="insideTopLeft" 
                fill="hsl(var(--foreground))" 
                fontSize={12} 
                offset={5} 
              />
            </ReferenceLine>
            <ReferenceLine x={xAverage} stroke="hsl(var(--foreground))" strokeDasharray="3 3">
               <Label value={`Avg. Velocity: ${Math.round(xAverage)}d`} angle={-90} position="insideTopRight" fill="hsl(var(--foreground))" fontSize={12} offset={10} />
            </ReferenceLine>
            <ReferenceLine x={xAverage * 1.5} stroke="hsl(var(--destructive))" strokeDasharray="3 3">
                <Label value={`Apocalyptic`} angle={-90} position="insideBottomRight" fill="hsl(var(--destructive))" fontSize={14} offset={10} fontWeight="bold" />
            </ReferenceLine>

            <Scatter name="Brokers" data={coloredData} fill="fill">
                <LabelList dataKey="brokerName" position="bottom" offset={8} className="fill-foreground font-medium text-xs" />
            </Scatter>

            {/* Quadrant Labels */}
            <Label value="Hidden Gems" position="insideTopLeft" offset={25} fill="hsl(var(--foreground))" style={{fontSize: '16px', fontWeight: 'bold'}} content={() => <text x={xMid / 2} y={yDomain[1] * 0.9} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-bold text-lg opacity-40">Hidden Gems</text>} />
            <Label value="Stars" position="insideTopRight" offset={25} fill="hsl(var(--foreground))" style={{fontSize: '16px', fontWeight: 'bold'}} content={() => <text x={xMid + (xDomain[1] - xMid)/2} y={yDomain[1] * 0.9} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-bold text-lg opacity-40">Stars</text>} />
            <Label value="Dead Weight" position="insideBottomLeft" offset={25} fill="hsl(var(--foreground))" style={{fontSize: '16px', fontWeight: 'bold'}} content={() => <text x={xMid / 2} y={yMid / 2} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-bold text-lg opacity-40">Dead Weight</text>} />
            <Label value="Traffic Drivers" position="insideBottomRight" offset={25} fill="hsl(var(--foreground))" style={{fontSize: '16px', fontWeight: 'bold'}} content={() => <text x={xMid + (xDomain[1] - xMid)/2} y={yMid / 2} textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-bold text-lg opacity-40">Traffic Drivers</text>} />

          </RechartsScatterChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
