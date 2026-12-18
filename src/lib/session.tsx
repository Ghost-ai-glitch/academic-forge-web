import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";
import type { Profile, Subscription } from "@/lib/educore";
import { effectiveSubscriptionStatus, isSubscriptionUsable } from "@/lib/educore";

/** Idle time (ms) after which the session is automatically terminated. */
const AUTO_LOGOUT_MS = 30 * 60 * 1000;

interface SessionState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  subscription: Subscription | null;
  isAdmin: boolean;
  /** True while the initial session + profile fetch is in flight. */
  loading: boolean;
  /** Approved account with a usable subscription -> may open protected files. */
  canAccessLibrary: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const accountRequest = useRef(0);

  const loadAccount = useCallback(async (userId: string | undefined) => {
    const request = ++accountRequest.current;
    if (!userId) {
      setProfile(null);
      setSubscription(null);
      setIsAdmin(false);
      return;
    }
    const [profileRes, subRes, rolesRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("subscriptions").select("*").eq("user_id", userId).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", userId),
    ]);
    if (request !== accountRequest.current) return;
    setProfile((profileRes.data as Profile | null) ?? null);
    setSubscription((subRes.data as Subscription | null) ?? null);
    setIsAdmin((rolesRes.data ?? []).some((r) => r.role === "admin"));
  }, []);

  useEffect(() => {
    let active = true;

    // Listener is registered before the initial read so no event is missed.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setLoading(true);
      setProfile(null);
      setSubscription(null);
      setIsAdmin(false);
      setSession(nextSession);
      // Defer the profile fetch out of the auth callback to avoid deadlocks.
      setTimeout(() => {
        void loadAccount(nextSession?.user?.id).finally(() => active && setLoading(false));
      }, 0);
    });

    void supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      await loadAccount(data.session?.user?.id);
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadAccount]);

  const signOut = useCallback(async () => {
    ++accountRequest.current;
    await supabase.auth.signOut();
    setProfile(null);
    setSubscription(null);
    setIsAdmin(false);
  }, []);

  // Auto logout on inactivity.
  useEffect(() => {
    if (!session) return;
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        void signOut();
      }, AUTO_LOGOUT_MS);
    };
    const events: (keyof WindowEventMap)[] = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [session, signOut]);

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    setSession(data.session);
    await loadAccount(data.session?.user?.id);
  }, [loadAccount]);

  const value = useMemo<SessionState>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      subscription,
      isAdmin,
      loading,
      canAccessLibrary:
        isAdmin || (profile?.status === "active" && isSubscriptionUsable(subscription)),
      refresh,
      signOut,
    }),
    [session, profile, subscription, isAdmin, loading, refresh, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside <SessionProvider>");
  return ctx;
}

export function useSubscriptionStatus() {
  const { subscription } = useSession();
  return effectiveSubscriptionStatus(subscription);
}
