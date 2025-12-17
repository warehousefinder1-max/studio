export interface Deal {
  Deal_ID: string;
  Broker_Name: string;
  Property_Client: string;
  Stage: string;
  Status: string;
  Est_Commission_ZAR: number;
  Date_Created: string; // ISO string date
  TourCount: number;
  OfferCount: number;
  LastContactDate: string | null; // ISO string date
}

export interface DealHealth {
  color: 'green' | 'yellow' | 'orange' | 'red' | 'gray';
  diagnosis: string;
  prescription: string;
}
