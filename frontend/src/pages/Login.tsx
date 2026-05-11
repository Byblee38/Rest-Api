import { useState, type FormEvent, type MouseEvent } from "react";
import { useLogin } from "../hooks/useLogin";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading } = useLogin();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const togglePassword = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setShowPassword((prev) => !prev);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch {
      // handled in hook
    }
  };

  return (
    <div className="min-h-screen w-full px-6 py-12">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-8 shadow-[0_20px_60px_rgba(15,15,19,0.45)]">
        <div className="flex flex-col gap-2 text-center">
          <span className="text-2xl font-extrabold text-[var(--text)]">
            Formify
          </span>
          <p className="text-sm text-[var(--text-muted)]">
            Log-in with your account
          </p>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
            Email
            <input
              type="email"
              placeholder="user@email.com"
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
              className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              required
            />
          </label>

          <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
            Password
            <div className="flex items-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="********"
                value={form.password}
                onChange={(event) =>
                  setForm({ ...form, password: event.target.value })
                }
                className="w-full bg-transparent text-sm text-[var(--text)] outline-none"
                required
              />
              <button
                type="button"
                onClick={togglePassword}
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Toggle password"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(123,97,255,0.3)] transition hover:translate-y-[-1px]"
            disabled={loading}
          >
            {loading ? "Loading..." : "Login"}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--text-dim)]">
          Use provided accounts in the project context.
        </p>
      </div>
    </div>
  );
}
