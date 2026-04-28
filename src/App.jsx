import React, { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import LandingPage from "@/pages/LandingPage";
import HomePage from "@/pages/HomePage";
import RepositoryAnalysisPage from "@/pages/RepositoryAnalysisPage";
import { getCurrentUser } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

function App() {
  const { setUser, setAuthChecked } = useAuthStore();

  useEffect(() => {
    let mounted = true;

    async function checkAuth() {
      try {
        const data = await getCurrentUser();

        if (mounted) {
          setUser(data.user);
        }
      } catch (error) {
        if (mounted) {
          setAuthChecked();
        }
      }
    }

    checkAuth();

    return () => {
      mounted = false;
    };
  }, [setUser, setAuthChecked]);

  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route
          path="/repository-analysis"
          element={<RepositoryAnalysisPage />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;