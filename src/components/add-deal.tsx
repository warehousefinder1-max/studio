'use client';

import React, { useState } from 'react';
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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PlusCircle, Check, ChevronsUpDown } from 'lucide-react';
import { dealNotes, dealStages, leadSources } from '@/lib/types';
import type { Deal, LeadSource } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from './ui/command';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';

interface AddDealProps {
  brokers: string[];
  onAddDeal: (data: Omit<Deal, 'Deal_ID' | 'Date_Created' | 'ClosedDate'>) => void;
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
  const [isOpen, setIsOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [allBrokers, setAllBrokers] = useState<string[]>(brokers);

  React.useEffect(() => {
    setAllBrokers(brokers);
  }, [brokers]);

  const { register, handleSubmit, control, reset, setValue, watch, formState: { errors } } = useForm<AddDealFormData>({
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

  const selectedBroker = watch('Broker_Name');

  const onSubmit = (data: AddDealFormData) => {
    onAddDeal(data as Omit<Deal, 'Deal_ID' | 'Date_Created' | 'ClosedDate'>);
    reset();
    setIsOpen(false);
  };

  const handleBrokerSelect = (currentValue: string) => {
      const brokerValue = allBrokers.find(b => b.toLowerCase() === currentValue.toLowerCase()) || '';
      setValue("Broker_Name", currentValue === (selectedBroker || "").toLowerCase() ? "" : brokerValue, { shouldValidate: true })
      setPopoverOpen(false)
  };

  const handleCreateBroker = (newBroker: string) => {
    if (newBroker && !allBrokers.find(b => b.toLowerCase() === newBroker.toLowerCase())) {
        const updatedBrokers = [...allBrokers, newBroker].sort();
        setAllBrokers(updatedBrokers);
    }
    setValue("Broker_Name", newBroker, { shouldValidate: true });
    setPopoverOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
            setAllBrokers(brokers); // Reset brokers on close
            reset();
        }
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
            {errors.Property_Client && <p className="text-xs text-destructive">{errors.Property_Client.message}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="Broker_Name">Broker</Label>
            <Controller
              name="Broker_Name"
              control={control}
              render={({ field }) => (
                <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={popoverOpen}
                      className="w-full justify-between"
                    >
                      {field.value
                        ? allBrokers.find(b => b.toLowerCase() === field.value.toLowerCase()) || field.value
                        : "Select or create broker..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[280px] p-0">
                    <Command>
                      <CommandInput
                        placeholder="Search or add broker..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && e.currentTarget.value) {
                            e.preventDefault();
                            handleCreateBroker(e.currentTarget.value);
                          }
                        }}
                      />
                      <CommandEmpty>No broker found. Press Enter to add.</CommandEmpty>
                      <ScrollArea className="h-[200px]">
                        <CommandGroup>
                          {allBrokers.map((broker) => (
                            <CommandItem
                              key={broker}
                              value={broker}
                              onSelect={(currentValue) => {
                                field.onChange(currentValue === field.value ? '' : currentValue);
                                setPopoverOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  field.value && field.value.toLowerCase() === broker.toLowerCase() ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {broker}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </ScrollArea>
                    </Command>
                  </PopoverContent>
                </Popover>
              )}
            />
            {errors.Broker_Name && <p className="text-xs text-destructive">{errors.Broker_Name.message}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="Stage">Deal Stage</Label>
            <Controller
              name="Stage"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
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
            {errors.Stage && <p className="text-xs text-destructive">{errors.Stage.message}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="Status">Deal Status</Label>
            <Controller
              name="Status"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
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
            {errors.Status && <p className="text-xs text-destructive">{errors.Status.message}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="leadSource">Lead Source</Label>
            <Controller
              name="leadSource"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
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
            {errors.leadSource && <p className="text-xs text-destructive">{errors.leadSource.message}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="Est_Commission_ZAR">Est. Commission (ZAR)</Label>
            <Input id="Est_Commission_ZAR" type="number" {...register('Est_Commission_ZAR')} />
            {errors.Est_Commission_ZAR && <p className="text-xs text-destructive">{errors.Est_Commission_ZAR.message}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="Commission_Parked">Commission Parked (ZAR)</Label>
            <Input id="Commission_Parked" type="number" {...register('Commission_Parked')} />
            {errors.Commission_Parked && <p className="text-xs text-destructive">{errors.Commission_Parked.message}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button type="submit">Add Deal</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
