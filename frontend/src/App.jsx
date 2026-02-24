import { Routes, Route, Navigate, Link } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import DonationPage from "./pages/DonationPage";
import StudentsPage from "./pages/StudentsPage";
import AllocationPage from "./pages/AllocationPage";
import AuditLogPage from "./pages/AuditLogPage";
import { useAuth } from "./state/AuthContext";
import { useWeb3 } from "./state/Web3Context";

const PrivateRoute = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  const { user, logout } = useAuth();
  const { account, connectWallet } = useWeb3();

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">NGO Scholarship Transparency</div>
        <nav>
          <Link to="/">Dashboard</Link>
          <Link to="/donate">Donate</Link>
          {user?.role === "staff" && <Link to="/students">Students</Link>}
          {user?.role === "admin" && <Link to="/allocate">Allocate</Link>}
          {(user?.role === "admin" || user?.role === "staff") && (
            <Link to="/audit-logs">Audit Logs</Link>
          )}
        </nav>
        <div className="header-right">
          {account ? (
            <span className="wallet">
              {account.slice(0, 6)}...{account.slice(-4)}
            </span>
          ) : (
            <button onClick={connectWallet}>Connect MetaMask</button>
          )}
          {user ? (
            <>
              <span className="user-pill">
                {user.name} ({user.role})
              </span>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </header>

      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <PrivateRoute>
                <DashboardPage />
              </PrivateRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/donate"
            element={
              <PrivateRoute roles={["donor", "admin"]}>
                <DonationPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/students"
            element={
              <PrivateRoute roles={["staff"]}>
                <StudentsPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/allocate"
            element={
              <PrivateRoute roles={["admin"]}>
                <AllocationPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/audit-logs"
            element={
              <PrivateRoute roles={["admin", "staff"]}>
                <AuditLogPage />
              </PrivateRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

