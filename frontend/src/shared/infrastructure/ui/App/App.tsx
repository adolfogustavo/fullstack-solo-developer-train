import { BrowserRouter, Routes as RouterRoutes, Route } from 'react-router-dom';
import { HealthPage } from '../../../../health/infrastructure/ui/health/health.page';
import { LoginPage } from '../../../../auth/infrastructure/ui/login/login.page';
import { VerifyOTPPage } from '../../../../auth/infrastructure/ui/verify-otp/verify-otp.page';
import { ProfilePage } from '../../../../profile/infrastructure/ui/profile/profile.page';
import { ProtectedRoute } from '../ProtectedRoute/ProtectedRoute';
import { ProtectedAdminRoute } from '../ProtectedAdminRoute/ProtectedAdminRoute';
import { UsersPage } from '../../../../users/infrastructure/ui/users/users.page';
import { HomePage } from '../Home/Home.page';
import { Layout } from '../Layout/Layout';
import { Routes } from '../routes';
import { AppProviders } from '../../context/AppProviders';
import { SessionRestore } from '../SessionRestore/SessionRestore';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <SessionRestore>
          <RouterRoutes>
            <Route
              path={Routes.Home}
              element={
                <Layout>
                  <HomePage />
                </Layout>
              }
            />
            <Route
              path={Routes.Health}
              element={
                <Layout>
                  <HealthPage />
                </Layout>
              }
            />
            <Route path={Routes.Login} element={<LoginPage />} />
            <Route path={Routes.Verify} element={<VerifyOTPPage />} />
            <Route
              path={Routes.Profile}
              element={
                <ProtectedRoute>
                  <Layout>
                    <ProfilePage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path={Routes.Users}
              element={
                <ProtectedRoute>
                  <ProtectedAdminRoute>
                    <Layout>
                      <UsersPage />
                    </Layout>
                  </ProtectedAdminRoute>
                </ProtectedRoute>
              }
            />
          </RouterRoutes>
        </SessionRestore>
      </AppProviders>
    </BrowserRouter>
  );
}

export default App;
