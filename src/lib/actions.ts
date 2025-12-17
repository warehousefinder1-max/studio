'use server';

import { generateOutreach } from '@/ai/flows/suggested-outreach';
import type { Deal, DealHealth } from './types';

export async function getSuggestedOutreach(deal: Deal, health: DealHealth) {
  try {
    const outreach = await generateOutreach({
      propertyClient: deal.Property_Client,
      brokerName: deal.Broker_Name,
      diagnosis: health.diagnosis,
      prescription: health.prescription,
    });
    return { success: true, data: outreach };
  } catch (error) {
    console.error('Error generating outreach:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to generate outreach message: ${errorMessage}` };
  }
}
