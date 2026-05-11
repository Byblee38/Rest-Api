import { useNavigate } from "react-router-dom";
import { logoutService } from "../api/services/auth.service";
import {
  clearAuthToken,
  clearAuthUser,
  getAuthUser,
} from "../hooks/useAuth";
import toast from "react-hot-toast";

export default function Navbar() {
  const navigate = useNavigate();
  const user = getAuthUser();

  const handleLogout = async () => {
    try {
      await logoutService();
      toast.success("Logout success");
    } catch {
      toast.error("Logout gagal");
    } finally {
      clearAuthToken();
      clearAuthUser();
      navigate("/");
    }
  };

  return (
    <nav className="sticky top-0 z-50 flex h-[60px] items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-8">
      <button
        type="button"
        onClick={() => navigate("/dashboard")}
        className="flex items-center gap-3"
      >
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] text-sm font-bold text-white">
          F
        </span>
        <span className="text-lg font-extrabold text-[var(--accent)]">
          Formify
        </span>
      </button>

      <div className="flex items-center gap-4">
        {user ? (
          <span className="rounded-lg border border-[var(--accent-dim)] bg-[var(--accent-dim)] px-3 py-1 text-sm font-semibold text-[var(--accent-light)]">
            {user.name}
          </span>
        ) : null}
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-[#FF5F6D66] px-3 py-1 text-sm font-semibold text-[#FF5F6D] transition hover:bg-[#FF5F6D1A]"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
