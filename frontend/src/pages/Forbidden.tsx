import { Link } from "react-router-dom";

export default function Forbidden() {
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
      <h1 className="text-[22px] font-extrabold text-[var(--text)]">
        Forbidden Access
      </h1>
      <p className="text-sm text-[var(--text-muted)]">
        You do not have permission to access this form.
      </p>
      <Link
        to="/dashboard"
        className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
