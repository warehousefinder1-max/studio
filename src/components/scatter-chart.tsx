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
  Label
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface ScatterChartProps {
  deals: (Deal & { velocity: number })[];
}

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-2 bg-background border rounded-lg shadow-sm">
          <p className="font-bold text-base">{data.Property_Client}</p>
          <p className="text-sm text-muted-foreground">{data.Broker_Name}</p>
          <p className="text-primary mt-2">Commission: R {new Intl.NumberFormat('en-ZA').format(data.Est_Commission_ZAR)}</p>
          <p className="text-sm">Days on Market: {data.velocity}</p>
        </div>
      );
    }
  
    return null;
  };

export function ScatterChart({ deals }: ScatterChartProps) {
  const { data, xDomain, yDomain, xMid, yMid } = useMemo(() => {
    const data = deals.filter(d => d.velocity !== undefined && d.Est_Commission_ZAR !== undefined);
    
    if (data.length === 0) {
      return { data: [], xDomain: [0, 100], yDomain: [0, 100000], xMid: 50, yMid: 50000 };
    }

    const xValues = data.map(d => d.velocity);
    const yValues = data.map(d => d.Est_Commission_ZAR);
    
    const xMax = Math.max(...xValues);
    const yMax = Math.max(...yValues);
    const xMin = Math.min(...xValues);
    const yMin = Math.min(...yValues);

    const xMid = (xMin + xMax) / 2;
    const yMid = (yMin + yMax) / 2;

    return {
      data,
      xDomain: [0, Math.ceil(xMax * 1.1)],
      yDomain: [0, Math.ceil(yMax * 1.1)],
      xMid,
      yMid
    };
  }, [deals]);

  const getQuadrantColor = (x: number, y: number) => {
    if (x > xMid && y > yMid) return 'hsl(var(--status-green))'; // Stars (High Margin, High Velocity -> low days)
    if (x <= xMid && y > yMid) return 'hsl(var(--status-yellow))'; // Hidden Gems (High Margin, Low Velocity)
    if (x > xMid && y <= yMid) return 'hsl(var(--status-orange))'; // Traffic Drivers (Low Margin, High Velocity)
    return 'hsl(var(--status-red))'; // Dead Weight (Low Margin, Low Velocity)
  };
  
  const coloredData = useMemo(() => {
      return data.map(d => ({
        ...d,
        fill: getQuadrantColor(d.velocity, d.Est_Commission_ZAR)
      }));
    }, [data, xMid, yMid]);

  return (
    <Card className="w-full h-full">
      <CardHeader>
        <CardTitle>Deal Performance Quadrants</CardTitle>
        <CardDescription>
          Visualizing deals by margin and sales velocity.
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
              dataKey="velocity"
              type="number"
              name="Sales Velocity (Days on Market)"
              domain={xDomain}
              reversed={true}
              tickFormatter={(value) => `${value}`}
              label={{ value: "Sales Velocity (Days on Market)", position: 'insideBottom', offset: -20 }}
            />
            <YAxis
              dataKey="Est_Commission_ZAR"
              type="number"
              name="Est. Commission (ZAR)"
              domain={yDomain}
              tickFormatter={(value) => `R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(value as number)}`}
              label={{ value: 'Est. Commission (Margin)', angle: -90, position: 'insideLeft', offset: -40 }}
            />
            <ZAxis dataKey="Property_Client" name="Client" />

            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />

            <Scatter name="Deals" data={coloredData} fill="fill" />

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
