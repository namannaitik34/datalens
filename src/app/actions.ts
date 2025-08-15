
'use server';

import { db } from '@/lib/firebase';
import { generateInsights } from '@/ai/flows/generate-insights';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import * as xlsx from 'xlsx';
import Papa from 'papaparse';


function base64ToBuffer(base64: string): ArrayBuffer {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

function parseData(fileBuffer: ArrayBuffer, fileType: string): string {
    if (fileType.includes('csv')) {
        const text = new TextDecoder('utf-8').decode(fileBuffer);
        return Papa.unparse(Papa.parse(text, { header: true }).data);
    } else if (fileType.includes('sheet') || fileType.includes('excel')) {
        const workbook = xlsx.read(fileBuffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        return xlsx.utils.sheet_to_csv(sheet);
    }
    throw new Error('Unsupported file type');
}


export async function generateAndStoreInsights(formData: FormData): Promise<string | null> {
  const fileDataUri = formData.get('fileDataUri') as string;
  const fileName = formData.get('fileName') as string;
  const fileType = formData.get('fileType') as string;

  if (!fileDataUri || !fileName || !fileType) {
    throw new Error('Missing file data.');
  }
  
  const userId = 'anonymous';

  try {
    const base64Data = fileDataUri.split(',')[1];
    const fileBuffer = base64ToBuffer(base64Data);
    const parsedData = parseData(fileBuffer, fileType);

    const insights = await generateInsights({
      data: parsedData,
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
    throw new Error('An unexpected error occurred during analysis.');
  }
}
