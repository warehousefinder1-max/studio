import { differenceInDays } from 'date-fns';
import type { Deal, DealHealth } from './types';

export function calculateHealth(deal: Deal): DealHealth {
  const today = new Date();
  const daysOnMarket = differenceInDays(today, new Date(deal.Date_Created));
  const tours = deal.TourCount || 0;
  const offers = deal.OfferCount || 0;

  // Rule 4: Grey Flag (Ghost)
  if (deal.LastContactDate && differenceInDays(today, new Date(deal.LastContactDate)) > 14) {
    return {
      color: 'gray',
      diagnosis: 'Ghost',
      prescription: 'Send Break-up Email.',
    };
  }

  // Rule 1: Red Flag (Market Rejection)
  if (daysOnMarket > 90 && tours > 10 && offers === 0) {
    return {
      color: 'red',
      diagnosis: 'Market Rejection',
      prescription: 'Price Reduction required. Market has rejected 10+ times.',
    };
  }

  // Rule 2: Orange Flag (Tourism)
  if ((deal.Stage.includes('OTL') || deal.Stage.includes('Viewing')) && tours > 15 && offers === 0) {
    return {
      color: 'orange',
      diagnosis: 'Tourism',
      prescription: 'Stop Touring. Qualify Proof of Funds.',
    };
  }

  // Rule 3: Yellow Flag (Legal Limbo)
  if (deal.Stage.includes('Conveyancer') && daysOnMarket > 120) {
    return {
      color: 'yellow',
      diagnosis: 'Legal Limbo',
      prescription: 'Lawyer Intervention Call.',
    };
  }

  // Default: Green Flag (Healthy)
  return {
    color: 'green',
    diagnosis: 'Healthy',
    prescription: 'Keep up the momentum.',
  };
}
