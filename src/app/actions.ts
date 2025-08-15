'use server';

import { generateInsights } from '@/ai/flows/generate-insights';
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
        const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
        return Papa.unparse(parsed.data);
    } else if (fileType.includes('sheet') || fileType.includes('excel')) {
        const workbook = xlsx.read(fileBuffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        return xlsx.utils.sheet_to_csv(sheet);
    }
    throw new Error('Unsupported file type');
}


export async function generateAndStoreInsights(formData: FormData): Promise<any | null> {
  const fileDataUri = formData.get('fileDataUri') as string;
  const fileName = formData.get('fileName') as string;
  const fileType = formData.get('fileType') as string;

  if (!fileDataUri || !fileName || !fileType) {
    throw new Error('Missing file data.');
  }

  try {
    const base64Data = fileDataUri.split(',')[1];
    const fileBuffer = base64ToBuffer(base64Data);
    const parsedData = parseData(fileBuffer, fileType);

    // Limit the data sent to the AI to avoid timeouts
    const dataForAI = parsedData.split('\n').slice(0, 200).join('\n');

    const insights = await generateInsights({
      data: dataForAI,
    });

    if (!insights || !insights.summary) {
        throw new Error('The AI failed to generate insights. The data might be in a format it cannot process.');
    }


    const analysisResult = {
      fileName: fileName,
      createdAt: new Date().toISOString(),
      ...insights,
    };
    
    return analysisResult;

  } catch (error) {
    console.error('Error generating insights:', error);
    if (error instanceof Error) {
        throw new Error(`Failed to analyze file: ${error.message}`);
    }
    throw new Error('An unexpected error occurred during analysis.');
  }
}
