import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays, Clock, Images, LayoutDashboard, LogOut, MessageSquareQuote, Scissors, Settings, Sparkles, Users, ExternalLink, Loader2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Salon Dashboard" },
      { name: "description", content: "Manage your salon's appointments and website." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Salon Dashboard" },
      { property: "og:description", content: "Owner dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  { to: "/admin/services", label: "Services & prices", icon: Scissors },
  { to: "/admin/team", label: "Team", icon: Users },
  { to: "/admin/hours", label: "Opening hours", icon: Clock },
  { to: "/admin/promotions", label: "Promotions", icon: Sparkles },
  { to: "/admin/gallery", label: "Gallery", icon: Images },
  { to: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { to: "/admin/settings", label: "Website settings", icon: Settings },
] as const;

function AdminLayout() {
  const navigate = useNavigate();
  const { user } = Route.useRouteContext();
  const role = useQuery({
    queryKey: ["is-admin", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (error) throw error;
      return !!data;
    },
  });

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  if (role.isLoading) {
    return <div className="grid min-h-screen place-items-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  }
  if (!role.data) {
    return (
      <div className="grid min-h-screen place-items-center bg-sand/50 px-4">
        <div className="max-w-md border border-border bg-card p-8 text-center">
          <h1 className="text-3xl">No dashboard access</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            You're signed in as {user.email}, but this account isn't the salon's administrator.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Button variant="outline" onClick={signOut}>Sign out</Button>
            <Button asChild><Link to="/">Back to website</Link></Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/40 lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-border bg-sidebar lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-5">
          <Link to="/admin" className="font-display text-2xl">Dashboard</Link>
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground lg:hidden">
            View site <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible" aria-label="Dashboard">
          {NAV.map(({ to, label, icon: Icon, ...rest }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: "exact" in rest }}
              className="flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground data-[status=active]:bg-sidebar-primary data-[status=active]:text-sidebar-primary-foreground"
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
        <div className="hidden px-5 py-6 lg:absolute lg:bottom-0 lg:block lg:w-[250px]">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ExternalLink className="h-4 w-4" /> View website
          </a>
          <p className="mt-4 truncate text-xs text-muted-foreground">{user.email}</p>
          <button onClick={signOut} className="mt-2 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>
      <main className="px-4 py-8 md:px-10 md:py-10">
        <div className="mx-auto max-w-5xl">
          <Outlet />
          <button onClick={signOut} className="mt-12 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground lg:hidden">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </main>
    </div>
  );
}
