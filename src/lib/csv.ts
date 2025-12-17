import Papa from 'papaparse';
import type { Deal } from './types';

export const parseCsv = (file: File): Promise<Deal[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse<any>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          console.error('CSV parsing errors:', results.errors);
          return reject(new Error('Error parsing CSV file. Please check the console for details.'));
        }
        
        const requiredHeaders = ['Deal_ID', 'Broker_Name', 'Property_Client', 'Stage', 'Status', 'Est_Commission_ZAR', 'Date_Created'];
        const actualHeaders = results.meta.fields || [];
        const missingHeaders = requiredHeaders.filter(h => !actualHeaders.includes(h));

        if (missingHeaders.length > 0) {
          return reject(new Error(`Missing required CSV headers: ${missingHeaders.join(', ')}`));
        }

        const deals: Deal[] = results.data.map((row) => ({
          Deal_ID: row.Deal_ID,
          Broker_Name: row.Broker_Name,
          Property_Client: row.Property_Client,
          Stage: row.Stage,
          Status: row.Status,
          Est_Commission_ZAR: (parseFloat(String(row.Est_Commission_ZAR).replace(/,/g, '')) || 0),
          Commission_Parked: (parseFloat(String(row.Commission_Parked).replace(/,/g, '')) || 0),
          Date_Created: new Date(row.Date_Created).toISOString(),
          // Default enrichment fields
          ClosedDate: null,
          contactName: '',
          contactEmail: '',
          contactNumber: '',
        }));
        resolve(deals);
      },
      error: (error: any) => {
        reject(error);
      },
    });
  });
};

export const mergeDeals = (existingDeals: Deal[], newDeals: Deal[]): Deal[] => {
  const dealMap = new Map<string, Deal>(existingDeals.map((deal) => [deal.Deal_ID, deal]));

  newDeals.forEach((newDeal) => {
    if (!newDeal.Deal_ID) return; // Skip rows without a Deal_ID
    
    const existingDeal = dealMap.get(newDeal.Deal_ID);
    if (existingDeal) {
      // Rule: If Deal_ID matches, update fields from CSV, but keep manual entries.
      dealMap.set(newDeal.Deal_ID, {
        ...existingDeal, // Keeps ClosedDate, manual Commission_Parked, and contact details
        Broker_Name: newDeal.Broker_Name,
        Property_Client: newDeal.Property_Client,
        Stage: newDeal.Stage,
        Status: newDeal.Status,
        Est_Commission_ZAR: newDeal.Est_Commission_ZAR,
        Commission_Parked: newDeal.Commission_Parked ?? existingDeal.Commission_Parked,
        Date_Created: newDeal.Date_Created,
      });
    } else {
      // New deal, add it to the map
      dealMap.set(newDeal.Deal_ID, newDeal);
    }
  });

  return Array.from(dealMap.values()).sort((a, b) => new Date(b.Date_Created).getTime() - new Date(a.Date_Created).getTime());
};

export const exportToCsv = (deals: Deal[]) => {
  if (deals.length === 0) {
    alert("No data to export.");
    return;
  }
  const csv = Papa.unparse(deals.map(d => ({
      ...d,
      velocity: undefined, // remove velocity from export
  })));
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `mintx-ai-report-${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportContactsToCsv = (deals: Deal[]) => {
    if (deals.length === 0) {
      alert("No contacts to export.");
      return;
    }
  
    const contacts = deals.map(deal => ({
      Property_Client: deal.Property_Client,
      Broker_Name: deal.Broker_Name,
      Contact_Name: deal.contactName || '',
      Contact_Email: deal.contactEmail || '',
      Contact_Number: deal.contactNumber || '',
    }));
  
    const csv = Papa.unparse(contacts);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `mintx-contacts-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

    