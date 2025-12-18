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
import type { Deal, LeadSource } from '@/lib/types';
import { leadSources } from '@/lib/types';
import { ScrollArea } from './ui/scroll-area';
import { subYears } from 'date-fns';

interface LeadAndWinRateChartsProps {
  deals: Deal[];
}

const leadSourceColors: Record<LeadSource, string> = {
    'Incoming': 'hsl(var(--chart-1))',
    'Prospected': 'hsl(var(--chart-2))',
    'LinkedIn': 'hsl(var(--chart-3))',
    'Referral': 'hsl(var(--chart-4))',
};

const winRateColors = {
    'Won': 'hsl(var(--status-green))',
    'Open / Lost': 'hsl(var(--status-red))',
};

export function LeadAndWinRateCharts({ deals }: LeadAndWinRateChartsProps) {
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

  const filteredDeals = useMemo(() => {
    return deals.filter(d => selectedBrokers.includes(d.Broker_Name));
  }, [deals, selectedBrokers]);


  const leadSourceData = useMemo(() => {
    const sourceCounts = filteredDeals.reduce((acc, deal) => {
      const source = deal.leadSource || 'Unknown';
      acc[source] = (acc[source] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    return Object.entries(sourceCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredDeals]);

  const leadSourceTotal = useMemo(() => leadSourceData.reduce((sum, item) => sum + item.value, 0), [leadSourceData]);

  const leadSourceChartConfig = useMemo(() => {
    const config: { [key: string]: { label: string; color: string } } = {};
    leadSources.forEach(source => {
        config[source] = {
            label: source,
            color: leadSourceColors[source],
        }
    });
    config['Unknown'] = { label: 'Unknown', color: 'hsl(var(--chart-5))' };
    return config;
  }, []);

  const winRateData = useMemo(() => {
    const oneYearAgo = subYears(new Date(), 1);
    const recentDeals = filteredDeals.filter(d => new Date(d.Date_Created) >= oneYearAgo);
    
    const wonStatuses: Deal['Status'][] = ['Invoiced', 'Awaiting payment of deposit & rent', 'Paid to CRE Africa'];

    const wonCount = recentDeals.filter(d => wonStatuses.includes(d.Status)).length;
    const totalCount = recentDeals.length;

    if (totalCount === 0) return [];

    return [
        { name: 'Won', value: wonCount },
        { name: 'Open / Lost', value: totalCount - wonCount }
    ];
  }, [filteredDeals]);

  const winRateTotal = useMemo(() => winRateData.reduce((sum, item) => sum + item.value, 0), [winRateData]);

  const winRateChartConfig = {
      'Won': { label: 'Won', color: winRateColors['Won'] },
      'Open / Lost': { label: 'Open / Lost', color: winRateColors['Open / Lost'] }
  }


  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
            <Card>
                <CardHeader>
                <CardTitle>Lead Source Distribution</CardTitle>
                <CardDescription>
                    Showing lead sources for {selectedBrokers.length === allBrokers.length ? 'all brokers' : `${selectedBrokers.length} selected brokers`}.
                </CardDescription>
                </CardHeader>
                <CardContent>
                <ChartContainer config={leadSourceChartConfig} className="w-full h-[500px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Tooltip content={<ChartTooltipContent />} />
                            <Pie
                                data={leadSourceData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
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
                            {leadSourceData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={leadSourceChartConfig[entry.name]?.color || 'hsl(var(--chart-5))'} />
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
                                    const item = leadSourceData.find(d => d.name === value);
                                    const percentage = leadSourceTotal > 0 ? ((item?.value || 0) / leadSourceTotal) * 100 : 0;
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
                    <CardTitle>Win Rate (Last 12 Months)</CardTitle>
                    <CardDescription>
                        Percentage of deals won for {selectedBrokers.length === allBrokers.length ? 'all brokers' : `${selectedBrokers.length} selected brokers`}.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={winRateChartConfig} className="w-full h-[500px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Tooltip content={<ChartTooltipContent />} />
                                <Pie
                                    data={winRateData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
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
                                {winRateData.map((entry, index) => (
                                    <Cell key={`cell-win-rate-${index}`} fill={winRateChartConfig[entry.name as keyof typeof winRateChartConfig]?.color} />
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
                                        const item = winRateData.find(d => d.name === value);
                                        const percentage = winRateTotal > 0 ? ((item?.value || 0) / winRateTotal) * 100 : 0;
                                        return <span style={{ color }}>{value} ({percentage.toFixed(1)}%)</span>;
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </CardContent>
            </Card>
        </div>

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
                <ScrollArea className="h-[950px]">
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
