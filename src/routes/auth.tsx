import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const searchSchema = z.object({ redirect: z.string().optional() });

function safeRedirect(r?: string) {
  return r && r.startsWith("/") && !r.startsWith("//") ? r : "/admin";
}

export const Route = createFileRoute("/auth")({
  validateSearch: (s) => searchSchema.parse(s),
  ssr: false,
  head: () => ({
    meta: [
      { title: "Owner Sign In — Salon Dashboard" },
      { name: "description", content: "Sign in to manage appointments, services and website content." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Owner Sign In" },
      { property: "og:description", content: "Salon dashboard sign in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const credsSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(8, "Use at least 8 characters").max(72),
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const target = safeRedirect(search.redirect);
  const adminExists = useQuery({
    queryKey: ["admin-exists"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_exists");
      if (error) throw error;
      return !!data;
    },
  });
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: target as "/admin" });
    });
  }, [navigate, target]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (mode === "forgot") {
      const parsed = z.string().trim().email().safeParse(email);
      if (!parsed.success) return toast.error("Enter a valid email");
      setBusy(true);
      const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${window.location.origin}/reset-password` });
      setBusy(false);
      if (error) return toast.error(error.message);
      setNotice("If that email has an account, a reset link is on its way.");
      return;
    }
    const parsed = credsSchema.safeParse({ email, password });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    setBusy(true);
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword(parsed.data);
      setBusy(false);
      if (error) return toast.error(error.message);
      navigate({ to: target as "/admin" });
    } else {
      const { data, error } = await supabase.auth.signUp({ ...parsed.data, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      setBusy(false);
      if (error) return toast.error(error.message);
      if (data.session) navigate({ to: "/admin" });
      else setNotice("Check your inbox and click the confirmation link to activate the owner account.");
    }
  }

  const canCreateOwner = adminExists.data === false;

  return (
    <div className="grid min-h-screen place-items-center bg-sand/50 px-4 py-12">
      <div className="w-full max-w-md border border-border bg-card p-8 shadow-soft md:p-10">
        <Link to="/" className="eyebrow">← Back to website</Link>
        <h1 className="mt-6 text-4xl">
          {mode === "signin" ? "Owner sign in" : mode === "signup" ? "Create the owner account" : "Reset your password"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {mode === "signup"
            ? "The first account created becomes the salon's administrator."
            : mode === "forgot"
              ? "We'll email you a secure link to choose a new password."
              : "Manage appointments, services, photos and website content."}
        </p>
        <form onSubmit={submit} className="mt-8 grid gap-5">
          <div className="grid gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          {mode !== "forgot" && (
            <div className="grid gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
            </div>
          )}
          {notice && <p className="rounded-md bg-rose-soft/60 p-3 text-sm">{notice}</p>}
          <Button type="submit" disabled={busy} className="h-11 rounded-full">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
          </Button>
        </form>
        <div className="mt-6 flex flex-col gap-2 text-sm text-muted-foreground">
          {mode !== "signin" && <button className="text-left hover:text-foreground" onClick={() => setMode("signin")}>Back to sign in</button>}
          {mode === "signin" && <button className="text-left hover:text-foreground" onClick={() => setMode("forgot")}>Forgot your password?</button>}
          {mode === "signin" && canCreateOwner && (
            <button className="text-left text-foreground underline underline-offset-4" onClick={() => setMode("signup")}>
              First time here? Create the owner account
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
