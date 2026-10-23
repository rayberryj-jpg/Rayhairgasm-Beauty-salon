import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Choose a New Password — Salon Dashboard" },
      { name: "description", content: "Set a new password for the salon dashboard." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Reset password" },
      { property: "og:description", content: "Set a new dashboard password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery");
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data: s }) => { if (s.session || isRecovery) setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return toast.error("Use at least 8 characters");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated");
    navigate({ to: "/admin" });
  }

  return (
    <div className="grid min-h-screen place-items-center bg-sand/50 px-4">
      <form onSubmit={submit} className="w-full max-w-md border border-border bg-card p-8 shadow-soft">
        <h1 className="text-4xl">Choose a new password</h1>
        {!ready && <p className="mt-3 text-sm text-muted-foreground">Open this page from the link in your reset email.</p>}
        <div className="mt-6 grid gap-1.5">
          <Label htmlFor="pw">New password</Label>
          <Input id="pw" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
        </div>
        <Button type="submit" disabled={busy || !ready} className="mt-6 h-11 w-full rounded-full">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Save password
        </Button>
      </form>
    </div>
  );
}
