import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

// Pages
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import AssessmentTake from "./pages/AssessmentTake";
import AssessmentResults from "./pages/AssessmentResults";
import AssessmentList from "./pages/AssessmentList";
import AssessmentCreate from "./pages/AssessmentCreate";
import OrgSetup from "./pages/OrgSetup";
import OrgSettings from "./pages/OrgSettings";
import ActionPlans from "./pages/ActionPlans";
import PulseSurveys from "./pages/PulseSurveys";
import InvitePage from "./pages/InvitePage";
import Reports from "./pages/Reports";
import DimensionDeepDive from "./pages/DimensionDeepDive";
import RegulatoryIntelligence from "./pages/RegulatoryIntelligence";
import Discovery from "./pages/Discovery";
import AIInsights from "./pages/AIInsights";
import CustomQuestions from "./pages/CustomQuestions";
import BusinessUnits from "./pages/BusinessUnits";
import AuditLog from "./pages/AuditLog";
import TranslationHandoff from "./pages/TranslationHandoff";
import ISO42001Alignment from "./pages/ISO42001Alignment";
import PlatformAdmin from "./pages/PlatformAdmin";
import Support from "./pages/Support";
import EnterpriseAuth from "./pages/EnterpriseAuth";
import AdvancedReporting from "./pages/AdvancedReporting";
import GRCIntegration from "./pages/GRCIntegration";
import AdvancedAnalytics from "./pages/AdvancedAnalytics";
import Community from "./pages/Community";
import AITransparency from "./pages/AITransparency";
import Advisory from "./pages/Advisory";
import Tiers from "./pages/Tiers";
import Changelog from "./pages/Changelog";
import SectorHealthcare from "./pages/sectors/Healthcare";
import SectorFinancialServices from "./pages/sectors/FinancialServices";
import SectorPublicSector from "./pages/sectors/PublicSector";
import FRIAPage from "./pages/FRIA";
import AcceptPlatformInvite from "./pages/AcceptPlatformInvite";
import UserProfile from "./pages/UserProfile";
import UnsubscribePage from "./pages/UnsubscribePage";
import RegulatoryUpdates from "./pages/RegulatoryUpdates";
import GdprCompliance from "./pages/GdprCompliance";
import TermsOfService from "./pages/TermsOfService";
import Research from "./pages/Research";

function Router() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/" component={Home} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/take/:assessmentId/:token" component={AssessmentTake} />
      <Route path="/invite/:token" component={InvitePage} />
      <Route path="/accept-invite" component={AcceptPlatformInvite} />

      {/* App (authenticated) */}
      <Route path="/setup" component={OrgSetup} />
      <Route path="/dashboard/:orgId" component={Dashboard} />
      <Route path="/dashboard/:orgId/assessments" component={AssessmentList} />
      <Route path="/dashboard/:orgId/assessments/new" component={AssessmentCreate} />
      <Route path="/dashboard/:orgId/assessments/:assessmentId/results" component={AssessmentResults} />
      <Route path="/dashboard/:orgId/assessments/:assessmentId/dimension/:dimension" component={DimensionDeepDive} />
      <Route path="/dashboard/:orgId/action-plans" component={ActionPlans} />
      <Route path="/dashboard/:orgId/pulse" component={PulseSurveys} />
      <Route path="/dashboard/:orgId/reports" component={Reports} />
      <Route path="/dashboard/:orgId/settings" component={OrgSettings} />
      <Route path="/dashboard/:orgId/regulatory" component={RegulatoryIntelligence} />
      <Route path="/dashboard/:orgId/insights" component={AIInsights} />
      <Route path="/dashboard/:orgId/custom-questions" component={CustomQuestions} />
      <Route path="/dashboard/:orgId/audit-log" component={AuditLog} />
      <Route path="/dashboard/:orgId/business-units" component={BusinessUnits} />
      <Route path="/dashboard/:orgId/translation-handoff" component={TranslationHandoff} />
      <Route path="/dashboard/:orgId/iso42001" component={ISO42001Alignment} />
      <Route path="/dashboard/:orgId/platform-admin" component={PlatformAdmin} />
      <Route path="/dashboard/:orgId/enterprise-auth" component={EnterpriseAuth} />
      <Route path="/dashboard/:orgId/advanced-reporting" component={AdvancedReporting} />
      <Route path="/dashboard/:orgId/grc-integration" component={GRCIntegration} />
      <Route path="/dashboard/:orgId/advanced-analytics" component={AdvancedAnalytics} />
      <Route path="/dashboard/:orgId/community" component={Community} />
      <Route path="/dashboard/:orgId/advisory" component={Advisory} />

      {/* Public discovery health check */}
      <Route path="/discovery" component={Discovery} />
      {/* Support Centre */}
      <Route path="/support" component={Support} />
      {/* AI Transparency Statement — Art. 50 EU AI Act */}
      <Route path="/ai-transparency" component={AITransparency} />
      {/* Platform Tiers */}
      <Route path="/tiers" component={Tiers} />
      {/* What's New changelog */}
      <Route path="/changelog" component={Changelog} />
      {/* Sector pages */}
      <Route path="/sectors/healthcare" component={SectorHealthcare} />
      <Route path="/sectors/financial-services" component={SectorFinancialServices} />
      <Route path="/sectors/public-sector" component={SectorPublicSector} />
      {/* FRIA Module — EU AI Act Art. 27 */}
      <Route path="/dashboard/:orgId/fria" component={FRIAPage} />
      {/* User profile */}
      <Route path="/dashboard/:orgId/profile" component={UserProfile} />
      {/* One-click unsubscribe from regulatory digest emails */}
      <Route path="/unsubscribe" component={UnsubscribePage} />
      {/* Regulatory Updates — Digital Omnibus & EU AI Act developments */}
      <Route path="/regulatory-updates" component={RegulatoryUpdates} />
      {/* GDPR compliance statement */}
      <Route path="/gdpr" component={GdprCompliance} />
      {/* Research & Validation — instrument methodology and peer review status */}
      <Route path="/research" component={Research} />

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
