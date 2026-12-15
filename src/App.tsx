import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { OpportunityProvider } from './context/OpportunityContext';
import { StudentProvider } from './context/StudentContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { AdminRoute } from './components/common/AdminRoute';
import { AppLayout } from './components/layout/AppLayout';
import { PublicLayout } from './components/layout/PublicLayout';
import { PageSkeleton } from './components/common/Skeleton';

const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const PricingPage = lazy(() => import('./pages/PricingPage').then((m) => ({ default: m.PricingPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const OpportunitiesPage = lazy(() => import('./pages/OpportunitiesPage').then((m) => ({ default: m.OpportunitiesPage })));
const OpportunityDetailsPage = lazy(() => import('./pages/OpportunityDetailsPage').then((m) => ({ default: m.OpportunityDetailsPage })));
const ApplicationsPage = lazy(() => import('./pages/ApplicationsPage').then((m) => ({ default: m.ApplicationsPage })));
const PerformancePage = lazy(() => import('./pages/PerformancePage').then((m) => ({ default: m.PerformancePage })));
const RecommendationsPage = lazy(() => import('./pages/RecommendationsPage').then((m) => ({ default: m.RecommendationsPage })));
const ResourcesPage = lazy(() => import('./pages/ResourcesPage').then((m) => ({ default: m.ResourcesPage })));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const DeadlinesPage = lazy(() => import('./pages/DeadlinesPage').then((m) => ({ default: m.DeadlinesPage })));
const SavedOpportunitiesPage = lazy(() => import('./pages/SavedOpportunitiesPage').then((m) => ({ default: m.SavedOpportunitiesPage })));
const SetupGuidePage = lazy(() => import('./pages/SetupGuidePage').then((m) => ({ default: m.SetupGuidePage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));

const AboutPage = lazy(() => import('./pages/legal/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/legal/ContactPage').then((m) => ({ default: m.ContactPage })));
const PrivacyPolicyPage = lazy(() => import('./pages/legal/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage })));
const TermsPage = lazy(() => import('./pages/legal/TermsPage').then((m) => ({ default: m.TermsPage })));
const DisclaimerPage = lazy(() => import('./pages/legal/DisclaimerPage').then((m) => ({ default: m.DisclaimerPage })));

const PageLoader: React.FC = () => (
  <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
    <PageSkeleton />
  </div>
);

const HomeEntry: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <LandingPage />;
  return <AppLayout />;
};

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <OpportunityProvider>
            <StudentProvider>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Public Auth & Marketing Routes */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/welcome" element={<LandingPage />} />

                  {/* Root dynamically shows SaaS Landing Page to guests and Dashboard to authenticated users */}
                  <Route path="/" element={<HomeEntry />}>
                    <Route index element={<DashboardPage />} />
                  </Route>

                  {/* Public Informational, Pricing & Legal Routes */}
                  <Route element={<PublicLayout />}>
                    <Route path="/pricing" element={<PricingPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="/disclaimer" element={<DisclaimerPage />} />
                  </Route>

                  {/* Protected Student Routes */}
                  <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>
                      <Route path="/performance" element={<PerformancePage />} />
                      <Route path="/opportunities" element={<OpportunitiesPage />} />
                      <Route path="/opportunities/:id" element={<OpportunityDetailsPage />} />
                      <Route path="/applications" element={<ApplicationsPage />} />
                      <Route path="/recommendations" element={<RecommendationsPage />} />
                      <Route path="/resources" element={<ResourcesPage />} />
                      <Route path="/analytics" element={<AnalyticsPage />} />
                      <Route path="/notifications" element={<NotificationsPage />} />
                      <Route path="/profile" element={<ProfilePage />} />
                      <Route path="/deadlines" element={<DeadlinesPage />} />
                      <Route path="/saved" element={<SavedOpportunitiesPage />} />
                      <Route path="/setup" element={<SetupGuidePage />} />

                      {/* Strictly Restricted Admin Route */}
                      <Route element={<AdminRoute />}>
                        <Route path="/admin" element={<AdminPage />} />
                      </Route>
                    </Route>
                  </Route>

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </StudentProvider>
          </OpportunityProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
