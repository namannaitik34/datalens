
'use server';

import { db } from '@/lib/firebase';
import { generateInsights } from '@/ai/flows/generate-insights';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export async function generateAndStoreInsights(formData: FormData): Promise<string | null> {
  const fileDataUri = formData.get('fileDataUri') as string;
  const fileName = formData.get('fileName') as string;
  const fileType = formData.get('fileType') as string;

  if (!fileDataUri || !fileName || !fileType) {
    throw new Error('Missing file data.');
  }
  
  const userId = 'anonymous';

  try {
    const insightFileType = fileType === 'text/csv' ? 'csv' : 'excel';

    const insights = await generateInsights({
      fileDataUri,
      fileType: insightFileType,
    });

    const analysisDoc = {
      userId: userId,
      fileName: fileName,
      createdAt: serverTimestamp(),
      ...insights,
    };

    const docRef = await addDoc(collection(db, 'analyses'), analysisDoc);
    return docRef.id;

  } catch (error) {
    console.error('Error generating insights:', error);
    if (error instanceof Error) {
        throw new Error(`Failed to analyze file: ${error.message}`);
    }
    throw new Error('An unknown error occurred during analysis.');
  }
}
