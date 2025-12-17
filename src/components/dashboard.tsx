'use client';

import React, { useState, useEffect } from 'react';
import type { Deal } from '@/lib/types';
import { mergeDeals, parseCsv, exportToCsv } from '@/lib/csv';
import { useToast } from '@/hooks/use-toast';
import { AppHeader } from './header';
import { DealCard } from './deal-card';
import { FileQuestion, UploadCloud } from 'lucide-react';

export function Dashboard() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const savedDeals = localStorage.getItem('deals');
      if (savedDeals) {
        setDeals(JSON.parse(savedDeals));
      }
    } catch (error) {
      console.error("Failed to load deals from localStorage", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not load saved data from your browser.",
      });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem('deals', JSON.stringify(deals));
      } catch (error) {
        console.error("Failed to save deals to localStorage", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not save data to your browser.",
        });
      }
    }
  }, [deals, isLoading, toast]);

  const handleFileUpload = async (file: File) => {
    try {
      const newDeals = await parseCsv(file);
      setDeals((prevDeals) => mergeDeals(prevDeals, newDeals));
      toast({
        title: "Success",
        description: `${newDeals.length} deals loaded and merged successfully.`,
      });
    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: error.message || "Could not parse the CSV file.",
      });
    }
  };

  const handleUpdateDeal = (dealId: string, updatedFields: Partial<Deal>) => {
    setDeals((currentDeals) =>
      currentDeals.map((deal) =>
        deal.Deal_ID === dealId ? { ...deal, ...updatedFields } : deal
      )
    );
  };
  
  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader
        onUploadClick={handleTriggerUpload}
        onExportClick={() => exportToCsv(deals)}
      />
       <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".csv"
        onChange={(e) => {
          if (e.target.files?.[0]) {
            handleFileUpload(e.target.files[0]);
          }
        }}
      />
      <main className="flex-grow p-4 sm:p-6 lg:p-8">
        {isLoading ? (
           <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
             {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-card p-6 rounded-lg shadow-sm animate-pulse">
                  <div className="h-6 bg-muted rounded w-3/4 mb-4"></div>
                  <div className="h-4 bg-muted rounded w-1/2 mb-6"></div>
                  <div className="h-4 bg-muted rounded w-full mb-2"></div>
                  <div className="h-4 bg-muted rounded w-full"></div>
                </div>
              ))}
           </div>
        ) : deals.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
            {deals.map((deal) => (
              <DealCard key={deal.Deal_ID} deal={deal} onUpdate={handleUpdateDeal} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center h-full max-w-md mx-auto mt-20">
              <UploadCloud className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-2xl font-headline font-semibold text-foreground">Upload Your First CSV</h2>
              <p className="mt-2 text-muted-foreground">
                Get started by uploading your deal data. The app will help you diagnose deal health and suggest actions.
              </p>
              <button
                onClick={handleTriggerUpload}
                className="mt-6 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
              >
                Upload CSV
              </button>
              <div className="mt-8 text-left text-sm text-muted-foreground p-4 border rounded-lg bg-card">
                  <p className="font-semibold text-foreground flex items-center gap-2"><FileQuestion size={16}/>Required CSV Headers:</p>
                  <ul className="list-disc list-inside mt-2 space-y-1 font-code text-xs">
                    <li>Deal_ID</li>
                    <li>Broker_Name</li>
                    <li>Property_Client</li>
                    <li>Stage</li>
                    <li>Status</li>
                    <li>Est_Commission_ZAR</li>
                    <li>Date_Created</li>
                  </ul>
              </div>
          </div>
        )}
      </main>
    </div>
  );
}
