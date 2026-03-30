import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Building2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function OrgSetup() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [sizeBand, setSizeBand] = useState("");
  const [contactEmail, setContactEmail] = useState(user?.email ?? "");

  const createOrg = trpc.org.create.useMutation({
    onSuccess: (org) => {
      if (org) navigate(`/dashboard/${org.id}`);
    },
    onError: (err) => toast.error(err.message),
  });

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" /></div>;

  if (!isAuthenticated) {
    window.location.href = getLoginUrl();
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { toast.error("Organisation name is required"); return; }
    createOrg.mutate({ name, industry: industry || undefined, sizeBand: sizeBand || undefined, primaryContactEmail: contactEmail || undefined });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "oklch(0.98 0.005 264)" }}>
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "oklch(0.32 0.12 264)" }}>
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-display text-foreground">Set Up Your Organisation</h1>
          <p className="text-muted-foreground mt-2">Configure your HOCS workspace to get started</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Organisation Details
            </CardTitle>
            <CardDescription>This information helps calibrate benchmarks and generate compliance reports.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Organisation Name *</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Acme Corporation" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry">Industry</Label>
                <Select value={industry} onValueChange={setIndustry}>
                  <SelectTrigger id="industry">
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="financial_services">Financial Services</SelectItem>
                    <SelectItem value="healthcare">Healthcare</SelectItem>
                    <SelectItem value="technology">Technology</SelectItem>
                    <SelectItem value="manufacturing">Manufacturing</SelectItem>
                    <SelectItem value="professional_services">Professional Services</SelectItem>
                    <SelectItem value="public_sector">Public Sector</SelectItem>
                    <SelectItem value="retail">Retail</SelectItem>
                    <SelectItem value="energy">Energy</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="size">Organisation Size</Label>
                <Select value={sizeBand} onValueChange={setSizeBand}>
                  <SelectTrigger id="size">
                    <SelectValue placeholder="Select size band" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="under_500">Under 500 employees</SelectItem>
                    <SelectItem value="500_2000">500–2,000 employees</SelectItem>
                    <SelectItem value="2001_10000">2,001–10,000 employees</SelectItem>
                    <SelectItem value="10001_50000">10,001–50,000 employees</SelectItem>
                    <SelectItem value="over_50000">Over 50,000 employees</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Primary Contact Email</Label>
                <Input id="email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="governance@company.com" />
              </div>

              <Button type="submit" className="w-full" disabled={createOrg.isPending}>
                {createOrg.isPending ? "Creating..." : "Create Organisation"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
