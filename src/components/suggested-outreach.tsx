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
} from '@/components/ui/dialog';
import { getSuggestedOutreach } from '@/lib/actions';
import type { Deal, DealHealth } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Copy, Sparkles, Send } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';

interface SuggestedOutreachProps {
  deal: Deal;
  health: DealHealth;
}

interface OutreachContent {
  subject: string;
  body: string;
}

export function SuggestedOutreach({ deal, health }: SuggestedOutreachProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [outreach, setOutreach] = useState<OutreachContent | null>(null);
  const { toast } = useToast();

  const handleGenerate = async () => {
    setIsLoading(true);
    setIsOpen(true);
    const result = await getSuggestedOutreach(deal, health);
    if (result.success && result.data) {
      setOutreach(result.data);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
      setIsOpen(false);
    }
    setIsLoading(false);
  };
  
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied to clipboard!' });
  };


  return (
    <>
      <Button size="sm" variant="secondary" onClick={handleGenerate}>
        <Sparkles className="mr-2 h-4 w-4" />
        Email
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-headline">
              <Sparkles className="text-primary" />
              Suggested Outreach Email
            </DialogTitle>
            <DialogDescription>
              AI-generated email for {deal.Property_Client}. Review and edit before sending.
            </DialogDescription>
          </DialogHeader>
          {isLoading ? (
            <div className="flex items-center justify-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : outreach ? (
            <div className="space-y-4 py-4">
              <div className="relative">
                <Input value={outreach.subject} readOnly/>
                <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={() => handleCopy(outreach.subject)}>
                  <Copy size={16} />
                </Button>
              </div>
              <div className="relative">
                <Textarea value={outreach.body} readOnly rows={10} />
                 <Button variant="ghost" size="icon" className="absolute right-1 top-1 h-7 w-7" onClick={() => handleCopy(outreach.body)}>
                  <Copy size={16} />
                </Button>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>Close</Button>
            <Button asChild>
                <a href={`mailto:?subject=${encodeURIComponent(outreach?.subject || '')}&body=${encodeURIComponent(outreach?.body || '')}`} >
                    <Send className="mr-2 h-4 w-4" /> Open in Email Client
                </a>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
