'use client';

import React from 'react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { calculateHealth } from '@/lib/diagnostics';
import type { Deal } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Building, CalendarIcon, DollarSign, Target, User } from 'lucide-react';
import { SuggestedOutreach } from './suggested-outreach';

interface DealCardProps {
  deal: Deal;
  onUpdate: (dealId: string, updatedFields: Partial<Deal>) => void;
}

export function DealCard({ deal, onUpdate }: DealCardProps) {
  const health = calculateHealth(deal);

  const badgeClassMap = {
    red: 'bg-status-red/10 text-status-red border-status-red/20',
    orange: 'bg-status-orange/10 text-status-orange border-status-orange/20',
    yellow: 'bg-status-yellow/10 text-status-yellow border-status-yellow/20',
    green: 'bg-status-green/10 text-status-green border-status-green/20',
    gray: 'bg-status-gray/10 text-status-gray border-status-gray/20',
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onUpdate(deal.Deal_ID, { [name]: Number(value) });
  };
  
  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      onUpdate(deal.Deal_ID, { LastContactDate: date.toISOString() });
    }
  };

  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow duration-300">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="font-headline text-lg mb-1">{deal.Property_Client}</CardTitle>
            <p className="text-sm text-muted-foreground flex items-center gap-2"><User size={14}/> {deal.Broker_Name}</p>
          </div>
          <Badge variant="outline" className={cn('capitalize font-bold', badgeClassMap[health.color])}>
            {health.diagnosis}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="grid grid-cols-2 gap-4">
            <div className='space-y-1'>
                <Label htmlFor={`tours-${deal.Deal_ID}`} className="flex items-center gap-1.5 text-xs text-muted-foreground"><Building size={14}/> Tours</Label>
                <Input
                    id={`tours-${deal.Deal_ID}`}
                    type="number"
                    name="TourCount"
                    defaultValue={deal.TourCount}
                    onBlur={handleInputChange}
                    className="h-9"
                    min="0"
                />
            </div>
             <div className='space-y-1'>
                <Label htmlFor={`offers-${deal.Deal_ID}`} className="flex items-center gap-1.5 text-xs text-muted-foreground"><Target size={14}/> Offers</Label>
                <Input
                    id={`offers-${deal.Deal_ID}`}
                    type="number"
                    name="OfferCount"
                    defaultValue={deal.OfferCount}
                    onBlur={handleInputChange}
                    className="h-9"
                    min="0"
                />
            </div>
        </div>
        <div>
            <Label htmlFor={`lastcontact-${deal.Deal_ID}`} className="flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarIcon size={14}/> Last Contact</Label>
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn(
                            "w-full justify-start text-left font-normal h-9",
                            !deal.LastContactDate && "text-muted-foreground"
                        )}
                    >
                        {deal.LastContactDate ? format(new Date(deal.LastContactDate), "PPP") : <span>Pick a date</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                    <Calendar
                        mode="single"
                        selected={deal.LastContactDate ? new Date(deal.LastContactDate) : undefined}
                        onSelect={handleDateChange}
                        initialFocus
                    />
                </PopoverContent>
            </Popover>
        </div>
        <div className="text-sm text-muted-foreground pt-2 border-t">
          <p className="flex justify-between">
            <span className="font-medium">Stage:</span>
            <span>{deal.Stage}</span>
          </p>
           <p className="flex justify-between items-center">
            <span className="font-medium flex items-center gap-1"><DollarSign size={14}/> Est. Commission:</span>
            <span>{new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(deal.Est_Commission_ZAR)}</span>
          </p>
        </div>
      </CardContent>
      <CardFooter className="bg-muted/50 p-4 rounded-b-lg mt-auto">
        <div className="flex justify-between items-center w-full">
            <p className="font-bold text-sm text-foreground">{health.prescription}</p>
            {health.diagnosis === 'Ghost' && <SuggestedOutreach deal={deal} health={health} />}
        </div>
      </CardFooter>
    </Card>
  );
}
