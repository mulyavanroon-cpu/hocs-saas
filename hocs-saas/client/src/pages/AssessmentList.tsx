import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, BarChart3, Users, Clock, ChevronRight, Copy, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AssessmentList() {
  const { orgId } = useParams<{ orgId: string }>();
  const [, navigate] = useLocation();
  const orgIdNum = parseInt(orgId ?? "0");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const assessmentsQuery = trpc.assessment.list.useQuery({ orgId: orgIdNum }, { enabled: !!orgIdNum });
  const assessmentsList = assessmentsQuery.data ?? [];

  const copyLink = (id: number) => {
    const url = `${window.location.origin}/take/${id}/public`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success("Assessment link copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const statusColor: Record<string, string> = {
    draft: "bg-gray-100 text-gray-700",
    active: "bg-green-100 text-green-700",
    closed: "bg-blue-100 text-blue-700",
    archived: "bg-gray-100 text-gray-500",
  };

  return (
    <DashboardLayout orgId={orgIdNum}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display text-foreground">Assessments</h1>
            <p className="text-muted-foreground text-sm mt-1">Manage and deploy HOCS assessments</p>
          </div>
          <Button onClick={() => navigate(`/dashboard/${orgId}/assessments/new`)}>
            <Plus className="w-4 h-4 mr-2" />
            New Assessment
          </Button>
        </div>

        {assessmentsList.length === 0 && !assessmentsQuery.isLoading && (
          <Card className="border-dashed">
            <CardContent className="py-16 text-center">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-semibold text-foreground mb-2">No Assessments Yet</h3>
              <p className="text-muted-foreground text-sm mb-6">Create your first HOCS assessment to start measuring AI mindset readiness.</p>
              <Button onClick={() => navigate(`/dashboard/${orgId}/assessments/new`)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Assessment
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
        {assessmentsList.map((assessment) => (
          <Card key={assessment.id} className="hover:shadow-md transition-all">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-foreground truncate">{assessment.title}</h3>
                    <Badge className={statusColor[assessment.status ?? "draft"]}>{assessment.status}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {assessment.responseCount} response{assessment.responseCount !== 1 ? "s" : ""}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Created {new Date(assessment.createdAt).toLocaleDateString()}
                    </span>
                    {assessment.closeDate && (
                      <span>Closes {new Date(assessment.closeDate).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {assessment.status === "active" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyLink(assessment.id)}
                    >
                      {copiedId === assessment.id ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span className="ml-1.5 hidden sm:inline">Copy Link</span>
                    </Button>
                  )}
                  {assessment.responseCount >= 5 && (
                    <Button
                      size="sm"
                      onClick={() => navigate(`/dashboard/${orgId}/assessments/${assessment.id}/results`)}
                    >
                      View Results
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
