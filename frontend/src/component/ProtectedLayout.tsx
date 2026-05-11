import { Navigate, Outlet } from "react-router-dom";
import { isAuthenticated } from "../hooks/useAuth";
import Navbar from "./Navbar";

export default function ProtectedLayout() {
  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen text-[var(--text)]">
      <Navbar />
      <main className="px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}
