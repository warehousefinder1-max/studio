'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { calculateHealth } from '@/lib/diagnostics';
import { Deal, dealNotes, dealStages, leadSources, LeadSource } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Building, CalendarIcon, Target, User, StickyNote, CircleDollarSign, Contact, Mail, Phone, Save, Users } from 'lucide-react';
import { SuggestedOutreach } from './suggested-outreach';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from './ui/input';
import { useToast } from '@/hooks/use-toast';


interface DealCardProps {
  deal: Deal;
  onUpdate: (dealId: string, updatedFields: Partial<Deal>) => void;
  averageVelocity?: number;
}

export function DealCard({ deal, onUpdate, averageVelocity }: DealCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const health = calculateHealth(deal, averageVelocity);
  const { toast } = useToast();

  const [contactName, setContactName] = useState(deal.contactName || '');
  const [contactEmail, setContactEmail] = useState(deal.contactEmail || '');
  const [contactNumber, setContactNumber] = useState(deal.contactNumber || '');
  const [leadSource, setLeadSource] = useState<LeadSource | undefined>(deal.leadSource);

  const badgeClassMap = {
    red: 'bg-status-red/10 text-status-red border-status-red/20',
    orange: 'bg-status-orange/10 text-status-orange border-status-orange/20',
    yellow: 'bg-status-yellow/10 text-status-yellow border-status-yellow/20',
    green: 'bg-status-green/10 text-status-green border-status-green/20',
    gray: 'bg-status-gray/10 text-status-gray border-status-gray/20',
  };
  
  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      onUpdate(deal.Deal_ID, { ClosedDate: date.toISOString() });
    }
  };

  const handleSelectChange = (name: 'Stage' | 'Status') => (value: string) => {
    onUpdate(deal.Deal_ID, { [name]: value });
  };
  
  const handleCommissionChange = (fieldName: 'Est_Commission_ZAR' | 'Commission_Parked') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numberValue = parseFloat(value);
    if (!isNaN(numberValue)) {
      onUpdate(deal.Deal_ID, { [fieldName]: numberValue });
    }
  };

  const handleSaveContact = () => {
    onUpdate(deal.Deal_ID, {
        contactName,
        contactEmail,
        contactNumber,
        leadSource,
    });
    toast({ title: 'Contact info saved!' });
    setIsFlipped(false);
  };

  const cardVariants = {
    front: { rotateY: 0 },
    back: { rotateY: 180 },
  };

  return (
    <div className="perspective-1000 w-full h-[580px]">
         <motion.div
            className="relative w-full h-full"
            style={{ transformStyle: 'preserve-3d' }}
            initial={false}
            animate={isFlipped ? 'back' : 'front'}
            variants={cardVariants}
            transition={{ duration: 0.6 }}
        >
            {/* Front of the card */}
            <div className="absolute w-full h-full" style={{ backfaceVisibility: 'hidden' }}>
                <Card className="flex flex-col h-full hover:shadow-lg transition-shadow duration-300 bg-card border-border">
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
                        <div className="space-y-1">
                        <Label htmlFor={`deal-stage-${deal.Deal_ID}`} className="flex items-center gap-1.5 text-xs text-muted-foreground"><Target size={14}/> Deal Stage</Label>
                        <Select onValueChange={handleSelectChange('Stage')} defaultValue={deal.Stage}>
                            <SelectTrigger id={`deal-stage-${deal.Deal_ID}`} className="h-9">
                            <SelectValue placeholder="Select stage" />
                            </SelectTrigger>
                            <SelectContent>
                            {dealStages.map(stage => <SelectItem key={stage} value={stage}>{stage}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        </div>
                        <div className="space-y-1">
                        <Label htmlFor={`deal-notes-${deal.Deal_ID}`} className="flex items-center gap-1.5 text-xs text-muted-foreground"><StickyNote size={14}/> Deal Notes</Label>
                        <Select onValueChange={handleSelectChange('Status')} defaultValue={deal.Status}>
                            <SelectTrigger id={`deal-notes-${deal.Deal_ID}`} className="h-9">
                            <SelectValue placeholder="Select note" />
                            </SelectTrigger>
                            <SelectContent>
                            {dealNotes.map(note => <SelectItem key={note} value={note}>{note}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        </div>
                        <div>
                            <Label htmlFor={`closeddate-${deal.Deal_ID}`} className="flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarIcon size={14}/> Closed Date</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-full justify-start text-left font-normal h-9",
                                            !deal.ClosedDate && "text-muted-foreground"
                                        )}
                                    >
                                        {deal.ClosedDate ? format(new Date(deal.ClosedDate), "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={deal.ClosedDate ? new Date(deal.ClosedDate) : undefined}
                                        onSelect={handleDateChange}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                        <div className="text-sm text-muted-foreground pt-2 border-t">
                        <div className="space-y-2">
                            <div>
                            <Label htmlFor={`commission-${deal.Deal_ID}`} className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1"><CircleDollarSign size={14}/> Est. Commission</Label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground text-sm">R</span>
                                <Input
                                    id={`commission-${deal.Deal_ID}`}
                                    type="number"
                                    value={deal.Est_Commission_ZAR}
                                    onChange={handleCommissionChange('Est_Commission_ZAR')}
                                    className="h-9 pl-7"
                                    />
                            </div>
                            </div>
                            <div>
                            <Label htmlFor={`commission-parked-${deal.Deal_ID}`} className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1"><CircleDollarSign size={14}/> Commission Parked</Label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground text-sm">R</span>
                                <Input
                                    id={`commission-parked-${deal.Deal_ID}`}
                                    type="number"
                                    value={deal.Commission_Parked || ''}
                                    onChange={handleCommissionChange('Commission_Parked')}
                                    placeholder="0"
                                    className="h-9 pl-7"
                                    />
                            </div>
                            </div>
                        </div>
                        <p className="flex justify-between items-center mt-2">
                            <span className="font-medium flex items-center gap-1">Date Created:</span>
                            <span>{format(new Date(deal.Date_Created), "PPP")}</span>
                        </p>
                        </div>
                    </CardContent>
                    <CardFooter className="bg-muted/50 p-4 rounded-b-lg mt-auto">
                        <div className="flex justify-between items-center w-full">
                            <p className="font-bold text-sm text-foreground">{health.prescription}</p>
                            <div className='flex gap-2'>
                                {health.diagnosis === 'Ghost' && <SuggestedOutreach deal={deal} health={health} />}
                                <Button size="sm" variant="outline" onClick={() => setIsFlipped(true)}>
                                    <Contact className="mr-2 h-4 w-4"/> Contact
                                </Button>
                            </div>
                        </div>
                    </CardFooter>
                </Card>
            </div>
            
            {/* Back of the card */}
            <div className="absolute w-full h-full" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                <Card className="flex flex-col h-full bg-card border-border">
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle className="font-headline text-lg">Contact Details</CardTitle>
                            <Button variant="ghost" size="sm" onClick={() => setIsFlipped(false)}>Back to Deal</Button>
                        </div>
                         <p className="text-sm text-muted-foreground">{deal.Property_Client}</p>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-4">
                        <div className="space-y-1">
                            <Label htmlFor={`contact-name-${deal.Deal_ID}`} className="flex items-center gap-1.5 text-xs text-muted-foreground"><User size={14}/> Contact Name</Label>
                            <Input id={`contact-name-${deal.Deal_ID}`} value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="e.g. Jane Doe"/>
                        </div>
                        <div className="space-y-1">
                             <Label htmlFor={`contact-email-${deal.Deal_ID}`} className="flex items-center gap-1.5 text-xs text-muted-foreground"><Mail size={14}/> Email Address</Label>
                            <Input id={`contact-email-${deal.Deal_ID}`} type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="e.g. jane.doe@example.com" />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor={`contact-number-${deal.Deal_ID}`} className="flex items-center gap-1.5 text-xs text-muted-foreground"><Phone size={14}/> Phone Number</Label>
                            <Input id={`contact-number-${deal.Deal_ID}`} type="tel" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} placeholder="e.g. +27 82 123 4567" />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor={`lead-source-${deal.Deal_ID}`} className="flex items-center gap-1.5 text-xs text-muted-foreground"><Users size={14}/> Lead Source</Label>
                             <Select onValueChange={(value) => setLeadSource(value as LeadSource)} defaultValue={leadSource}>
                                <SelectTrigger id={`lead-source-${deal.Deal_ID}`}>
                                    <SelectValue placeholder="Select lead source" />
                                </SelectTrigger>
                                <SelectContent>
                                {(leadSources as readonly string[]).map(source => (
                                    <SelectItem key={source} value={source}>{source}</SelectItem>
                                ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                    <CardFooter className="bg-muted/50 p-4 rounded-b-lg mt-auto">
                        <Button className="w-full" onClick={handleSaveContact}>
                            <Save className="mr-2 h-4 w-4" /> Save Contact
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </motion.div>
    </div>
  );
}
