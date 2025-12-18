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
import { ClipboardCheck, Star, Zap, TrendingUp, Award, Frown, RotateCcw, Target } from 'lucide-react';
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
        <div className="perspective-1000 w-full h-48">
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
                                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                            </CardHeader>
                            <CardContent className="p-4 pt-0">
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
    
    const calculatedScores = brokers.map(broker => {
        const stats = brokerStats[broker];
        const avgVelocity = stats.concludedCount > 0 ? stats.totalVelocity / stats.concludedCount : 0;
        
        const score = avgVelocity > 0 ? stats.concludedValue / avgVelocity : 0;

        return {
            name: broker,
            score: score,
            closingRatio: (stats.concludedValue + stats.pipelineValue > 0) ? (stats.concludedValue / (stats.concludedValue + stats.pipelineValue)) * 100 : 0,
            avgVelocity: avgVelocity,
            pipelineValue: stats.pipelineValue,
            activeCount: stats.activeCount,
        };
    });

    const elephantHunterData = brokers.map(broker => {
        const stats = brokerStats[broker];
        if (stats.activeCount === 0 || stats.pipelineValue === 0) {
            return { name: broker, ratio: 0, largestDealValue: 0 };
        }
        const activeDeals = stats.deals.filter(d => d.Stage !== 'Deal Concluded');
        const largestDeal = activeDeals.reduce((max, deal) => (deal.Est_Commission_ZAR > max.Est_Commission_ZAR ? deal : max), { Est_Commission_ZAR: 0 } as Deal);
        
        return {
            name: broker,
            ratio: (largestDeal.Est_Commission_ZAR / stats.pipelineValue) * 100,
            largestDealValue: largestDeal.Est_Commission_ZAR,
        };
    }).sort((a,b) => b.ratio - a.ratio);

    const elephantHunter = elephantHunterData.length > 0 ? elephantHunterData[0] : null;

    const scores = calculatedScores.sort((a, b) => b.score - a.score);

    const topPerformers = scores.slice(0, 3).map(p => {
        const details = calculatedScores.find(cs => cs.name === p.name);
        return { ...p, details };
    });
    
    const laziestBroker = scores.length > 0 ? scores[scores.length - 1].name : 'N/A';
    
    const mostActive = calculatedScores.length > 0 ? [...calculatedScores].sort((a, b) => b.activeCount - a.activeCount)[0] : null;
    const highestClosingRatio = calculatedScores.length > 0 ? [...calculatedScores].sort((a, b) => b.closingRatio - a.closingRatio)[0] : null;

    const largestDealInPipeline = deals
        .filter(d => d.Stage !== 'Deal Concluded' && d.Est_Commission_ZAR > 0)
        .reduce((max, deal) => (deal.Est_Commission_ZAR > max.Est_Commission_ZAR ? deal : max), { Est_Commission_ZAR: 0 } as Deal);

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
        largestDealInPipeline: {
            broker: largestDealInPipeline?.Broker_Name || 'N/A',
            value: largestDealInPipeline?.Est_Commission_ZAR || 0,
        },
        elephantHunter
    };
    
  }, [deals, companyAverageVelocity]);

  const starColors = ["text-yellow-400", "text-gray-400", "text-gray-400"];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="rounded-full">
          <ClipboardCheck className="h-4 w-4" />
          <span className="sr-only">Scorecard</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>Broker Scorecard</DialogTitle>
          <DialogDescription>
            AI-powered insights into broker performance, updated currently.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {scorecardData?.topPerformers.map((performer, index) => (
                 <MetricCard
                    key={performer.name}
                    icon={() => <Star className={cn("h-4 w-4", starColors[index])} />}
                    title={`#${index + 1} Top Performer`}
                    value={performer.name}
                    description={`R ${new Intl.NumberFormat('en-ZA', { maximumFractionDigits: 0 }).format(performer.score)} / day`}
                    backContent={
                        <p className="text-muted-foreground text-sm">
                            This score reflects the Rand value generated per day. It's a direct measure of earning efficiency, calculated across all concluded deals in the dataset.
                        </p>
                    }
                />
            ))}
            <MetricCard
                icon={Frown}
                title="Laziest Broker"
                value={scorecardData?.laziestBroker || '...'}
                description="Lowest overall performance"
                backContent={
                    <p className="text-muted-foreground text-sm">
                        This broker has the lowest performance score, blending concluded deal value and closing speed. They should consider a career at Clicks.
                    </p>
                }
            />
            <MetricCard
                icon={Zap}
                title="Most Active"
                value={scorecardData?.mostActive.name || '...'}
                description={`${scorecardData?.mostActive.count || 0} active deals`}
                backContent={
                    <p className="text-muted-foreground text-sm">
                        This broker has the highest number of deals currently in their active pipeline, indicating a high level of ongoing activity.
                    </p>
                }
            />
            <MetricCard
                icon={TrendingUp}
                title="Highest Closing Ratio"
                value={scorecardData?.highestClosingRatio.name || '...'}
                description={`${scorecardData?.highestClosingRatio.ratio || 0}% ratio`}
                backContent={
                    <p className="text-muted-foreground text-sm">
                        This broker is the most effective at converting pipeline value into concluded deals, based on the ratio of concluded commission to total commission (concluded + pipeline).
                    </p>
                }
            />
            <MetricCard
                icon={Award}
                title="Largest Deal in Pipeline"
                value={`R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(scorecardData?.largestDealInPipeline.value || 0)}`}
                description={`Held by ${scorecardData?.largestDealInPipeline.broker || 'N/A'}`}
                backContent={
                    <p className="text-muted-foreground text-sm">
                        This represents the single largest deal by estimated commission currently in the pipeline across all brokers.
                    </p>
                }
            />
             {scorecardData?.elephantHunter && (
                 <MetricCard
                    icon={Target}
                    title="Elephant Hunter"
                    value={scorecardData.elephantHunter.name}
                    description={`R ${new Intl.NumberFormat('en-ZA', { notation: 'compact', compactDisplay: 'short' }).format(scorecardData.elephantHunter.largestDealValue || 0)} deal`}
                    backContent={
                        <p className="text-muted-foreground text-sm">
                            This broker has the highest percentage of their pipeline value concentrated in a single deal ({Math.round(scorecardData.elephantHunter.ratio || 0)}%). This highlights a dependency on one major opportunity.
                        </p>
                    }
                />
            )}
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
