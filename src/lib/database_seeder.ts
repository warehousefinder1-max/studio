
'use server';

import type { Deal } from './types';
import { collection, writeBatch, doc, Firestore } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


const seedDeals: Omit<Deal, 'id'>[] = [
  // User provided deals
  { "Deal_ID": "1", "Property_Client": "Ruby Dust", "Broker_Name": "Byron Basson", "Stage": "Deal Concluded", "Est_Commission_ZAR": 35000, "Status": "Paid to CRE Africa", "Date_Created": "2023-01-15T12:00:00Z", "ClosedDate": "2023-03-20T12:00:00Z", "leadSource": "Incoming" },
  { "Deal_ID": "2", "Property_Client": "Ruby Dust", "Broker_Name": "Brandon Reder", "Stage": "Deal Concluded", "Est_Commission_ZAR": 35000, "Status": "Paid to CRE Africa", "Date_Created": "2023-01-18T12:00:00Z", "ClosedDate": "2023-04-01T12:00:00Z", "leadSource": "Referral" },
  { "Deal_ID": "3", "Property_Client": "CompuTech1", "Broker_Name": "Tyron Morgan", "Stage": "OTL at Landlord", "Est_Commission_ZAR": 75000, "Status": "Awaiting landlord approval", "Date_Created": "2023-02-01T12:00:00Z", "ClosedDate": null, "leadSource": "Prospected" },
  { "Deal_ID": "4", "Property_Client": "Tech Hub A", "Broker_Name": "Clint", "Stage": "Viewing", "Est_Commission_ZAR": 45000, "Status": "Sourcing new premises", "Date_Created": "2023-05-10T12:00:00Z", "ClosedDate": null, "leadSource": "LinkedIn" },
  { "Deal_ID": "5", "Property_Client": "Warehouse B", "Broker_Name": "Byron Basson", "Stage": "OTP at Conveyancer", "Est_Commission_ZAR": 120000, "Status": "Awaiting transfer", "Date_Created": "2023-06-20T12:00:00Z", "ClosedDate": null, "leadSource": "Incoming" },

  // Additional deals from CSV data
  { "Deal_ID": "6", "Property_Client": "Innovate Inc", "Broker_Name": "Tyron Morgan", "Stage": "Approved", "Est_Commission_ZAR": 88000, "Status": "Awaiting signed OTL", "Date_Created": "2023-07-05T12:00:00Z", "ClosedDate": null, "leadSource": "Prospected" },
  { "Deal_ID": "7", "Property_Client": "Global Logistics", "Broker_Name": "Clint", "Stage": "Viewing", "Est_Commission_ZAR": 250000, "Status": "Negotiating terms", "Date_Created": "2023-08-11T12:00:00Z", "ClosedDate": null, "leadSource": "Referral" },
  { "Deal_ID": "8", "Property_Client": "Data Solutions Co", "Broker_Name": "Byron Basson", "Stage": "FICA Pack Received", "Est_Commission_ZAR": 62000, "Status": "Awaiting lease", "Date_Created": "2023-09-01T12:00:00Z", "ClosedDate": null, "leadSource": "LinkedIn" },
  { "Deal_ID": "9", "Property_Client": "Green Energy Partners", "Broker_Name": "Brandon Reder", "Stage": "Deal Concluded", "Est_Commission_ZAR": 150000, "Status": "Invoiced", "Date_Created": "2023-04-15T12:00:00Z", "ClosedDate": "2023-09-15T12:00:00Z", "leadSource": "Incoming" },
  { "Deal_ID": "10", "Property_Client": "Retail Emporium", "Broker_Name": "Tyron Morgan", "Stage": "Warm Lead", "Est_Commission_ZAR": 40000, "Status": "Sourcing new premises", "Date_Created": "2023-10-02T12:00:00Z", "ClosedDate": null, "leadSource": "Prospected" },
  { "Deal_ID": "11", "Property_Client": "Precision Engineering", "Broker_Name": "Clint", "Stage": "OTL at Landlord", "Est_Commission_ZAR": 95000, "Status": "Lost - Affordability/ Bad Credit", "Date_Created": "2023-05-25T12:00:00Z", "ClosedDate": null, "leadSource": "Incoming" },
  { "Deal_ID": "12", "Property_Client": "HealthFirst Clinics", "Broker_Name": "Byron Basson", "Stage": "Viewing", "Est_Commission_ZAR": 55000, "Status": "On hold", "Date_Created": "2023-10-10T12:00:00Z", "ClosedDate": null, "leadSource": "Referral" },
  { "Deal_ID": "13", "Property_Client": "Silverline Properties", "Broker_Name": "Byron Basson", "Est_Commission_ZAR": 250000, "Stage": "Viewing", "Status": "Sourcing new premises", "Date_Created": "2024-03-01T00:00:00.000Z", "leadSource": "Prospected", "ClosedDate": null},
  { "Deal_ID": "14", "Property_Client": "The Meat Company", "Broker_Name": "Byron Basson", "Est_Commission_ZAR": 500000, "Stage": "Deal Concluded", "Status": "Awaiting payment of deposit & rent", "Date_Created": "2024-01-10T00:00:00.000Z", "leadSource": "Incoming", "ClosedDate": "2024-04-15T00:00:00.000Z"},
  { "Deal_ID": "15", "Property_Client": "Barloworld", "Broker_Name": "Clint", "Est_Commission_ZAR": 1200000, "Stage": "OTL at Landlord", "Status": "Awaiting landlord approval", "Date_Created": "2024-02-20T00:00:00.000Z", "leadSource": "LinkedIn", "ClosedDate": null},
  { "Deal_ID": "16", "Property_Client": "Aspen", "Broker_Name": "Tyron Morgan", "Est_Commission_ZAR": 85000, "Stage": "FICA Pack Received", "Status": "Awaiting re-signed OTL", "Date_Created": "2024-03-12T00:00:00.000Z", "leadSource": "Referral", "ClosedDate": null},
  { "Deal_ID": "17", "Property_Client": "CompuTech2", "Broker_Name": "Clint", "Est_Commission_ZAR": 2500000, "Stage": "OTP at Conveyancer", "Status": "Awaiting finance approval", "Date_Created": "2024-04-05T00:00:00.000Z", "leadSource": "Prospected", "ClosedDate": null}
];

export async function syncDealsToFirestore(db: Firestore) {
  const dealsCollection = collection(db, 'deals');
  const batch = writeBatch(db);

  seedDeals.forEach((deal) => {
    // Ensure every deal has a unique ID for the document reference
    const docId = deal.Deal_ID || deal.Property_Client.replace(/\s+/g, '-').toLowerCase();
    const docRef = doc(dealsCollection, docId);
    
    const dealDataForFirestore = {
        ...deal,
        id: docId, // ensure the id field is set
    }
    batch.set(docRef, dealDataForFirestore, { merge: true });
  });

  return batch.commit().catch(async (serverError) => {
    console.error("Firestore batch commit error:", serverError);
    const permissionError = new FirestorePermissionError({
      path: 'deals',
      operation: 'create',
      requestResourceData: 'Mega Sync Batch',
    });
    errorEmitter.emit('permission-error', permissionError);
    // Re-throw the original error after emitting our custom one
    throw serverError;
  });
}
