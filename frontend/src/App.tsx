import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/auth-context";
import { ThemeProvider } from "./context/theme-context";
import { Toaster } from "sonner";
import { ErrorBoundary } from "./components/layout/error-boundary";
import { ProtectedRoute } from "./components/layout/protected-route";
import { Navbar } from "./components/layout/navbar";
import { LoginPage } from "./pages/login";
import { RegisterPage } from "./pages/register";
import { ProjectsPage } from "./pages/projects";
import { ProjectDetailPage } from "./pages/project-detail";

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ErrorBoundary>
            <div className="min-h-screen bg-background">
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route element={<ProtectedRoute />}>
                  <Route element={<Navbar />}>
                    <Route path="/projects" element={<ProjectsPage />} />
                    <Route
                      path="/projects/:id"
                      element={<ProjectDetailPage />}
                    />
                  </Route>
                </Route>
                <Route path="*" element={<Navigate to="/projects" replace />} />
              </Routes>
              <Toaster richColors position="bottom-right" />
            </div>
          </ErrorBoundary>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
