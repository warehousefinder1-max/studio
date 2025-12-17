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
  LabelList,
  Legend,
} from 'recharts';
import {
  ChartContainer,
} from '@/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';


interface BrokerPerformanceChartProps {
  deals: Deal[];
}

export function BrokerPerformanceChart({ deals }: BrokerPerformanceChartProps) {
  const { 
    totalPipelineData, 
    concludedDealsData, 
    lostAndOnHoldDealsData,
    closingRatioData,
    dealCountAndValueData,
    totalPipelineValue, 
    totalConcludedValue, 
    totalLostDeals,
    totalOnHoldDeals,
    totalActiveDeals,
  } = useMemo(() => {
    const pipelineMap = new Map<string, number>();
    const concludedMap = new Map<string, number>();
    const statusMap = new Map<string, { lost: number; onHold: number }>();
    const dealCountMap = new Map<string, number>();
    const brokerSet = new Set<string>();

    let totalPipeline = 0;
    let totalConcluded = 0;
    let totalLost = 0;
    let totalOnHold = 0;
    let totalActive = 0;

    deals.forEach(deal => {
      brokerSet.add(deal.Broker_Name);
    });

    brokerSet.forEach(broker => {
        pipelineMap.set(broker, 0);
        concludedMap.set(broker, 0);
        statusMap.set(broker, { lost: 0, onHold: 0 });
        dealCountMap.set(broker, 0);
    });

    deals.forEach(deal => {
      if (deal.Stage !== 'Deal Concluded') {
        const pipelineValue = pipelineMap.get(deal.Broker_Name) || 0;
        pipelineMap.set(deal.Broker_Name, pipelineValue + deal.Est_Commission_ZAR);
        totalPipeline += deal.Est_Commission_ZAR;

        const dealCount = dealCountMap.get(deal.Broker_Name) || 0;
        dealCountMap.set(deal.Broker_Name, dealCount + 1);
        totalActive += 1;
      }

      if (deal.Stage === 'Deal Concluded') {
        const concludedValue = concludedMap.get(deal.Broker_Name) || 0;
        concludedMap.set(deal.Broker_Name, concludedValue + deal.Est_Commission_ZAR);
        totalConcluded += deal.Est_Commission_ZAR;
      }
      
      const brokerStatus = statusMap.get(deal.Broker_Name) || { lost: 0, onHold: 0 };
      if (deal.Status.includes('Lost')) {
        brokerStatus.lost += 1;
        totalLost += 1;
      }
      if (deal.Status === 'On hold') {
        brokerStatus.onHold += 1;
        totalOnHold += 1;
      }
      statusMap.set(deal.Broker_Name, brokerStatus);

    });

    const closingRatioData = Array.from(brokerSet).map(broker => {
        const pipeline = pipelineMap.get(broker) || 0;
        const concluded = concludedMap.get(broker) || 0;
        const total = pipeline + concluded;
        const ratio = total > 0 ? (concluded / total) * 100 : 0;
        return { name: broker, value: ratio };
    }).sort((a, b) => b.value - a.value);

    const formatCurrencyData = (dataMap: Map<string, number>) => Array.from(dataMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
          
    const dealCountAndValueData = Array.from(brokerSet).map(broker => ({
        name: broker,
        count: dealCountMap.get(broker) || 0,
        value: pipelineMap.get(broker) || 0,
    })).sort((a, b) => b.count - a.count);


    const formatStatusData = (dataMap: Map<string, { lost: number; onHold: number }>) => Array.from(dataMap.entries())
      .map(([name, values]) => ({ name, ...values }))
      .sort((a, b) => (b.lost + b.onHold) - (a.lost + a.onHold));

    return {
      totalPipelineData: formatCurrencyData(pipelineMap),
      concludedDealsData: formatCurrencyData(concludedMap),
      lostAndOnHoldDealsData: formatStatusData(statusMap),
      closingRatioData,
      dealCountAndValueData,
      totalPipelineValue: totalPipeline,
      totalConcludedValue: totalConcluded,
      totalLostDeals: totalLost,
      totalOnHoldDeals: totalOnHold,
      totalActiveDeals: totalActive,
    };
  }, [deals]);

  const chartConfig = {
    value: {
      label: 'Pipeline Value',
      color: 'hsl(var(--primary))',
    },
    count: {
      label: 'Deal Count',
      color: 'hsl(var(--secondary-foreground))',
    },
    lost: {
        label: 'Lost',
        color: 'hsl(var(--status-red))',
    },
    onHold: {
        label: 'On Hold',
        color: 'hsl(var(--status-orange))',
    }
  };

  const renderCurrencyBarChart = (title: string, description: string, data: {name: string, value: number}[]) => (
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

  const renderPercentageBarChart = (title: string, description: string, data: {name: string, value: number}[]) => (
    <Card className="w-full">
        <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
            <ChartContainer config={chartConfig} className="h-[500px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} layout="vertical" margin={{ left: 20, right: 40 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis
                            type="number"
                            domain={[0, 100]}
                            tickFormatter={(value) => `${value}%`}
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
                                            <p className="text-primary">{`Ratio: ${Math.round(payload[0].value as number)}%`}</p>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]}>
                            <LabelList
                                dataKey="value"
                                position="right"
                                offset={10}
                                formatter={(value: number) => `${Math.round(value)}%`}
                                className="fill-foreground font-medium"
                            />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </ChartContainer>
        </CardContent>
    </Card>
  );

  const renderStatusStackedBarChart = (title: string, description: string, data: {name: string, lost: number, onHold: number}[]) => (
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
                <BarChart data={data} layout="vertical" margin={{ left: 20, right: 40 }} stackOffset="none">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number"
                    tickFormatter={(value) => `${value}`}
                    allowDecimals={false}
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
                           const { name, lost, onHold } = payload[0].payload;
                           return (
                             <div className="p-2 bg-background border rounded-lg shadow-sm">
                               <p className="font-bold">{name}</p>
                               <p className="text-status-red">{`Lost: ${lost}`}</p>
                               <p className="text-status-orange">{`On Hold: ${onHold}`}</p>
                             </div>
                           );
                         }
                         return null;
                    }}
                />
                <Legend />
                <Bar dataKey="lost" fill="hsl(var(--status-red))" stackId="a" radius={[0, 4, 4, 0]}>
                    <LabelList 
                        dataKey="lost" 
                        position="center"
                        formatter={(value: number) => value > 0 ? value : ''}
                        className="fill-white font-medium"
                    />
                </Bar>
                <Bar dataKey="onHold" fill="hsl(var(--status-orange))" stackId="a" radius={[0, 4, 4, 0]}>
                     <LabelList 
                        dataKey="onHold" 
                        position="center"
                        formatter={(value: number) => value > 0 ? value : ''}
                        className="fill-white font-medium"
                    />
                </Bar>
                </BarChart>
            </ResponsiveContainer>
            </ChartContainer>
        </CardContent>
    </Card>
  )

  const renderDealCountAndValueChart = (title: string, description: string, data: {name: string, count: number, value: number}[]) => (
    <Card className="w-full">
        <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
            <ChartContainer config={chartConfig} className="h-[500px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} layout="vertical" margin={{ left: 20, right: 40 }} barCategoryGap="20%">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis
                            type="number"
                            axisLine={false}
                            tickLine={false}
                            domain={[0, 'dataMax']}
                            tickFormatter={(value) => `${value}`}
                        />
                        <YAxis
                            yAxisId="left"
                            dataKey="name"
                            type="category"
                            tickLine={false}
                            axisLine={false}
                            width={120}
                        />
                        <YAxis
                            yAxisId="right"
                            orientation="right"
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
                                    const { name, count, value } = payload[0].payload;
                                    return (
                                        <div className="p-2 bg-background border rounded-lg shadow-sm">
                                            <p className="font-bold">{name}</p>
                                            <p style={{ color: 'hsl(var(--secondary-foreground))' }}>{`Deal Count: ${count}`}</p>
                                            <p style={{ color: 'hsl(var(--primary))' }}>{`Pipeline Value: R ${new Intl.NumberFormat('en-ZA').format(value)}`}</p>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Legend />
                        <Bar yAxisId="left" dataKey="count" name="Deal Count" fill="hsl(var(--secondary-foreground))" radius={[0, 4, 4, 0]} >
                           <LabelList 
                                dataKey="count" 
                                position="right"
                                offset={5}
                                formatter={(value: number) => value > 0 ? value : ''}
                                className="fill-foreground font-medium"
                            />
                        </Bar>
                         <Bar yAxisId="left" dataKey="value" name="Pipeline Value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]}>
                            <LabelList 
                                dataKey="value" 
                                position="right"
                                offset={5}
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

  return (
    <div className="space-y-6">
        {renderCurrencyBarChart(
            "Broker Pipeline Value", 
            `Total Pipeline Value: R ${new Intl.NumberFormat('en-ZA').format(totalPipelineValue)}`,
            totalPipelineData
        )}
        {renderCurrencyBarChart(
            "Broker Deals Concluded (Invoiced)",
            `Total Concluded Value: R ${new Intl.NumberFormat('en-ZA').format(totalConcludedValue)}`,
            concludedDealsData
        )}
        {renderPercentageBarChart(
            "Broker Closing Ratio",
            "Ratio of concluded deal value to total pipeline value (active + concluded).",
            closingRatioData
        )}
        {renderStatusStackedBarChart(
            "Lost & On Hold Deals per Broker",
            `Total Lost: ${totalLostDeals} | Total On Hold: ${totalOnHoldDeals}`,
            lostAndOnHoldDealsData
        )}
        {renderDealCountAndValueChart(
            "Broker Activity (Deal Count vs Value)",
            `Total Active Deals: ${totalActiveDeals}. Sorted by Deal Count.`,
            dealCountAndValueData
        )}
    </div>
  );
}
