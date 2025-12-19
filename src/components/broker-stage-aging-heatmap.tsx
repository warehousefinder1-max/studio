'use client';
import { useMemo } from 'react';
import { Deal, dealStages } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Flame, Snowflake, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';

interface BrokerStageAgingHeatmapProps {
  deals: (Deal & { velocity?: number })[];
}

const relevantStages = dealStages.filter(s => s !== 'Deal Concluded' && s !== 'Warm Lead');

export function BrokerStageAgingHeatmap({ deals }: BrokerStageAgingHeatmapProps) {
  const { heatmapData, teamAverage } = useMemo(() => {
    const stageBrokerAges: { [stage: string]: { [broker: string]: { totalDays: number; count: number; deals: { name: string; age: number }[] } } } = {};
    const teamStageAges: { [stage: string]: { totalDays: number; count: number } } = {};

    deals.forEach(deal => {
      const broker = deal.Broker_Name;
      const stage = deal.Stage;
      const age = deal.velocity || 0;

      if (!relevantStages.includes(stage)) return;

      // Broker specific
      if (!stageBrokerAges[stage]) stageBrokerAges[stage] = {};
      if (!stageBrokerAges[stage][broker]) stageBrokerAges[stage][broker] = { totalDays: 0, count: 0, deals: [] };
      stageBrokerAges[stage][broker].totalDays += age;
      stageBrokerAges[stage][broker].count += 1;
      stageBrokerAges[stage][broker].deals.push({ name: deal.Property_Client, age });

      // Team average
      if (!teamStageAges[stage]) teamStageAges[stage] = { totalDays: 0, count: 0 };
      teamStageAges[stage].totalDays += age;
      teamStageAges[stage].count += 1;
    });

    const teamAverage: { [stage: string]: number } = {};
    for (const stage in teamStageAges) {
      teamAverage[stage] = teamStageAges[stage].totalDays / teamStageAges[stage].count;
    }

    const brokers = Array.from(new Set(deals.map(d => d.Broker_Name))).sort();
    const heatmapData = brokers.map(broker => {
      const brokerData: { [stage: string]: { value: number | null, deals: { name: string; age: number }[] } } = {};
      relevantStages.forEach(stage => {
        const brokerStageData = stageBrokerAges[stage]?.[broker];
        brokerData[stage] = {
            value: brokerStageData ? brokerStageData.totalDays / brokerStageData.count : null,
            deals: brokerStageData ? brokerStageData.deals : []
        };
      });
      return {
        broker,
        ...brokerData,
      };
    });

    return { heatmapData, teamAverage };
  }, [deals]);

  const getColor = (value: number | null, teamAvg: number) => {
    if (value === null) return 'bg-muted/20';
    if (value <= teamAvg * 0.8) return 'bg-status-green/80'; // Faster than avg
    if (value > teamAvg * 1.5) return 'bg-status-red/80'; // Much slower
    if (value > teamAvg * 1.2) return 'bg-status-orange/80'; // Slower
    return 'bg-status-yellow/80'; // About average
  };

  const Legend = () => (
    <div className="flex items-center justify-end gap-4 text-sm text-muted-foreground mt-4">
        <div className="flex items-center gap-2">
            <Snowflake className="h-4 w-4 text-status-red"/>
            <span>Slow</span>
        </div>
        <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-status-orange"/>
            <span>Average</span>
        </div>
        <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-status-green"/>
            <span>Fast</span>
        </div>
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Broker Stage Aging Heatmap</CardTitle>
        <CardDescription>
          Average days deals spend in each stage per broker, compared to the team average.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b">
                  <th className="p-2 text-left font-semibold text-muted-foreground sticky left-0 bg-card">Broker</th>
                  {relevantStages.map(stage => (
                    <th key={stage} className="p-2 text-center font-semibold text-muted-foreground whitespace-nowrap">
                       <Tooltip>
                            <TooltipTrigger>{stage}</TooltipTrigger>
                            <TooltipContent>
                                Team Avg: {teamAverage[stage] ? Math.round(teamAverage[stage]) : 'N/A'} days
                            </TooltipContent>
                        </Tooltip>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {heatmapData.map(({ broker, ...stages }) => (
                  <tr key={broker} className="border-b hover:bg-muted/50">
                    <td className="p-2 font-medium sticky left-0 bg-card">{broker}</td>
                    {relevantStages.map(stageKey => {
                      const stageData = stages[stageKey];
                      const value = stageData.value;
                      const avg = teamAverage[stageKey];
                      return (
                        <td key={stageKey} className="p-0.5">
                           <Tooltip>
                            <TooltipTrigger asChild>
                                 <div className={cn(
                                    "w-full h-10 flex items-center justify-center rounded-md text-white font-bold",
                                     getColor(value, avg)
                                 )}>
                                    {value !== null ? Math.round(value) : '-'}
                                 </div>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                                {value !== null ? (
                                    <div>
                                        <p className="font-bold">Avg: {Math.round(value)} days</p>
                                        {stageData.deals.length > 0 && (
                                            <>
                                                <hr className="my-2" />
                                                <p className="font-semibold mb-1">Contributing Deals:</p>
                                                <ScrollArea className="h-24">
                                                    <ul className="list-disc pl-4 text-left">
                                                        {stageData.deals.map((deal, i) => (
                                                            <li key={i}>{deal.name} ({Math.round(deal.age)} days)</li>
                                                        ))}
                                                    </ul>
                                                </ScrollArea>
                                            </>
                                        )}
                                    </div>
                                ) : 'No data'}
                            </TooltipContent>
                           </Tooltip>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TooltipProvider>
        <Legend />
      </CardContent>
    </Card>
  );
}
