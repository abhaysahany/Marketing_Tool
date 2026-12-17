import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminRoute from './components/auth/AdminRoute';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import AdminApiKeys from './pages/AdminApiKeys';
import AdminOverview from './pages/AdminOverview';
import AdminSettings from './pages/AdminSettings';
import Dashboard from './pages/Dashboard';
import LeadGeneration from './pages/LeadGeneration';
import Login from './pages/Login';
import MarketingPlanner from './pages/MarketingPlanner';
import ModulePlaceholder from './pages/ModulePlaceholder';
import NewLeads from './pages/NewLeads';
import Register from './pages/Register';
import SsoCallback from './pages/SsoCallback';
import SsoTest from './pages/SsoTest';
import StrategyGenealogy from './pages/StrategyGenealogy';
import StrategyManagement from './pages/StrategyManagement';
import WhatsappMarketing from './pages/WhatsappMarketing';
import AdminApprovals from './pages/marketing-tools/AdminApprovals';
import AdminCategories from './pages/marketing-tools/AdminCategories';
import AdminSubcategories from './pages/marketing-tools/AdminSubcategories';
import AdminUploadContent from './pages/marketing-tools/AdminUploadContent';
import GenerateContent from './pages/marketing-tools/GenerateContent';
import TemplateLibrary from './pages/marketing-tools/TemplateLibrary';
import TextLibrary from './pages/marketing-tools/TextLibrary';
import VideoLibrary from './pages/marketing-tools/VideoLibrary';
import ContactLists from './pages/contacts/ContactLists';
import Contacts from './pages/contacts/Contacts';
import UrlShortener from './pages/digital-marketing/UrlShortener';
import UtmQrBuilder from './pages/digital-marketing/UtmQrBuilder';

function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/sso-login" element={<SsoCallback />} />
          <Route path="/sso-test" element={<SsoTest />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/strategy"
            element={
              <ProtectedRoute>
                <Navigate to="/strategy/strategies" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/strategy/strategies"
            element={
              <ProtectedRoute>
                <StrategyManagement initialTab="strategies" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/strategy/campaigns"
            element={
              <ProtectedRoute>
                <StrategyManagement initialTab="campaigns" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/strategy/tactics"
            element={
              <ProtectedRoute>
                <StrategyManagement initialTab="tactics" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/strategy/genealogy"
            element={
              <ProtectedRoute>
                <StrategyGenealogy />
              </ProtectedRoute>
            }
          />

          <Route
            path="/planner"
            element={
              <ProtectedRoute>
                <MarketingPlanner />
              </ProtectedRoute>
            }
          />

          <Route
            path="/campaigns/whatsapp"
            element={
              <ProtectedRoute>
                <WhatsappMarketing />
              </ProtectedRoute>
            }
          />
          <Route
            path="/campaigns/:channel"
            element={
              <ProtectedRoute>
                <ModulePlaceholder
                  section="Marketing Campaigns"
                  title="Campaigns Workspace"
                  description="Manage Email, Social, SMS, WhatsApp, and Engagement Pop-Up campaigns from one place."
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/contacts"
            element={
              <ProtectedRoute>
                <Contacts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contacts/lists"
            element={
              <ProtectedRoute>
                <ContactLists />
              </ProtectedRoute>
            }
          />
          <Route
            path="/digital-marketing/utm-qr"
            element={
              <ProtectedRoute>
                <UtmQrBuilder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/digital-marketing/short-links"
            element={
              <ProtectedRoute>
                <UrlShortener />
              </ProtectedRoute>
            }
          />

          <Route
            path="/lead-generation"
            element={
              <ProtectedRoute>
                <Navigate to="/lead-generation/dashboard" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lead-generation/dashboard"
            element={
              <ProtectedRoute>
                <LeadGeneration initialTab="dashboard" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lead-generation/leads"
            element={
              <ProtectedRoute>
                <LeadGeneration initialTab="leads" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lead-generation/activities"
            element={
              <ProtectedRoute>
                <LeadGeneration initialTab="activities" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lead-generation/tracker"
            element={
              <ProtectedRoute>
                <LeadGeneration initialTab="tracker" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lead-generation/new-leads"
            element={
              <ProtectedRoute>
                <NewLeads />
              </ProtectedRoute>
            }
          />
          <Route
            path="/journeys"
            element={
              <ProtectedRoute>
                <ModulePlaceholder
                  section="Campaigns & Growth"
                  title="Customer Journeys"
                  description="Automate multi-step customer journeys across channels."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <ModulePlaceholder
                  section="Insights & Assets"
                  title="Website Analytics"
                  description="Track website visitors, conversions, and campaign attribution."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/library"
            element={
              <ProtectedRoute>
                <ModulePlaceholder
                  section="Insights & Assets"
                  title="Media & Template Library"
                  description="Manage approved creatives, templates, and marketing assets."
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/marketing-tools/generate"
            element={
              <ProtectedRoute>
                <Navigate to="/marketing-tools/generate-image" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/marketing-tools/generate-image"
            element={
              <ProtectedRoute>
                <GenerateContent modeFilter="image" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/marketing-tools/generate-text"
            element={
              <ProtectedRoute>
                <GenerateContent modeFilter="text" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/library/templates"
            element={
              <ProtectedRoute>
                <TemplateLibrary />
              </ProtectedRoute>
            }
          />
          <Route
            path="/library/texts"
            element={
              <ProtectedRoute>
                <TextLibrary />
              </ProtectedRoute>
            }
          />
          <Route
            path="/library/videos"
            element={
              <ProtectedRoute>
                <VideoLibrary />
              </ProtectedRoute>
            }
          />
          <Route
            path="/marketing-tools/categories"
            element={
              <AdminRoute>
                <AdminCategories />
              </AdminRoute>
            }
          />
          <Route
            path="/marketing-tools/subcategories"
            element={
              <AdminRoute>
                <AdminSubcategories />
              </AdminRoute>
            }
          />
          <Route
            path="/marketing-tools/upload-content"
            element={
              <ProtectedRoute>
                <AdminUploadContent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <AdminOverview title="Users & Access Control" />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/approvals"
            element={
              <AdminRoute>
                <AdminApprovals />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <AdminRoute>
                <AdminSettings />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/api-keys"
            element={
              <AdminRoute>
                <AdminApiKeys />
              </AdminRoute>
            }
          />

          <Route
            path="*"
            element={
              <ProtectedRoute>
                <Navigate to="/dashboard" replace />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </SettingsProvider>
  );
}

export default App;
