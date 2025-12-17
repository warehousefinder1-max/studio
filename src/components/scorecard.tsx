'use client';

import { useState } from 'react';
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
import { ClipboardCheck, Star, Zap, TrendingUp, Award } from 'lucide-react';
import { Separator } from './ui/separator';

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

export function Scorecard() {
  const [isOpen, setIsOpen] = useState(false);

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
              <ScorecardRow icon={Star} title="Top Performer">
                <p>...</p>
              </ScorecardRow>
              <Separator />
              <ScorecardRow icon={Zap} title="Most Active Broker">
                <p>...</p>
              </ScorecardRow>
               <Separator />
              <ScorecardRow icon={TrendingUp} title="Highest Closing Ratio">
                 <p>...</p>
              </ScorecardRow>
               <Separator />
               <ScorecardRow icon={Award} title="Largest Deal in Pipeline">
                 <p>...</p>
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
