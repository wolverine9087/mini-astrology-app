import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Orbit } from "lucide-react";
import api from "./api/client.js";
import AppShell from "./components/AppShell.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api.get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  async function logout() {
    try {
      await api.post("/auth/logout");
    } catch {
      return;
    }
    setUser(null);
  }

  if (checking) {
    return <div className="loading-screen"><Orbit className="spin" size={30} /> Aligning the stars...</div>;
  }

  return (
    <AppShell user={user} onLogout={logout}>
      {user ? (
        <Routes>
          <Route path="/dashboard" element={<DashboardPage user={user} />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      ) : (
        <Routes>
          <Route path="/register" element={<AuthPage mode="register" setUser={setUser} />} />
          <Route path="/login" element={<AuthPage mode="login" setUser={setUser} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </AppShell>
  );
}
