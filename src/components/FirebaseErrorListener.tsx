'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handleError = (error: FirestorePermissionError) => {
      console.error(error);

      // In a real app, you might use a more sophisticated logging service.
      // For the dev overlay, we can throw the error to make it visible.
      if (process.env.NODE_ENV === 'development') {
         toast({
          variant: 'destructive',
          title: 'Firestore Permission Error',
          description: error.message,
          duration: 10000,
        });
      }
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, [toast]);

  return null;
}
