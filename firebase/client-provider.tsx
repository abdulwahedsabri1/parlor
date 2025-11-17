
'use client';

import React, { useMemo, type ReactNode, useState, useEffect, useContext, createContext } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { onAuthStateChanged, Auth } from 'firebase/auth';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

const FirebaseLoadingContext = createContext({ isFirebaseLoading: true });
export const useFirebaseLoading = () => useContext(FirebaseLoadingContext);

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const [isLoading, setIsLoading] = useState(true);

  const firebaseServices = useMemo(() => {
    return initializeFirebase();
  }, []);

  useEffect(() => {
    const auth: Auth | null = firebaseServices.auth;
    if (!auth) {
      setIsLoading(false);
      return;
    }
    
    // onAuthStateChanged returns an unsubscribe function
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      // This callback is triggered on initial load and whenever auth state changes.
      // Once it runs the first time, we know Firebase auth has initialized.
      setIsLoading(false);
    });

    // The returned function from useEffect will be called on component unmount
    return () => unsubscribe();
  }, [firebaseServices.auth]);

  return (
    <FirebaseLoadingContext.Provider value={{ isFirebaseLoading: isLoading }}>
      <FirebaseProvider
        firebaseApp={firebaseServices.firebaseApp}
        auth={firebaseServices.auth}
        firestore={firebaseServices.firestore}
      >
        {children}
      </FirebaseProvider>
    </FirebaseLoadingContext.Provider>
  );
}
