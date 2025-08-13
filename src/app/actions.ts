'use server';

import { auth, db } from '@/lib/firebase';
import { generateInsights } from '@/ai/flows/generate-insights';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

function fileToDataURI(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    // This is a server action, but we need to read the file.
    // A better approach would be to do this on the client and pass the data URI.
    // However, for this to work in a server action, we need to convert the file blob to a Buffer and then to a data URI.
    // Let's assume the client will do this and pass it.
    // The current implementation is simplified. Let's adapt to read on server.
    
    // The File object from FormData is not directly readable by FileReader on the server.
    // We need to convert it to a buffer first.
    file.arrayBuffer().then(buffer => {
      const base64 = Buffer.from(buffer).toString('base64');
      const dataURI = `data:${file.type};base64,${base64}`;
      resolve(dataURI);
    }).catch(reject);
  });
}

export async function generateAndStoreInsights(formData: FormData): Promise<string | null> {
  const file = formData.get('file') as File;

  if (!file) {
    throw new Error('No file provided.');
  }
  
  // This auth check is simplified. In a real app, you'd get the user from the session.
  // With Next.js server actions and Firebase, you'd typically handle auth with cookies or tokens.
  // For this example, we'll assume an authenticated state can be determined.
  // A proper implementation would require a library like 'next-firebase-auth-edge'.
  // We'll proceed with a placeholder `userId`.
  const userId = auth.currentUser?.uid;

  if (!userId) {
    throw new Error('User not authenticated.');
  }

  try {
    const fileDataUri = await fileToDataURI(file);
    
    const fileType = file.type === 'text/csv' ? 'csv' : 'excel';

    const insights = await generateInsights({
      fileDataUri,
      fileType,
    });

    const analysisDoc = {
      userId: userId,
      fileName: file.name,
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
