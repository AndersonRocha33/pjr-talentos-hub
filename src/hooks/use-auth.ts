import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
const empty = { user: null as User | null, verified: false, isAdmin: false, loading: false };
export function useAuth() {
  const [state, set] = useState({ ...empty, loading: true });
  useEffect(() => {
    let version = 0;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const current = ++version;
      if (!session) {
        if (event === "SIGNED_OUT") sessionStorage.removeItem("pjr-password");
        set(empty);
        return;
      }
      set((old) => (old.user?.id === session.user.id ? old : { ...empty, loading: true }));
      setTimeout(async () => {
        if (version !== current) return;
        try {
          const { data: role, error } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", session.user.id)
            .eq("role", "admin")
            .maybeSingle();
          if (error) throw error;
          const { data: level } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
          if (current === version)
            set({
              user: session.user,
              verified: level?.currentLevel === "aal2",
              isAdmin: !!role,
              loading: false,
            });
        } catch {
          if (version === current) set({ ...empty, user: session.user });
        }
      }, 0);
    });
    return () => {
      version++;
      data.subscription.unsubscribe();
    };
  }, []);
  return state;
}
