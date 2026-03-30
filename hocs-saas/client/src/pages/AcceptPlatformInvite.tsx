/**
 * AcceptPlatformInvite — landing page for /accept-invite?token=…
 *
 * Validates the platform invite token, shows a branded welcome screen,
 * and redirects the user to sign in (or straight to setup if already signed in).
 * On sign-in the token is stored in sessionStorage so the post-auth flow can
 * mark the invite as accepted.
 */
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertTriangle, Loader2, Mail } from "lucide-react";
import { resetWelcomeTour } from "@/components/WelcomeTour";
import { BRAND_ASSETS } from "@shared/brand";

export default function AcceptPlatformInvite() {
  const [, navigate] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [accepted, setAccepted] = useState(false);

  // Extract token from query string
  const token = new URLSearchParams(window.location.search).get("token") ?? "";

  const validateQ = trpc.platformAdmin.validateInviteToken.useQuery(
    { token },
    { enabled: !!token, retry: false }
  );

  const acceptMut = trpc.platformAdmin.acceptInviteToken.useMutation({
    onSuccess: () => {
      setAccepted(true);
      // Clear any stale tour-done flag so the welcome tour fires on first dashboard visit
      if (user) resetWelcomeTour(user.id);
      setTimeout(() => navigate("/setup"), 2000);
    },
  });

  // If user is already signed in, auto-accept
  useEffect(() => {
    if (user && validateQ.data?.valid && !accepted) {
      acceptMut.mutate({ token });
    }
  }, [user, validateQ.data]);

  // ── Loading ────────────────────────────────────────────────────────────────
  if (authLoading || validateQ.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0F2B3C" }}>
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  // ── Invalid / missing token ────────────────────────────────────────────────
  if (!token || validateQ.isError || (validateQ.data && !validateQ.data.valid)) {
    const reason = validateQ.data?.reason ?? "This invitation link is invalid or has expired.";
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "#0F2B3C" }}>
        <Card className="max-w-md w-full border-0 shadow-2xl">
          <CardContent className="pt-10 pb-10 text-center space-y-4">
            <AlertTriangle className="w-12 h-12 mx-auto text-amber-400" />
            <h2 className="text-xl font-semibold text-slate-800">Invitation not found</h2>
            <p className="text-slate-500 text-sm">{reason}</p>
            <Button variant="outline" onClick={() => navigate("/")}>Go to homepage</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Accepted ───────────────────────────────────────────────────────────────
  if (accepted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "#0F2B3C" }}>
        <Card className="max-w-md w-full border-0 shadow-2xl">
          <CardContent className="pt-10 pb-10 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 mx-auto text-green-500" />
            <h2 className="text-xl font-semibold text-slate-800">Welcome to HOCS!</h2>
            <p className="text-slate-500 text-sm">Setting up your account…</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const invite = validateQ.data;

  // ── Welcome screen ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4" style={{ background: "#0F2B3C" }}>
      {/* Logo — transparent-dark wordmark (bars + white text) on dark navy background */}
      <img
        src={BRAND_ASSETS.hocsWordmarkTransparentDark}
        alt="HOCS"
        className="h-10 mb-8"
      />

      <Card className="max-w-md w-full border-0 shadow-2xl">
        <CardContent className="pt-10 pb-10 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: "#1A7A6D" }}
            >
              <Mail className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">You've been invited</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              {invite?.inviterName
                ? <><strong>{invite.inviterName}</strong> has invited you to join</>
                : "You've been invited to join"}{" "}
              <strong>HOCS — Human Oversight Capacity System</strong>, the platform for measuring and improving your organisation's AI governance readiness.
            </p>
          </div>

          {/* Personal note */}
          {invite?.personalNote && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 italic">
              "{invite.personalNote}"
            </div>
          )}

          {/* What you get */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">What you'll get access to</p>
            <ul className="space-y-1.5 text-sm text-slate-600">
              {[
                "Psychometric AI readiness assessment (50 items)",
                "Dimensional dashboard across 5 governance dimensions",
                "EU AI Act Article 4 compliance evidence pack",
                "Action plan library with prioritised interventions",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* CTA */}
          {!user ? (
            <div className="space-y-3 pt-2">
              <Button
                className="w-full font-semibold"
                style={{ background: "#E8734A", color: "#fff" }}
                onClick={() => {
                  // Pass the current URL as returnPath so OAuth redirects back here after sign-in
                  const returnPath = `${window.location.pathname}${window.location.search}`;
                  window.location.href = getLoginUrl(returnPath);
                }}
              >
                Sign in to accept invitation
              </Button>
              <p className="text-xs text-slate-400 text-center">
                New to HOCS? You'll be able to create an account after signing in.
              </p>
            </div>
          ) : (
            <Button
              className="w-full font-semibold"
              style={{ background: "#E8734A", color: "#fff" }}
              onClick={() => acceptMut.mutate({ token })}
              disabled={acceptMut.isPending}
            >
              {acceptMut.isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Accepting…</>
              ) : (
                "Accept invitation & get started"
              )}
            </Button>
          )}

          <p className="text-xs text-slate-400 text-center">
            This invitation expires on{" "}
            <strong>{invite?.expiresAt ? new Date(invite.expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "—"}</strong>.
          </p>
        </CardContent>
      </Card>

      <p className="mt-6 text-xs text-white/40">
        © {new Date().getFullYear()} The Responsible AI Center · info@theraicenter.org
      </p>
    </div>
  );
}
