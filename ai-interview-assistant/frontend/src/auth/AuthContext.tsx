import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { api } from "../services/api";
import { firebaseAuth, firebaseConfigured } from "./firebase";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseAuth) {
      setLoading(false);
      return;
    }
    return onAuthStateChanged(firebaseAuth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
  }, []);

  async function signIn(email: string, password: string) {
    if (!firebaseAuth) throw new Error("Firebase sign-in has not been configured yet.");
    await signInWithEmailAndPassword(firebaseAuth, email, password);
  }

  async function register(name: string, email: string, password: string) {
    if (!firebaseAuth) throw new Error("Firebase sign-in has not been configured yet.");
    const result = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    await updateProfile(result.user, { displayName: name });
    setUser(result.user);
  }

  async function logout() {
    if (!firebaseAuth) throw new Error("Firebase sign-in has not been configured yet.");
    let serverError: unknown;
    try {
      await api.logout();
    } catch (error) {
      serverError = error;
    }
    await signOut(firebaseAuth);
    setUser(null);
    if (serverError) {
      throw new Error("You are signed out on this device, but the server could not revoke the session. Please check your connection.");
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, configured: firebaseConfigured, signIn, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
