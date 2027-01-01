import { Navigate } from "@tanstack/react-router";
import { AdminPassword } from "@/components/AdminPassword";
import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { GraduationCap, Home, FileText, Calendar, LogOut, ShieldAlert, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

const items = [
  { to: "/admin" as const, label: "Início", icon: Home, exact: true },
  { to: "/admin/posts" as const, label: "Postagens", icon: FileText, exact: false },
  { to: "/admin/eventos" as const, label: "Eventos", icon: Calendar, exact: false },
  { to: "/admin/interessados" as const, label: "Interessados", icon: Users, exact: false },
];

function AdminLayout() {
  const { user, isAdmin, loading } = useAuth();

  const path = useRouterState({ select: (s) => s.location.pathname });

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center text-muted-foreground">Carregando…</div>
    );
  }

  if (!user) return path === "/admin/login" ? <Outlet /> : <Navigate to="/admin/login" replace />;
  if (!isAdmin) {
    return (
      <div className="min-h-screen grid place-items-center px-4">
        <div className="max-w-md text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-destructive/10 text-destructive mb-4">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl text-primary">Acesso restrito</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sua conta está autenticada mas ainda não tem permissão de administrador. Solicite a um
            admin existente para conceder seu acesso.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Seu ID: <code className="bg-secondary px-1.5 py-0.5 rounded">{user.id}</code>
          </p>
          <Button onClick={() => supabase.auth.signOut()} variant="outline" className="mt-6">
            <LogOut className="h-4 w-4" /> Sair
          </Button>
        </div>
      </div>
    );
  }

  if (sessionStorage.getItem("pjr-password")) return <AdminPassword />;
  if (path === "/admin/login") return <Navigate to="/admin" replace />;
  return (
    <div className="min-h-screen flex bg-secondary/30">
      <aside className="w-64 bg-primary text-primary-foreground hidden md:flex flex-col">
        <Link to="/" className="flex items-center gap-2.5 px-6 h-16 border-b border-white/10">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-[var(--highlight)]">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div>
            <div className="font-display text-base">Colégio PJR</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--highlight)]/80">
              Admin
            </div>
          </div>
        </Link>
        <nav className="flex-1 p-3 space-y-1">
          {items.map((it) => {
            const active = it.exact ? path === it.to : path.startsWith(it.to);
            return (
              <Link
                key={it.to}
                to={it.to}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                  active
                    ? "bg-white/15 text-[var(--highlight)]"
                    : "text-primary-foreground/75 hover:bg-white/10",
                )}
              >
                <it.icon className="h-4 w-4" />
                {it.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10">
          <div className="px-3 pb-3 text-xs text-primary-foreground/60 truncate">{user.email}</div>
          <Button onClick={() => supabase.auth.signOut()} variant="outlineLight" className="w-full">
            <LogOut className="h-4 w-4" /> Sair
          </Button>
        </div>
      </aside>

      <div className="min-w-0 flex-1 flex flex-col">
        <header className="md:hidden flex items-center justify-between px-4 h-14 bg-primary text-primary-foreground">
          <div className="font-display">Admin PJR</div>
          <Button onClick={() => supabase.auth.signOut()} size="sm" variant="outlineLight">
            <LogOut className="h-4 w-4" />
          </Button>
        </header>
        <nav className="md:hidden flex gap-1 px-2 py-2 bg-card border-b border-border overflow-x-auto">
          {items.map((it) => (
            <Link
              key={it.to}
              to={it.to}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap",
                (it.exact ? path === it.to : path.startsWith(it.to))
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground/70",
              )}
            >
              {it.label}
            </Link>
          ))}
        </nav>
        <main className="flex-1 p-6 md:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
