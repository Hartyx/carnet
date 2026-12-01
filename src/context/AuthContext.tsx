import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { setCurrentActor } from "../services/activityService";
import {
  fetchCurrentAdminProfile,
  signInAdminAccount,
  signOutAdminAccount,
  type SignInOutcome,
} from "../services/adminAuthService";
import type { AdminProfileDTO } from "../types";

interface AuthContextValue {
  adminProfile: AdminProfileDTO | null;
  adminEmail: string | null;
  isSuperAdmin: boolean;
  loading: boolean;
  isDemoMode: boolean;
  signIn: (
    email: string,
    password: string,
    requireSuperAdmin?: boolean
  ) => Promise<SignInOutcome>;
  signOut: () => Promise<void>;
  /** Applique un profil obtenu par une autre méthode de connexion (code email...). */
  applySignedInProfile: (profile: AdminProfileDTO) => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const [adminProfile, setAdminProfile] = useState<AdminProfileDTO | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(true);
  const isDemoMode = !isSupabaseConfigured;

  const refreshProfile = useCallback(async (): Promise<void> => {
    const profile = await fetchCurrentAdminProfile();
    setAdminProfile(profile);
  }, []);

  useEffect(() => {
    setCurrentActor(adminProfile);
  }, [adminProfile]);

  useEffect(() => {
    let active = true;

    void fetchCurrentAdminProfile().then((profile) => {
      if (active) {
        setAdminProfile(profile);
        setLoading(false);
      }
    });

    if (isSupabaseConfigured && supabase) {
      const { data: sub } = supabase.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT") {
          setAdminProfile(null);
        } else if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
          void fetchCurrentAdminProfile().then((profile) => {
            if (active) setAdminProfile(profile);
          });
        }
      });

      return () => {
        active = false;
        sub.subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, []);

  const signIn = async (
    email: string,
    password: string,
    requireSuperAdmin = false
  ): Promise<SignInOutcome> => {
    const outcome = await signInAdminAccount(
      email,
      password,
      requireSuperAdmin
    );
    if (outcome.profile) {
      setAdminProfile(outcome.profile);
    }
    return outcome;
  };

  const applySignedInProfile = (profile: AdminProfileDTO): void => {
    setAdminProfile(profile);
  };

  const signOut = async (): Promise<void> => {
    await signOutAdminAccount();
    setAdminProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        adminProfile,
        adminEmail: adminProfile?.email ?? null,
        isSuperAdmin:
          adminProfile?.role === "super_admin" &&
          adminProfile?.status === "approved",
        loading,
        isDemoMode,
        signIn,
        signOut,
        applySignedInProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth doit être utilisé dans un AuthProvider.");
  }
  return ctx;
}
