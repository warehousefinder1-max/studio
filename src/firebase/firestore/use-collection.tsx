// src/firebase/firestore/use-collection.tsx
'use client';

import type {
  CollectionReference,
  DocumentData,
  FirestoreError,
  Query,
} from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

interface UseCollectionOptions<T> {
  initialData?: T[];
}

export function useCollection<T>(
  query: Query<T, DocumentData> | CollectionReference<T, DocumentData> | null,
  options?: UseCollectionOptions<T>
) {
  const [data, setData] = useState<T[] | undefined>(options?.initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!query) {
      setData(undefined);
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = onSnapshot(
      query,
      (snapshot) => {
        const snapData = snapshot.docs.map(
          (doc) =>
            ({
              id: doc.id,
              ...doc.data(),
            } as T)
        );

        setData(snapData);
        setLoading(false);
        setError(null);
      },
      async (err) => {
        setError(err);
        setLoading(false);
        
        const permissionError = new FirestorePermissionError({
          path: query.path,
          operation: 'list',
        });

        errorEmitter.emit('permission-error', permissionError);
      }
    );

    return () => unsubscribe();
  }, [query]);

  return { data, loading, error };
}
