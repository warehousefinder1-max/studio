import Papa from 'papaparse';
import type { Deal, LeadSource } from './types';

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
        
        const requiredHeaders = ['Deal_ID', 'Broker_Name', 'Property_Client', 'Stage', 'Status', 'Est_Commission_ZAR', 'Date_Created', 'leadSource'];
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
          ClosedDate: row.ClosedDate ? new Date(row.ClosedDate).toISOString() : null,
          contactName: row.contactName || '',
          contactEmail: row.contactEmail || '',
          contactNumber: row.contactNumber || '',
          leadSource: row.leadSource as LeadSource || 'Incoming',
        }));
        resolve(deals);
      },
      error: (error: any) => {
        reject(error);
      },
    });
  });
};
