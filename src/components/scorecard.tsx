'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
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
import { ClipboardCheck, Star, Zap, TrendingUp, Award, Frown, RotateCcw } from 'lucide-react';
import type { Deal } from '@/lib/types';
import { cn } from '@/lib/utils';

const MetricCard = ({
  icon: Icon,
  title,
  value,
  description,
  children,
  backContent,
}: {
  icon: React.ElementType;
  title: string;
  value: React.ReactNode;
  description?: string;
  children?: React.ReactNode;
  backContent?: React.ReactNode;
}) => {
    const [isFlipped, setIsFlipped] = useState(false);

    const cardVariants = {
        front: { rotateY: 0 },
        back: { rotateY: 180 },
    };

    return (
        <div className="perspective-1000 w-full h-40">
            <motion.div
                className="relative w-full h-full"
                style={{ transformStyle: 'preserve-3d' }}
                initial={false}
                animate={isFlipped ? 'back' : 'front'}
                variants={cardVariants}
                transition={{ duration: 0.5 }}
            >
                {/* Front */}
                <div className="absolute w-full h-full" style={{ backfaceVisibility: 'hidden' }}>
                    <Card className="w-full h-full flex flex-col">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{title}</CardTitle>
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="flex-grow flex flex-col justify-center">
                        <div className="text-2xl font-bold">{value}</div>
                        {description && <p className="text-xs text-muted-foreground">{description}</p>}
                        </CardContent>
                        {backContent && (
                            <Button variant="ghost" size="icon" className="absolute bottom-1 right-1 h-7 w-7" onClick={() => setIsFlipped(true)}>
                                <RotateCcw className="h-4 w-4 text-muted-foreground" />
                            </Button>
                        )}
                    </Card>
                </div>
                {/* Back */}
                {backContent && (
                    <div className="absolute w-full h-full" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                        <Card className="w-full h-full flex flex-col">
                            <CardHeader>
                                <CardTitle className="text-sm font-medium">Score Breakdown</CardTitle>
                            </CardHeader>
                            <CardContent className="flex-grow flex flex-col items-start justify-center text-xs text-muted-foreground">
                                {backContent}
                            </CardContent>
                             <Button variant="ghost" size="icon" className="absolute bottom-1 right-1 h-7 w-7" onClick={() => setIsFlipped(false)}>
                                <RotateCcw className="h-4 w-4 text-muted-foreground" />
                            </Button>
                        </Card>
                    </div>
                )}
            </motion.div>
        </div>
    )
};

interface ScorecardProps {
    deals: (Deal & { velocity?: number })[];
    companyAverageVelocity?: number;
}

export function Scorecard({ deals, companyAverageVelocity }: ScorecardProps) {
  const [isOpen, setIsOpen] = useState(false);

  const scorecardData = useMemo(() => {
    if (deals.length === 0) return null;

    const brokerStats: { [key: string]: { concludedValue: number; pipelineValue: number; concludedCount: number; activeCount: number; totalVelocity: number; deals: Deal[] } } = {};
    const brokers = Array.from(new Set(deals.map(d => d.Broker_Name)));

    brokers.forEach(broker => {
        brokerStats[broker] = { concludedValue: 0, pipelineValue: 0, concludedCount: 0, activeCount: 0, totalVelocity: 0, deals: [] };
    });

    let totalConcludedValue = 0;
    let totalPipelineValue = 0;
    let totalConcludedCount = 0;

    deals.forEach(deal => {
        if (!deal.Broker_Name) return;
        const stats = brokerStats[deal.Broker_Name];
        stats.deals.push(deal);

        if (deal.Stage === 'Deal Concluded') {
            stats.concludedValue += deal.Est_Commission_ZAR;
            stats.concludedCount += 1;
            totalConcludedValue += deal.Est_Commission_ZAR;
            totalConcludedCount += 1;
            if (deal.velocity) {
                stats.totalVelocity += deal.velocity;
            }
        } else {
            stats.pipelineValue += deal.Est_Commission_ZAR;
            stats.activeCount += 1;
            totalPipelineValue += deal.Est_Commission_ZAR;
        }
    });

    const companyAverageClosingRatio = (totalConcludedValue + totalPipelineValue > 0)
        ? (totalConcludedValue / (totalConcludedValue + totalPipelineValue)) * 100
        : 0;

    const companyAveragePipeline = brokers.length > 0
        ? totalPipelineValue / brokers.length
        : 0;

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
        const rawScore = (ratioRank * 0.4) + (velocityRank * 0.4) + (pipelineRank * 0.2);
        return { name: broker, score: Math.round(100 - rawScore * (100 / brokers.length)) };
    }).sort((a, b) => b.score - a.score);

    const topPerformers = scores.slice(0, 3).map(p => {
        const details = calculatedScores.find(cs => cs.name === p.name);
        return { ...p, details };
    });
    
    const laziestBroker = scores[scores.length - 1]?.name || 'N/A';
    
    const mostActive = [...calculatedScores].sort((a, b) => b.activeCount - a.activeCount)[0];
    const highestClosingRatio = rankedByRatio[0];

    const largestDeal = deals
        .filter(d => d.Stage !== 'Deal Concluded')
        .reduce((max, deal) => deal.Est_Commission_ZAR > max.Est_Commission_ZAR ? deal : max, { Est_Commission_ZAR: 0 } as Deal);

    return {
        topPerformers,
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
        },
        companyAverages: {
            velocity: companyAverageVelocity,
            closingRatio: companyAverageClosingRatio,
            pipelineValue: companyAveragePipeline,
        }
    };
    
  }, [deals, companyAverageVelocity]);

  const starColors = ["text-yellow-400", "text-gray-400", "text-yellow-600"];

  const getComparisonText = (value: number, average: number | undefined, higherIsBetter: boolean, unit: string = '') => {
    if (average === undefined) return ' (vs. avg. N/A)';
    const diff = value - average;
    const isBetter = higherIsBetter ? diff > 0 : diff < 0;
    const percentageDiff = average > 0 ? Math.abs(diff / average) * 100 : 0;

    return ` (vs. avg. ${Math.round(average)}${unit}) - <span class="${isBetter ? 'text-status-green' : 'text-status-red'}">${Math.round(percentageDiff)}% ${isBetter ? (higherIsBetter ? 'higher' : 'lower') : (higherIsBetter ? 'lower' : 'higher')}</span>`;
};


  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="rounded-full">
          <ClipboardCheck className="h-4 w-4" />
          <span className="sr-only">Scorecard</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Broker Scorecard</DialogTitle>
          <DialogDescription>
            AI-powered insights into broker performance, updated currently.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scorecardData?.topPerformers.map((performer, index) => (
                 <MetricCard
                    key={performer.name}
                    icon={() => <Star className={cn("h-4 w-4", starColors[index])} />}
                    title={`#${index + 1} Top Performer`}
                    value={performer.name}
                    description={`Sales Velocity Score: ${performer.score}`}
                    backContent={
                        performer.details ? (
                            <div className="space-y-2">
                                <p className="font-semibold text-foreground">Score based on:</p>
                                <p dangerouslySetInnerHTML={{ __html: `&bull; Closing Ratio: <strong>${Math.round(performer.details.closingRatio)}%</strong>${getComparisonText(performer.details.closingRatio, scorecardData.companyAverages.closingRatio, true, '%')}` }} />
                                <p dangerouslySetInnerHTML={{ __html: `&bull; Avg. Velocity: <strong>${isFinite(performer.details.avgVelocity) ? `${Math.round(performer.details.avgVelocity)} days` : 'N/A'}</strong>${getComparisonText(performer.details.avgVelocity, scorecardData.companyAverages.velocity, false, ' days')}` }} />
                                <p dangerouslySetInnerHTML={{ __html: `&bull; Pipeline Value: <strong>R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(performer.details.pipelineValue)}</strong>${getComparisonText(performer.details.pipelineValue, scorecardData.companyAverages.pipelineValue, true)}` }} />
                            </div>
                        ) : "Details not available."
                    }
                />
            ))}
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
