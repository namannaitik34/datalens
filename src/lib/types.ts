
export interface Analysis {
  id: string;
  fileName: string;
  createdAt: string; // Storing as ISO string now
  summary: string;
  stats: string;
  trends: string;
  anomalies: string;
  kpis: string;
}
