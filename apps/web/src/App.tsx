
import { Routes, Route, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getHealth } from "./services/health.service";

import { RegisterPage } from "./pages/auth/register/register.page";
import { LoginPage } from "./pages/auth/login/login.page";
import { ProfilePage } from "./pages/profile/profile.page";

import { ProtectedRoute } from "./routes/protected-route";
import { GuestRoute } from "./routes/guest-route";

import { useAuthStore } from "./stores/auth.store";
import { useLogoutMutation } from "./hooks/use-auth";

import { SocketStatus } from "./components/socket/socket-status";

const HomePage = () => {
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogoutMutation();

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["health"],
    queryFn: getHealth,
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  if (isPending) {
    return <div>Connecting to Connectly API...</div>;
  }

  if (isError) {
    return <div>Backend connection failed: {error.message}</div>;
  }

  return (
    <main>
      <h1>Welcome to Connectly</h1>

      <section>
        <h2>Socket Connection</h2>
        <SocketStatus />
      </section>

      <section>
        <h2>Account Information</h2>
        <p>Username: {user?.username}</p>
        <p>Email: {user?.email}</p>
        <p>Display Name: {user?.displayName}</p>

        <Link to="/profile">Manage Profile</Link>
      </section>

      <section>
        <h2>Backend Information</h2>
        <p>Backend: {data.message}</p>
        <p>Status: {data.data.status}</p>
        <p>Timestamp: {data.data.timestamp}</p>
      </section>

      <button
        type="button"
        onClick={handleLogout}
        disabled={logoutMutation.isPending}
      >
        {logoutMutation.isPending ? "Signing out..." : "Logout"}
      </button>
    </main>
  );
};

function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
    </Routes>
  );
}

export default App;
