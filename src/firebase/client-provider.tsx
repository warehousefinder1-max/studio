'use client';

import { FirebaseProvider } from './provider';
import { initializeFirebase } from './index';

export function FirebaseClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const value = initializeFirebase();
  return <FirebaseProvider value={value}>{children}</FirebaseProvider>;
}
