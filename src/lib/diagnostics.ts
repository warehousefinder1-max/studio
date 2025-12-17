import { differenceInDays } from 'date-fns';
import type { Deal, DealHealth } from './types';

export function calculateHealth(deal: Deal, averageVelocity?: number): DealHealth {
  const today = new Date();
  const daysOnMarket = differenceInDays(today, new Date(deal.Date_Created));
  
  // New Rule: Sourdough
  if (averageVelocity && daysOnMarket > averageVelocity && deal.Stage !== 'Deal Concluded') {
    return {
      color: 'yellow',
      diagnosis: 'Sourdough',
      prescription: 'This deal is aging. Needs a push.',
    };
  }

  // Rule 4: Grey Flag (Ghost)
  if (deal.ClosedDate && differenceInDays(today, new Date(deal.ClosedDate)) > 14) {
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
