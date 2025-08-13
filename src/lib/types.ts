import type { Timestamp } from 'firebase/firestore';

export interface Analysis {
  id: string;
  userId: string;
  fileName: string;
  createdAt: Timestamp;
  summary: string;
  stats: string;
  trends: string;
  anomalies: string;
  kpis: string;
}
