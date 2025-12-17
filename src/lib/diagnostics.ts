import { differenceInDays } from 'date-fns';
import type { Deal, DealHealth } from './types';

export function calculateHealth(deal: Deal): DealHealth {
  const today = new Date();
  const daysOnMarket = differenceInDays(today, new Date(deal.Date_Created));
  
  // NOTE: TourCount and OfferCount are no longer manually entered.
  // The logic is adapted to rely more on Stage and Date fields.
  // You might want to refine these rules based on the new `Deal Stage` and `Deal Notes` fields.
  const tours = deal.TourCount || 0; // Kept for legacy data if needed
  const offers = deal.OfferCount || 0; // Kept for legacy data if needed

  // Rule 4: Grey Flag (Ghost)
  if (deal.LastContactDate && differenceInDays(today, new Date(deal.LastContactDate)) > 14) {
    return {
      color: 'gray',
      diagnosis: 'Ghost',
      prescription: 'Send Break-up Email.',
    };
  }

  // Rule 1: Red Flag (Market Rejection)
  if (daysOnMarket > 90 && deal.Stage === 'Viewing') {
    return {
      color: 'red',
      diagnosis: 'Market Rejection',
      prescription: 'Price Reduction required. Extended viewing period.',
    };
  }

  // Rule 2: Orange Flag (Tourism)
  if (deal.Stage === 'Viewing' && daysOnMarket > 60) {
      return {
      color: 'orange',
      diagnosis: 'Tourism',
      prescription: 'Qualify Proof of Funds. Too many viewings.',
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
