import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Context providers
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";

// Components
import Login from "./components/Login";
import SignUp from "./pages/SignUp";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import DashboardLayout from "./components/DashboardLayout";

const AppContent = () => {
  const { theme, toggleTheme } = useTheme();
  const { token, setToken, setDriver } = useAuth();

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#090D16] min-h-screen flex flex-col antialiased text-slate-800 dark:text-slate-100 transition-colors duration-200">
      <ToastContainer position="top-right" autoClose={3000} theme={theme} />

      {!token ? (
        <div className="relative flex-1 flex flex-col justify-center">
          <Routes>
            <Route path="/" element={<Landing theme={theme} setTheme={toggleTheme} />} />
            <Route path="/login" element={<Login setToken={setToken} setDriver={setDriver} />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      ) : (
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/returns" element={<Dashboard />} />
            <Route path="/pool" element={<Dashboard />} />
            <Route path="/complaints" element={<Dashboard />} />
            <Route path="/profile" element={<Dashboard />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
