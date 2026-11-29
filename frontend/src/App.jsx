import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import WorkspaceLayout from './components/WorkspaceLayout';
import ChatbotPage from './pages/ChatbotPage';
import SalesHistoryPage from './pages/SalesHistoryPage';
import InventoryPage from './pages/InventoryPage';
import InsightsPage from './pages/InsightsPage';
import SettingsPage from './pages/SettingsPage';

function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f8fafc',
          color: '#334155',
          fontWeight: 600,
        }}
      >
        Verifying DukaanAI session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

function PublicAuthRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  if (authLoading) return null;
  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }
  return children;
}

function SubpageScrollWrapper({ children }) {
  return (
    <div className="workspace-subpage-scroll">
      <div className="page-container">{children}</div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/login"
            element={
              <PublicAuthRoute>
                <LoginPage />
              </PublicAuthRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicAuthRoute>
                <SignupPage />
              </PublicAuthRoute>
            }
          />

          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <WorkspaceLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ChatbotPage />} />
            <Route
              path="sales"
              element={
                <SubpageScrollWrapper>
                  <SalesHistoryPage />
                </SubpageScrollWrapper>
              }
            />
            <Route
              path="inventory"
              element={
                <SubpageScrollWrapper>
                  <InventoryPage />
                </SubpageScrollWrapper>
              }
            />
            <Route
              path="insights"
              element={
                <SubpageScrollWrapper>
                  <InsightsPage />
                </SubpageScrollWrapper>
              }
            />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="profile" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </StoreProvider>
    </AuthProvider>
  );
}
