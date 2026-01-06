'use client';

import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PlusCircle, UserPlus } from 'lucide-react';
import { dealNotes, dealStages, leadSources } from '@/lib/types';
import type { Deal } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface AddDealProps {
  brokers: string[];
  onAddDeal: (data: Omit<Deal, 'Deal_ID' | 'Date_Created' | 'ClosedDate' | 'id'>) => void;
}

const addDealSchema = z.object({
  Property_Client: z.string().min(1, { message: 'Property Client is required.' }),
  Broker_Name: z.string().min(1, { message: 'Broker Name is required.' }),
  Stage: z.string().min(1, { message: 'Deal Stage is required.' }),
  Status: z.string().min(1, { message: 'Deal Status is required.' }),
  Est_Commission_ZAR: z.coerce.number().min(0, { message: 'Estimated Commission must be a positive number.' }),
  Commission_Parked: z.coerce.number().min(0).optional(),
  leadSource: z.string().min(1, { message: 'Lead Source is required.' }),
});

type AddDealFormData = z.infer<typeof addDealSchema>;

export function AddDeal({ brokers, onAddDeal }: AddDealProps) {
  const [isDealOpen, setIsDealOpen] = useState(false);
  const [isBrokerOpen, setIsBrokerOpen] = useState(false);
  const [allBrokers, setAllBrokers] = useState<string[]>(brokers);
  const [newBrokerName, setNewBrokerName] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    setAllBrokers(brokers.sort());
  }, [brokers]);

  const { register, handleSubmit, control, reset, setValue } = useForm<AddDealFormData>({
    resolver: zodResolver(addDealSchema),
    defaultValues: {
      Property_Client: '',
      Broker_Name: '',
      Stage: '',
      Status: '',
      Est_Commission_ZAR: 0,
      Commission_Parked: 0,
      leadSource: '',
    }
  });

  const onSubmit = (data: AddDealFormData) => {
    onAddDeal(data as Omit<Deal, 'Deal_ID' | 'Date_Created' | 'ClosedDate' | 'id'>);
    reset();
    setIsDealOpen(false);
  };
  
  const handleAddNewBroker = () => {
    if (!newBrokerName) {
        toast({ variant: 'destructive', title: 'Error', description: 'Broker name cannot be empty.' });
        return;
    }
    if (allBrokers.find(b => b.toLowerCase() === newBrokerName.toLowerCase())) {
        toast({ variant: 'destructive', title: 'Error', description: 'Broker already exists.' });
        return;
    }
    const updatedBrokers = [...allBrokers, newBrokerName].sort();
    setAllBrokers(updatedBrokers);
    setValue("Broker_Name", newBrokerName, { shouldValidate: true });
    setNewBrokerName('');
    setIsBrokerOpen(false);
    toast({ title: 'Success', description: `Broker "${newBrokerName}" added.` });
  }

  return (
    <>
      <Dialog open={isDealOpen} onOpenChange={(open) => {
          setIsDealOpen(open);
          if (!open) reset();
      }}>
        <DialogTrigger asChild>
          <Button variant="outline">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Deal
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add a New Deal</DialogTitle>
            <DialogDescription>
              Enter the details for the new deal.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="Property_Client">Property Client</Label>
              <Input id="Property_Client" {...register('Property_Client')} />
            </div>

            <div className="grid gap-2">
                <Label>Broker</Label>
                <div className="flex gap-2">
                     <Controller
                        name="Broker_Name"
                        control={control}
                        render={({ field }) => (
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a broker" />
                                </SelectTrigger>
                                <SelectContent>
                                    {allBrokers.map(broker => (
                                    <SelectItem key={broker} value={broker}>{broker}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    />
                    <AlertDialog open={isBrokerOpen} onOpenChange={setIsBrokerOpen}>
                        <AlertDialogTrigger asChild>
                            <Button variant="outline" size="icon" className="shrink-0">
                                <UserPlus className="h-4 w-4" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Add New Broker</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Enter the name of the new broker to add them to the list.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <div className="py-4">
                                <Label htmlFor="new-broker-name">Broker Name</Label>
                                <Input 
                                    id="new-broker-name" 
                                    value={newBrokerName}
                                    onChange={(e) => setNewBrokerName(e.target.value)}
                                    placeholder="e.g. John Smith"
                                />
                            </div>
                            <AlertDialogFooter>
                                <Button variant="outline" onClick={() => setIsBrokerOpen(false)}>Cancel</Button>
                                <AlertDialogAction onClick={handleAddNewBroker}>Add Broker</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="Stage">Deal Stage</Label>
              <Controller
                name="Stage"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="Stage">
                      <SelectValue placeholder="Select a stage" />
                    </SelectTrigger>
                    <SelectContent>
                      {dealStages.map(stage => (
                        <SelectItem key={stage} value={stage}>{stage}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="Status">Deal Status</Label>
              <Controller
                name="Status"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="Status">
                      <SelectValue placeholder="Select a status" />
                    </SelectTrigger>
                    <SelectContent>
                      {dealNotes.map(note => (
                        <SelectItem key={note} value={note}>{note}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="leadSource">Lead Source</Label>
              <Controller
                name="leadSource"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="leadSource">
                      <SelectValue placeholder="Select a source" />
                    </SelectTrigger>
                    <SelectContent>
                      {(leadSources as readonly string[]).map(source => (
                        <SelectItem key={source} value={source}>{source}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="Est_Commission_ZAR">Est. Commission (ZAR)</Label>
              <Input id="Est_Commission_ZAR" type="number" {...register('Est_Commission_ZAR')} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="Commission_Parked">Commission Parked (ZAR)</Label>
              <Input id="Commission_Parked" type="number" {...register('Commission_Parked')} />
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline">Cancel</Button>
                </DialogClose>
              <Button type="submit">Add Deal</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
