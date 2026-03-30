import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function InvitePage() {
  const { token } = useParams<{ token: string }>();
  const [, navigate] = useLocation();
  const { user, loading } = useAuth();
  const [accepted, setAccepted] = useState(false);

  const inviteQuery = trpc.invitation.getByToken.useQuery(
    { token: token ?? "" },
    { enabled: !!token }
  );

  const acceptMutation = trpc.invitation.accept.useMutation({
    onSuccess: (result) => {
      setAccepted(true);
      toast.success("Invitation accepted!");
      setTimeout(() => navigate(`/dashboard/${result.orgId}`), 1500);
    },
    onError: (err: any) => toast.error(err.message),
  });

  const invite = inviteQuery.data;

  if (loading || inviteQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!invite || inviteQuery.isError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "oklch(0.98 0.005 264)" }}>
        <Card className="max-w-md w-full">
          <CardContent className="pt-8 pb-8 text-center">
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-amber-500" />
            <h2 className="text-xl font-semibold mb-2">Invalid Invitation</h2>
            <p className="text-muted-foreground">This invitation link is invalid or has expired.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (accepted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "oklch(0.98 0.005 264)" }}>
        <Card className="max-w-md w-full">
          <CardContent className="pt-8 pb-8 text-center">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-green-500" />
            <h2 className="text-xl font-semibold mb-2">Welcome aboard!</h2>
            <p className="text-muted-foreground">Redirecting you to the dashboard...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "oklch(0.98 0.005 264)" }}>
      <Card className="max-w-md w-full">
        <CardContent className="pt-8 pb-8">
          <div className="text-center mb-6">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4" style={{ background: "oklch(0.32 0.12 264)" }}>
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-display text-foreground mb-2">You've been invited</h2>
            <p className="text-muted-foreground">
              You've been invited to join <strong>{(invite as any).orgName ?? "an organisation"}</strong> on HOCS as a <strong>{(invite as any).orgRole ?? "member"}</strong>.
            </p>
          </div>

          {!user ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground text-center">Sign in to accept this invitation</p>
              <Button className="w-full" onClick={() => window.location.href = getLoginUrl()}>
                Sign In to Accept
              </Button>
            </div>
          ) : (
            <Button
              className="w-full"
              onClick={() => acceptMutation.mutate({ token: token ?? "" })}
              disabled={acceptMutation.isPending}
            >
              {acceptMutation.isPending ? "Accepting..." : "Accept Invitation"}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
