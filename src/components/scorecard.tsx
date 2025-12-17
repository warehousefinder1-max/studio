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
import { ClipboardCheck, Star, Zap, TrendingUp, Award, Frown } from 'lucide-react';
import { Separator } from './ui/separator';
import type { Deal } from '@/lib/types';

const ScorecardRow = ({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) => (
  <div className="grid grid-cols-[auto_1fr] items-start gap-4">
    <div className="bg-muted rounded-full p-2">
      <Icon className="h-5 w-5 text-muted-foreground" />
    </div>
    <div>
      <p className="font-semibold text-foreground">{title}</p>
      <div className="text-sm text-muted-foreground mt-1">{children}</div>
    </div>
  </div>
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
        mostActive: mostActive ? `${mostActive.name} (${mostActive.activeCount} active deals)` : 'N/A',
        highestClosingRatio: highestClosingRatio ? `${highestClosingRatio.name} (${Math.round(highestClosingRatio.closingRatio)}%)` : 'N/A',
        largestDeal: largestDeal.Deal_ID ? `${largestDeal.Broker_Name} (R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(largestDeal.Est_Commission_ZAR)})` : 'N/A',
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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Broker Scorecard</DialogTitle>
          <DialogDescription>
            AI-powered insights into broker performance.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Performance Metrics</h3>
            <div className="space-y-4 rounded-lg border p-4">
              <ScorecardRow icon={Star} title="Top Performer (Sales Velocity Score)">
                <p>{scorecardData?.topPerformer || '...'}</p>
              </ScorecardRow>
              <Separator />
               <ScorecardRow icon={Frown} title="Laziest Broker">
                <p>{scorecardData?.laziestBroker || '...'}</p>
              </ScorecardRow>
              <Separator />
              <ScorecardRow icon={Zap} title="Most Active Broker">
                <p>{scorecardData?.mostActive || '...'}</p>
              </ScorecardRow>
               <Separator />
              <ScorecardRow icon={TrendingUp} title="Highest Closing Ratio">
                 <p>{scorecardData?.highestClosingRatio || '...'}</p>
              </ScorecardRow>
               <Separator />
               <ScorecardRow icon={Award} title="Largest Deal in Pipeline">
                 <p>{scorecardData?.largestDeal || '...'}</p>
              </ScorecardRow>
            </div>
          </div>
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
