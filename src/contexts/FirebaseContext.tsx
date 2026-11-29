import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import {
  ensureUserProfile,
  subscribeChronicles,
  subscribeUserProfile,
  type ChronicleSummaryDoc,
  type UserProfileDoc,
} from '../services/chronicleStore';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  authError: string | null;
  profile: UserProfileDoc | null;
  chronicles: ChronicleSummaryDoc[];
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [chronicles, setChronicles] = useState<ChronicleSummaryDoc[]>([]);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      if (!nextUser) {
        setUser(null);
        setProfile(null);
        setChronicles([]);
        setAuthReady(true);
        return;
      }

      if (!nextUser.emailVerified) {
        setUser(nextUser);
        setAuthError('A verified Google account email is required for cloud chronicle sync.');
        setAuthReady(true);
        return;
      }

      setAuthReady(false);
      try {
        await ensureUserProfile(nextUser);
        setUser(nextUser);
      } catch (err) {
        setUser(nextUser);
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      return;
    }

    const unsubProfile = subscribeUserProfile(
      user.uid,
      (nextProfile) => setProfile(nextProfile),
      (err) => setFatalError(err)
    );

    const unsubChronicles = subscribeChronicles(
      user.uid,
      (nextChronicles) => setChronicles(nextChronicles),
      (err) => setFatalError(err)
    );

    return () => {
      unsubProfile();
      unsubChronicles();
    };
  }, [authReady, user]);

  const signInWithGoogle = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to complete Google sign-in.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isSigningIn,
        authError,
        profile,
        chronicles,
        signInWithGoogle,
        signOutUser,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
