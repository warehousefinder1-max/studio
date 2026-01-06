// src/firebase/firestore/use-doc.tsx
'use client';

import type {
  DocumentData,
  DocumentReference,
  FirestoreError,
} from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

interface UseDocOptions<T> {
  initialData?: T;
}

export function useDoc<T>(
  ref: DocumentReference<T, DocumentData> | null,
  options?: UseDocOptions<T>
) {
  const [data, setData] = useState<T | undefined>(options?.initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!ref) {
      setData(undefined);
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = onSnapshot(
      ref,
      (doc) => {
        if (doc.exists()) {
          setData({ id: doc.id, ...doc.data() } as T);
        } else {
          setData(undefined);
        }
        setLoading(false);
        setError(null);
      },
      async (err) => {
        setError(err);
        setLoading(false);

        const permissionError = new FirestorePermissionError({
          path: ref.path,
          operation: 'get',
        });

        errorEmitter.emit('permission-error', permissionError);
      }
    );

    return () => unsubscribe();
  }, [ref]);

  return { data, loading, error };
}
