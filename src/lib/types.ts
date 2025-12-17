export type DealStage =
  | 'OTL at Landlord'
  | 'OTP at Conveyancer'
  | 'Deal Concluded'
  | 'FICA Pack Received'
  | 'Viewing'
  | 'Approved'
  | 'Warm Lead'
  | string;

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
  | string;

export interface Deal {
  Deal_ID: string;
  Broker_Name: string;
  Property_Client: string;
  Stage: DealStage;
  Status: DealNote;
  Est_Commission_ZAR: number;
  Date_Created: string; // ISO string date
  TourCount: number; // No longer used, but kept for data structure compatibility
  OfferCount: number; // No longer used, but kept for data structure compatibility
  LastContactDate: string | null; // ISO string date
}

export interface DealHealth {
  color: 'green' | 'yellow' | 'orange' | 'red' | 'gray';
  diagnosis: string;
  prescription: string;
}
