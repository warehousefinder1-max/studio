'use client';
import { useMemo, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import type { Deal } from '@/lib/types';
import { ScrollArea } from './ui/scroll-area';

interface LeadSourcePieChartProps {
  deals: Deal[];
}

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

export function LeadSourcePieChart({ deals }: LeadSourcePieChartProps) {
  const allBrokers = useMemo(
    () => Array.from(new Set(deals.map(d => d.Broker_Name))).sort(),
    [deals]
  );
  const [selectedBrokers, setSelectedBrokers] = useState<string[]>(allBrokers);

  const handleBrokerToggle = (broker: string) => {
    setSelectedBrokers(prev =>
      prev.includes(broker)
        ? prev.filter(b => b !== broker)
        : [...prev, broker]
    );
  };
  
  const handleSelectAll = (checked: boolean) => {
    setSelectedBrokers(checked ? allBrokers : []);
  }

  const chartData = useMemo(() => {
    const filteredDeals = deals.filter(
      d => selectedBrokers.includes(d.Broker_Name)
    );

    const sourceCounts = filteredDeals.reduce((acc, deal) => {
      const source = deal.leadSource || 'Unknown';
      acc[source] = (acc[source] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    return Object.entries(sourceCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [deals, selectedBrokers]);

  const totalDeals = useMemo(() => chartData.reduce((sum, item) => sum + item.value, 0), [chartData]);

  const chartConfig = useMemo(() => {
    return chartData.reduce((acc, item, index) => {
        acc[item.name] = {
            label: item.name,
            color: COLORS[index % COLORS.length]
        }
        return acc;
    }, {} as any);
  }, [chartData]);


  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-3">
            <CardHeader>
            <CardTitle>Lead Source Distribution</CardTitle>
            <CardDescription>
                Showing lead sources for {selectedBrokers.length === allBrokers.length ? 'all brokers' : `${selectedBrokers.length} selected brokers`}.
            </CardDescription>
            </CardHeader>
            <CardContent>
            <ChartContainer config={chartConfig} className="w-full h-[500px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Tooltip content={<ChartTooltipContent />} />
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
                                const RADIAN = Math.PI / 180;
                                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                const x = cx + radius * Math.cos(-midAngle * RADIAN);
                                const y = cy + radius * Math.sin(-midAngle * RADIAN);

                                return (
                                    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="font-bold">
                                    {`${(percent * 100).toFixed(0)}%`}
                                    </text>
                                );
                            }}
                            outerRadius={200}
                            fill="#8884d8"
                            dataKey="value"
                            nameKey="name"
                        >
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                        </Pie>
                        <Legend
                            layout="vertical"
                            align="right"
                            verticalAlign="middle"
                            iconSize={12}
                            iconType="circle"
                            formatter={(value, entry) => {
                                const { color } = entry;
                                const item = chartData.find(d => d.name === value);
                                const percentage = totalDeals > 0 ? ((item?.value || 0) / totalDeals) * 100 : 0;
                                return <span style={{ color }}>{value} ({percentage.toFixed(1)}%)</span>;
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </ChartContainer>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Filter Brokers</CardTitle>
                <div className="flex items-center space-x-2 pt-2">
                  <Switch
                    id="select-all"
                    checked={selectedBrokers.length === allBrokers.length}
                    onCheckedChange={handleSelectAll}
                  />
                  <Label htmlFor="select-all">Select All</Label>
                </div>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[450px]">
                    <div className="space-y-4">
                    {allBrokers.map(broker => (
                        <div key={broker} className="flex items-center justify-between">
                        <Label htmlFor={`switch-${broker}`}>{broker}</Label>
                        <Switch
                            id={`switch-${broker}`}
                            checked={selectedBrokers.includes(broker)}
                            onCheckedChange={() => handleBrokerToggle(broker)}
                        />
                        </div>
                    ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    </div>
  );
}
