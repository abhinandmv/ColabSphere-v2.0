/**
 * AuthContext — wraps Clerk hooks and syncs with the backend user profile.
 * On first load it fetches /users/me to get the MongoDB id, xp_points, level, etc.
 * This ensures user.id matches owner_id / user_id stored in MongoDB.
 */
import { createContext, useContext, ReactNode, useState, useEffect } from "react";
import { useUser, useAuth as useClerkAuth, useClerk } from "@clerk/react";
import { User } from "@/lib/types";
import { api } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  logout: () => void;
  getToken: () => Promise<string | null>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { user: clerkUser, isLoaded } = useUser();
  const { getToken } = useClerkAuth();
  const { signOut } = useClerk();

  const [backendUser, setBackendUser] = useState<User | null>(null);
  const [backendLoading, setBackendLoading] = useState(false);

  // Fetch backend profile whenever Clerk user changes
  useEffect(() => {
    if (!isLoaded) return;

    if (!clerkUser) {
      setBackendUser(null);
      return;
    }

    setBackendLoading(true);
    api
      .getCurrentUser()
      .then((data: any) => {
        setBackendUser({
          id: data.id,                          // MongoDB UUID — matches owner_id in DB
          email: data.email || clerkUser.primaryEmailAddress?.emailAddress || "",
          name: data.name || clerkUser.fullName || clerkUser.username || "User",
          avatar: data.avatar || clerkUser.imageUrl || undefined,
          country: data.country || "",
          timezone: data.timezone || "",
          skills: data.skills || [],
          interests: data.interests || [],
          bio: data.bio || "",
          github: data.github || undefined,
          linkedin: data.linkedin || undefined,
          onboarding_completed: data.onboarding_completed ?? false,
          terms_accepted_at: data.terms_accepted_at ?? null,
          privacy_accepted_at: data.privacy_accepted_at ?? null,
          xp_points: data.xp_points ?? 0,
          level: data.level || "Rookie",
          createdAt: data.created_at || new Date().toISOString(),
        });
      })
      .catch(() => {
        // Backend unreachable — fall back to Clerk data with Clerk ID
        // (owner checks will fail but the user can still see the UI)
        setBackendUser({
          id: clerkUser.id,
          email: clerkUser.primaryEmailAddress?.emailAddress ?? "",
          name: clerkUser.fullName ?? clerkUser.username ?? "User",
          avatar: clerkUser.imageUrl ?? undefined,
          country: "",
          timezone: "",
          skills: [],
          interests: [],
          bio: "",
          github: undefined,
          linkedin: undefined,
          onboarding_completed: false,
          terms_accepted_at: null,
          privacy_accepted_at: null,
          xp_points: 0,
          level: "Rookie",
          createdAt: clerkUser.createdAt?.toISOString() ?? new Date().toISOString(),
        });
      })
      .finally(() => setBackendLoading(false));
  }, [clerkUser, isLoaded]);

  const refreshUser = async () => {
    if (!clerkUser) return;
    setBackendLoading(true);
    try {
      const data: any = await api.getCurrentUser();
      setBackendUser({
        id: data.id,
        email: data.email || clerkUser.primaryEmailAddress?.emailAddress || "",
        name: data.name || clerkUser.fullName || clerkUser.username || "User",
        avatar: data.avatar || clerkUser.imageUrl || undefined,
        country: data.country || "",
        timezone: data.timezone || "",
        skills: data.skills || [],
        interests: data.interests || [],
        bio: data.bio || "",
        github: data.github || undefined,
        linkedin: data.linkedin || undefined,
        onboarding_completed: data.onboarding_completed ?? false,
        terms_accepted_at: data.terms_accepted_at ?? null,
        privacy_accepted_at: data.privacy_accepted_at ?? null,
        xp_points: data.xp_points ?? 0,
        level: data.level || "Rookie",
        createdAt: data.created_at || new Date().toISOString(),
      });
    } finally {
      setBackendLoading(false);
    }
  };

  // Stay in loading state if Clerk is loaded with a user but backend hasn't responded yet.
  // Without this, there's a brief render where isLoading=false but user=null, triggering
  // login redirects on protected pages.
  const isLoading = !isLoaded || backendLoading || (isLoaded && !!clerkUser && !backendUser);
  const user = isLoaded && clerkUser ? backendUser : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        logout: () => signOut(),
        getToken: () => getToken(),
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
