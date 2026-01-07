'use client';

import React, { useState, useEffect, useMemo } from 'react';
import type { Deal } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { AppHeader } from './header';
import { DealCard } from './deal-card';
import { FileQuestion, UploadCloud, Zap, FileText, X, Book } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { BrokerPerformanceChart } from './broker-performance-chart';
import { ScatterChart } from './scatter-chart';
import { ConcludedScatterChart } from './concluded-scatter-chart';
import { differenceInDays, subYears } from 'date-fns';
import { AddDeal } from './add-deal';
import { Scorecard } from './scorecard';
import { SalesVelocityPulseChart } from './sales-velocity-pulse-chart';
import { BrokerStageAgingHeatmap } from './broker-stage-aging-heatmap';
import { LeadAndWinRateCharts } from './lead-and-win-rate-charts';
import { Button } from './ui/button';
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { collection, doc, setDoc, addDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Papa from 'papaparse';

export type ViewType = 'cards' | 'graph' | 'scatter' | 'leads';
export type SortOrder = 'default' | 'date-desc' | 'date-asc' | 'value-desc' | 'value-asc';

export function Dashboard() {
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [showBanner, setShowBanner] = useState(true);
  
  const { user } = useUser();
  const firestore = useFirestore();

  // Firestore collection hook for deals
  const dealsCollectionRef = useMemoFirebase(() => collection(firestore, 'deals'), [firestore]);
  const { data: deals, loading: isLoading } = useCollection<Deal>(dealsCollectionRef);

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: userProfile } = useDoc(userDocRef);

  const isBroker = userProfile?.role === 'broker';
  const brokerName = user?.displayName;

  const [selectedBroker, setSelectedBroker] = useState<string>('All Brokers');
  const [view, setView] = useState<ViewType>('cards');
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');

  useEffect(() => {
    if (isBroker && brokerName) {
      setSelectedBroker(brokerName);
    } else {
      setSelectedBroker('All Brokers');
    }
  }, [isBroker, brokerName, deals]);
  
  const handleFileUpload = (file: File) => {
    Papa.parse<any>(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        if (results.errors.length > 0) {
          console.error('CSV parsing errors:', results.errors);
          toast({
            variant: 'destructive',
            title: 'Upload Failed',
            description: 'Error parsing CSV file. Please check the console for details.',
          });
          return;
        }

        const requiredHeaders = ['Deal_ID', 'Broker_Name', 'Property_Client', 'Stage', 'Status', 'Est_Commission_ZAR', 'Date_Created', 'leadSource'];
        const actualHeaders = results.meta.fields || [];
        const missingHeaders = requiredHeaders.filter(h => !actualHeaders.includes(h));

        if (missingHeaders.length > 0) {
          toast({
            variant: 'destructive',
            title: 'Upload Failed',
            description: `Missing required CSV headers: ${missingHeaders.join(', ')}`,
          });
          return;
        }
        
        const batch = writeBatch(firestore);
        const dealsToUpload: Deal[] = results.data.map((row) => ({
          Deal_ID: row.Deal_ID,
          Broker_Name: row.Broker_Name,
          Property_Client: row.Property_Client,
          Stage: row.Stage,
          Status: row.Status,
          Est_Commission_ZAR: (parseFloat(String(row.Est_Commission_ZAR).replace(/,/g, '')) || 0),
          Commission_Parked: (parseFloat(String(row.Commission_Parked).replace(/,/g, '')) || 0),
          Date_Created: new Date(row.Date_Created).toISOString(),
          ClosedDate: row.ClosedDate ? new Date(row.ClosedDate).toISOString() : null,
          contactName: row.contactName || '',
          contactEmail: row.contactEmail || '',
          contactNumber: row.contactNumber || '',
          leadSource: row.leadSource || 'Incoming',
        }));

        dealsToUpload.forEach(deal => {
            if (deal.Deal_ID) {
                const docRef = doc(firestore, 'deals', deal.Deal_ID);
                batch.set(docRef, deal, { merge: true });
            }
        });

        try {
            await batch.commit();
            toast({
                title: 'Success',
                description: `Successfully imported ${dealsToUpload.length} deals. Your data is now live in Firestore.`,
            });
        } catch (error: any) {
            console.error('Firestore batch commit error:', error);
            const permissionError = new FirestorePermissionError({
                path: 'deals',
                operation: 'create',
                requestResourceData: 'Batch CSV import'
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({
                variant: 'destructive',
                title: 'Upload Failed',
                description: error.message || 'Could not save the data to Firestore.',
            });
        }
      },
      error: (error: any) => {
        console.error('CSV parsing error:', error);
        toast({
          variant: 'destructive',
          title: 'Upload Failed',
          description: error.message || 'Could not parse the CSV file.',
        });
      },
    });
  };


  const handleUpdateDeal = (dealId: string, updatedFields: Partial<Deal>) => {
    if (!dealId) {
      toast({ variant: 'destructive', title: 'Error', description: 'Cannot update deal without a valid ID.'});
      return;
    }
    const dealDocRef = doc(firestore, 'deals', dealId);
    setDoc(dealDocRef, updatedFields, { merge: true })
        .catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
            path: dealDocRef.path,
            operation: 'update',
            requestResourceData: updatedFields
          });
          errorEmitter.emit('permission-error', permissionError);
        });
  };
  
  const handleAddDeal = (newDealData: Omit<Deal, 'Deal_ID' | 'Date_Created' | 'ClosedDate' | 'id'>) => {
    
    addDoc(collection(firestore, 'deals'), {
      ...newDealData,
      Date_Created: serverTimestamp(),
      ClosedDate: null,
    })
        .then((docRef) => {
            setDoc(docRef, { Deal_ID: docRef.id, id: docRef.id }, { merge: true });
            toast({
                title: 'Deal Added',
                description: `${newDealData.Property_Client} has been added successfully.`,
            });
        })
        .catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: 'deals',
                operation: 'create',
                requestResourceData: newDealData
            });
            errorEmitter.emit('permission-error', permissionError);
        });
  };


  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  const brokers = useMemo(() => {
    const brokerSet = new Set(deals?.map(deal => deal.Broker_Name).filter(Boolean));
    if (brokerName) brokerSet.add(brokerName); // Ensure current broker is in the list
    return ['All Brokers', ...Array.from(brokerSet).sort()];
  }, [deals, brokerName]);

  const dealsWithVelocity = useMemo(() => {
    if (!deals) return [];
    const today = new Date();
    return deals.map(deal => {
        const dateCreated = deal.Date_Created ? (deal.Date_Created as any).toDate ? (deal.Date_Created as any).toDate() : new Date(deal.Date_Created) : today;
        const dateClosed = deal.ClosedDate ? new Date(deal.ClosedDate) : today;
        const velocity = deal.Stage === 'Deal Concluded' && deal.ClosedDate 
            ? differenceInDays(dateClosed, dateCreated)
            : differenceInDays(today, dateCreated);
        
        return {
            ...deal,
            Date_Created: dateCreated.toISOString(), // ensure it's a string
            velocity,
        };
    });
  }, [deals]);

  const companyAverageVelocity = useMemo(() => {
    const oneYearAgo = subYears(new Date(), 1);
    const activeDeals = dealsWithVelocity.filter(deal => 
        deal.Stage !== 'Deal Concluded' &&
        deal.Status !== 'Invoiced' &&
        deal.Status !== 'Awaiting payment of deposit & rent' &&
        new Date(deal.Date_Created) >= oneYearAgo
    );

    if (activeDeals.length === 0) return 0;

    const totalVelocity = activeDeals.reduce((sum, deal) => sum + (deal.velocity || 0), 0);
    return totalVelocity / activeDeals.length;
  }, [dealsWithVelocity]);

  const filteredDeals = useMemo(() => {
    const preFilteredDeals = selectedBroker === 'All Brokers' 
      ? dealsWithVelocity 
      : dealsWithVelocity.filter(deal => deal.Broker_Name === selectedBroker);

    const sorted = [...preFilteredDeals];

    switch (sortOrder) {
      case 'date-asc':
        sorted.sort((a, b) => new Date(a.Date_Created).getTime() - new Date(b.Date_Created).getTime());
        break;
      case 'date-desc':
        sorted.sort((a, b) => new Date(b.Date_Created).getTime() - new Date(a.Date_Created).getTime());
        break;
      case 'value-desc':
        sorted.sort((a, b) => b.Est_Commission_ZAR - a.Est_Commission_ZAR);
        break;
      case 'value-asc':
        sorted.sort((a, b) => a.Est_Commission_ZAR - b.Est_Commission_ZAR);
        break;
      case 'default':
      default:
        sorted.sort((a, b) => new Date(b.Date_Created).getTime() - new Date(a.Date_Created).getTime());
        break;
    }

    return sorted;
  }, [dealsWithVelocity, selectedBroker, sortOrder]);

  const pipelineValue = useMemo(() => {
    if (!deals) return 0;
    const dealsToConsider = selectedBroker === 'All Brokers'
      ? deals
      : deals.filter(deal => deal.Broker_Name === selectedBroker);
      
    return dealsToConsider
      .filter(deal => deal.Stage !== 'Deal Concluded')
      .reduce((sum, deal) => sum + deal.Est_Commission_ZAR, 0);
  }, [deals, selectedBroker]);

  const renderView = () => {
    if (isLoading) {
       return (
         <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-card p-6 rounded-lg shadow-sm animate-pulse">
                <div className="h-5 bg-muted rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-muted rounded w-1/2 mb-6"></div>
                <div className="space-y-4">
                  <div className="h-4 bg-muted rounded w-full"></div>
                  <div className="h-4 bg-muted rounded w-5/6"></div>
                  <div className="h-4 bg-muted rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
       );
    }

    if (!deals || deals.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center text-center h-full max-w-md mx-auto mt-20">
            <UploadCloud className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-headline font-semibold text-foreground">
              Import Your Deal Data
            </h2>
            <p className="mt-2 text-muted-foreground">
              Your database is empty. To get started, upload your deal data. This will perform a one-time import to your live Firestore database.
            </p>
            <button
              onClick={handleTriggerUpload}
              className="mt-6 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
            >
              Upload CSV for Import
            </button>
            <div className="mt-8 text-left text-sm text-muted-foreground p-4 border rounded-lg bg-card">
              <p className="font-semibold text-foreground flex items-center gap-2">
                <FileQuestion size={16} />
                Required CSV Headers:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1 font-code text-xs">
                <li>Deal_ID</li>
                <li>Broker_Name</li>
                <li>Property_Client</li>
                <li>Stage</li>
                <li>Status</li>
                <li>Est_Commission_ZAR</li>
                <li>Date_Created</li>
                <li>leadSource</li>
              </ul>
            </div>
          </div>
      )
    }

    switch(view) {
      case 'cards':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
            {filteredDeals.map(deal => (
              <DealCard
                key={(deal as any).id || deal.Deal_ID}
                deal={deal}
                onUpdate={handleUpdateDeal}
                averageVelocity={companyAverageVelocity}
              />
            ))}
          </div>
        );
      case 'graph':
        return (
          <div className="space-y-8">
            <BrokerPerformanceChart deals={dealsWithVelocity} />
            <SalesVelocityPulseChart deals={dealsWithVelocity} />
            <BrokerStageAgingHeatmap deals={dealsWithVelocity} />
          </div>
        );
      case 'scatter':
        return (
          <div className="space-y-8">
            <ScatterChart deals={dealsWithVelocity} />
            <ConcludedScatterChart deals={dealsWithVelocity} />
          </div>
        );
      case 'leads':
        return <LeadAndWinRateCharts deals={dealsWithVelocity} />;
      default:
        return null;
    }
  }
  
  const BetaBanner = () => (
    <div className="bg-gradient-to-r from-purple-600 to-pink-500 text-white text-center p-2 text-sm font-medium relative">
        Beta Access: Professional Version Active
        <button onClick={() => setShowBanner(false)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/20">
            <X size={16} />
        </button>
    </div>
  );

  const exportToCsv = (dealsToExport: Deal[]) => {
    if (!dealsToExport || dealsToExport.length === 0) {
      toast({ variant: 'destructive', title: 'No Data to Export' });
      return;
    }
    const csv = Papa.unparse(dealsToExport.map(d => ({
        ...d,
        velocity: undefined, // remove velocity from export
    })));
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `salesense-ai-report-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader
        onUploadClick={handleTriggerUpload}
        onExportClick={() => exportToCsv(deals || [])}
        currentView={view}
        onSetView={setView}
      />
      {showBanner && <BetaBanner />}
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".csv"
        onChange={e => {
          if (e.target.files?.[0]) {
            handleFileUpload(e.target.files[0]);
          }
        }}
      />
      <main className="flex-grow p-4 sm:p-6 lg:p-8">
        {!isLoading && deals && deals.length > 0 && view === 'cards' && (
          <div className="mb-6 flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="flex flex-wrap gap-4 items-center">
              {!isBroker && (
                  <Select onValueChange={setSelectedBroker} value={selectedBroker}>
                    <SelectTrigger className="w-[180px] bg-card">
                      <SelectValue placeholder="Select Broker" />
                    </SelectTrigger>
                    <SelectContent>
                      {brokers.map(broker => (
                        <SelectItem key={broker} value={broker}>
                          {broker}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
              )}
               <Select onValueChange={(value) => setSortOrder(value as SortOrder)} value={sortOrder}>
                <SelectTrigger className="w-[180px] bg-card">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Default</SelectItem>
                  <SelectItem value="date-desc">Newest to Oldest</SelectItem>
                  <SelectItem value="date-asc">Oldest to Newest</SelectItem>
                  <SelectItem value="value-desc">Highest Value</SelectItem>
                  <SelectItem value="value-asc">Lowest Value</SelectItem>
                </SelectContent>
              </Select>
              <AddDeal brokers={brokers.filter(b => b !== 'All Brokers')} onAddDeal={handleAddDeal} />
              <Scorecard deals={dealsWithVelocity} companyAverageVelocity={companyAverageVelocity} />
              <Button className="bg-purple-600 text-white hover:bg-purple-700 focus:ring-purple-500">
                <Zap className="mr-2 h-4 w-4" />
                3X Multiplier
              </Button>
              <Button className="bg-purple-600 text-white hover:bg-purple-700 focus:ring-purple-500">
                <FileText className="mr-2 h-4 w-4" />
                Reports
              </Button>
              <Button className="bg-purple-600 text-white hover:bg-purple-700 focus:ring-purple-500">
                <Book className="mr-2 h-4 w-4" />
                Data Hub
              </Button>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Pipeline Value</p>
              <p className="text-2xl font-bold text-foreground">
                R{' '}
                {new Intl.NumberFormat('en-ZA').format(
                  pipelineValue
                )}
              </p>
            </div>
          </div>
        )}

        {renderView()}

      </main>
    </div>
  );
}

    