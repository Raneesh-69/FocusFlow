import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import ToastProvider from "./components/Toast";
import ProtectedRoute from "./components/ProtectedRoute";
import UserLayout from "./components/UserLayout";
import AdminLayout from "./components/AdminLayout";

import LoginSelection from "./pages/LoginSelection";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminActivity from "./pages/admin/AdminActivity";

import PageTransition from "./components/PageTransition";

/*
=========================================================
PUBLIC ONLY ROUTE
=========================================================
*/

const PublicOnlyRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

/*
=========================================================
ADMIN PROTECTED ROUTE
=========================================================
*/

const AdminProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

/*
=========================================================
APP
=========================================================
*/

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* =================================================
                            LOGIN SELECTION
                        ================================================= */}

            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <PageTransition>
                    <LoginSelection />
                  </PageTransition>
                </PublicOnlyRoute>
              }
            />

            {/* =================================================
                            USER LOGIN
                        ================================================= */}

            <Route
              path="/login/user"
              element={
                <PublicOnlyRoute>
                  <PageTransition>
                    <Login />
                  </PageTransition>
                </PublicOnlyRoute>
              }
            />

            {/* =================================================
                            USER REGISTER
                        ================================================= */}

            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <PageTransition>
                    <Register />
                  </PageTransition>
                </PublicOnlyRoute>
              }
            />

            {/* =================================================
                            USER PROTECTED ROUTES
                        ================================================= */}

            <Route
              element={
                <ProtectedRoute>
                  <UserLayout />
                </ProtectedRoute>
              }
            >
              <Route
                path="/dashboard"
                element={
                  <PageTransition>
                    <Dashboard />
                  </PageTransition>
                }
              />

              <Route
                path="/analytics"
                element={
                  <PageTransition>
                    <Analytics />
                  </PageTransition>
                }
              />

              <Route
                path="/settings"
                element={
                  <PageTransition>
                    <Settings />
                  </PageTransition>
                }
              />
            </Route>

            {/* =================================================
                            ADMIN LOGIN
                        ================================================= */}

            <Route
              path="/admin/login"
              element={
                <PublicOnlyRoute>
                  <PageTransition>
                    <AdminLogin />
                  </PageTransition>
                </PublicOnlyRoute>
              }
            />

            {/* =================================================
                            ADMIN PROTECTED ROUTES
                        ================================================= */}

            <Route
              element={
                <AdminProtectedRoute>
                  <AdminLayout />
                </AdminProtectedRoute>
              }
            >
              <Route
                path="/admin"
                element={
                  <PageTransition>
                    <AdminDashboard />
                  </PageTransition>
                }
              />

              <Route
                path="/admin/users"
                element={
                  <PageTransition>
                    <AdminUsers />
                  </PageTransition>
                }
              />

              <Route
                path="/admin/analytics"
                element={
                  <PageTransition>
                    <AdminAnalytics />
                  </PageTransition>
                }
              />

              <Route
                path="/admin/activity"
                element={
                  <PageTransition>
                    <AdminActivity />
                  </PageTransition>
                }
              />

              <Route
                path="/admin/settings"
                element={
                  <PageTransition>
                    <AdminSettings />
                  </PageTransition>
                }
              />
            </Route>

            {/* =================================================
                            DEFAULT ROUTES
                        ================================================= */}

            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
