import { config } from 'dotenv';
config();

import '@/ai/flows/generate-insights.ts';
import '@/ai/flows/suggest-kpis.ts';
import '@/ai/flows/analyze-data.ts';