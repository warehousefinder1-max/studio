// src/firebase/use-memo-firebase.ts
import { useMemo } from 'react';
import type {
  CollectionReference,
  DocumentReference,
  Query,
} from 'firebase/firestore';

type FirebaseRef =
  | DocumentReference
  | CollectionReference
  | Query
  | null
  | undefined;

export function useMemoFirebase<T extends FirebaseRef>(
  factory: () => T,
  deps: React.DependencyList
): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(factory, deps);
}
