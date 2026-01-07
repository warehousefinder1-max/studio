export type DealStage =
  | 'OTL at Landlord'
  | 'OTP at Conveyancer'
  | 'Deal Concluded'
  | 'FICA Pack Received'
  | 'Viewing'
  | 'Approved'
  | 'Warm Lead'
  | string;

export const dealStages: DealStage[] = [
  'OTL at Landlord',
  'OTP at Conveyancer',
  'Deal Concluded',
  'FICA Pack Received',
  'Viewing',
  'Approved',
  'Warm Lead',
];

export type DealNote =
  | 'Awaiting landlord approval'
  | 'Negotiating terms'
  | 'Awaiting transfer'
  | 'Awaiting finance approval'
  | 'Awaiting commission payment'
  | 'Awaiting re-signed OTL'
  | 'Sourcing new premises'
  | 'Awaiting payment of deposit & rent'
  | 'Awaiting signed OTL'
  | 'Paid to CRE Africa'
  | 'Awaiting lease'
  | 'Lost - Affordability/ Bad Credit'
  | 'Invoiced'
  | 'On hold'
  | string;

export const dealNotes: DealNote[] = [
  'Awaiting landlord approval',
  'Negotiating terms',
  'Awaiting transfer',
  'Awaiting finance approval',
  'Awaiting commission payment',
  'Awaiting re-signed OTL',
  'Sourcing new premises',
  'Awaiting payment of deposit & rent',
  'Awaiting signed OTL',
  'Paid to CRE Africa',
  'Awaiting lease',
  'Lost - Affordability/ Bad Credit',
  'Invoiced',
  'On hold',
];

export const leadSources = ['Incoming', 'Prospected', 'LinkedIn', 'Referral'] as const;
export type LeadSource = typeof leadSources[number];

export interface Deal {
  id?: string; // Firestore document ID
  Deal_ID: string;
  Broker_Name: string;
  Property_Client: string;
  Stage: DealStage;
  Status: DealNote;
  Est_Commission_ZAR: number;
  Commission_Parked?: number;
  Date_Created: string | { toDate: () => Date }; // ISO string or Firestore Timestamp
  ClosedDate: string | null; // ISO string date
  velocity?: number; // Days on market
  contactName?: string;
  contactEmail?: string;
  contactNumber?: string;
  leadSource?: LeadSource;
}

export interface DealHealth {
  color: 'green' | 'yellow' | 'orange' | 'red' | 'gray';
  diagnosis: string;
  prescription: string;
}
