'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClipboardCheck, Star, Zap, TrendingUp, Award, Frown } from 'lucide-react';
import type { Deal } from '@/lib/types';

const MetricCard = ({
  icon: Icon,
  title,
  value,
  description,
}: {
  icon: React.ElementType;
  title: string;
  value: React.ReactNode;
  description?: string;
}) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
    </CardContent>
  </Card>
);

interface ScorecardProps {
    deals: (Deal & { velocity?: number })[];
}

export function Scorecard({ deals }: ScorecardProps) {
  const [isOpen, setIsOpen] = useState(false);

  const scorecardData = useMemo(() => {
    if (deals.length === 0) return null;

    const brokerStats: { [key: string]: { concludedValue: number; pipelineValue: number; concludedCount: number; activeCount: number; totalVelocity: number; deals: Deal[] } } = {};
    const brokers = Array.from(new Set(deals.map(d => d.Broker_Name)));

    brokers.forEach(broker => {
        brokerStats[broker] = { concludedValue: 0, pipelineValue: 0, concludedCount: 0, activeCount: 0, totalVelocity: 0, deals: [] };
    });

    deals.forEach(deal => {
        if (!deal.Broker_Name) return;
        const stats = brokerStats[deal.Broker_Name];
        stats.deals.push(deal);

        if (deal.Stage === 'Deal Concluded') {
            stats.concludedValue += deal.Est_Commission_ZAR;
            stats.concludedCount += 1;
            if (deal.velocity) {
                stats.totalVelocity += deal.velocity;
            }
        } else {
            stats.pipelineValue += deal.Est_Commission_ZAR;
            stats.activeCount += 1;
        }
    });

    const calculatedScores = brokers.map(broker => {
        const stats = brokerStats[broker];
        const totalValue = stats.concludedValue + stats.pipelineValue;
        const closingRatio = totalValue > 0 ? (stats.concludedValue / totalValue) * 100 : 0;
        const avgVelocity = stats.concludedCount > 0 ? stats.totalVelocity / stats.concludedCount : Infinity;
        
        return {
            name: broker,
            closingRatio,
            avgVelocity,
            pipelineValue: stats.pipelineValue,
            activeCount: stats.activeCount,
        };
    });

    // Rank brokers
    const rankedByRatio = [...calculatedScores].sort((a, b) => b.closingRatio - a.closingRatio);
    const rankedByVelocity = [...calculatedScores].sort((a, b) => a.avgVelocity - b.avgVelocity);
    const rankedByPipeline = [...calculatedScores].sort((a, b) => b.pipelineValue - a.pipelineValue);

    const scores = brokers.map(broker => {
        const ratioRank = rankedByRatio.findIndex(b => b.name === broker) + 1;
        const velocityRank = rankedByVelocity.findIndex(b => b.name === broker) + 1;
        const pipelineRank = rankedByPipeline.findIndex(b => b.name === broker) + 1;
        // Lower rank is better. We weigh closing ratio and velocity higher.
        const totalScore = (ratioRank * 0.4) + (velocityRank * 0.4) + (pipelineRank * 0.2);
        return { name: broker, score: totalScore };
    }).sort((a, b) => a.score - b.score);

    const topPerformer = scores[0]?.name || 'N/A';
    const laziestBroker = scores[scores.length - 1]?.name || 'N/A';
    
    const mostActive = [...calculatedScores].sort((a, b) => b.activeCount - a.activeCount)[0];
    const highestClosingRatio = rankedByRatio[0];

    const largestDeal = deals
        .filter(d => d.Stage !== 'Deal Concluded')
        .reduce((max, deal) => deal.Est_Commission_ZAR > max.Est_Commission_ZAR ? deal : max, { Est_Commission_ZAR: 0 } as Deal);

    return {
        topPerformer,
        laziestBroker,
        mostActive: {
            name: mostActive ? mostActive.name : 'N/A',
            count: mostActive ? mostActive.activeCount : 0,
        },
        highestClosingRatio: {
            name: highestClosingRatio ? highestClosingRatio.name : 'N/A',
            ratio: highestClosingRatio ? Math.round(highestClosingRatio.closingRatio) : 0,
        },
        largestDeal: {
            broker: largestDeal.Deal_ID ? largestDeal.Broker_Name : 'N/A',
            value: largestDeal.Est_Commission_ZAR || 0,
        }
    };
    
  }, [deals]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="rounded-full">
          <ClipboardCheck className="h-4 w-4" />
          <span className="sr-only">Scorecard</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Broker Scorecard</DialogTitle>
          <DialogDescription>
            AI-powered insights into broker performance.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <MetricCard
                icon={Star}
                title="Top Performer"
                value={scorecardData?.topPerformer || '...'}
                description="Based on Sales Velocity Score"
            />
            <MetricCard
                icon={Frown}
                title="Laziest Broker"
                value={scorecardData?.laziestBroker || '...'}
                description="Lowest overall performance"
            />
            <MetricCard
                icon={Zap}
                title="Most Active"
                value={scorecardData?.mostActive.name || '...'}
                description={`${scorecardData?.mostActive.count || 0} active deals`}
            />
            <MetricCard
                icon={TrendingUp}
                title="Highest Closing Ratio"
                value={scorecardData?.highestClosingRatio.name || '...'}
                description={`${scorecardData?.highestClosingRatio.ratio || 0}% ratio`}
            />
            <MetricCard
                icon={Award}
                title="Largest Deal in Pipeline"
                value={`R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(scorecardData?.largestDeal.value || 0)}`}
                description={`Held by ${scorecardData?.largestDeal.broker || 'N/A'}`}
            />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
