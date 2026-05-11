import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getFormsService } from "../api/services/forms.service";
import type { FormSummary } from "../types/forms";
import { clearAuthToken, clearAuthUser } from "../hooks/useAuth";

export default function Dashboard() {
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchForms = async () => {
      try {
        const response = await getFormsService();
        setForms(response.forms || []);
      } catch (error: any) {
        if (error?.response?.status === 401) {
          clearAuthToken();
          clearAuthUser();
          navigate("/");
          return;
        }
        toast.error("Gagal memuat forms");
      } finally {
        setLoading(false);
      }
    };

    fetchForms();
  }, [navigate]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-extrabold text-[var(--text)]">
            Your Forms
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Manage forms you have created.
          </p>
        </div>
        <Link
          to="/forms/create"
          className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(123,97,255,0.3)]"
        >
          Create Form
        </Link>
      </header>

      {loading ? (
        <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-muted)]">
          Loading forms...
        </div>
      ) : forms.length === 0 ? (
        <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-muted)]">
          No forms yet. Create your first form.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {forms.map((form) => (
            <Link
              to={`/forms/${form.slug}`}
              key={form.id}
              className="group flex flex-col gap-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:-translate-y-1 hover:border-[var(--accent)]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-[var(--text)]">
                  {form.name}
                </h3>
                {form.limit_one_response ? (
                  <span className="rounded-md border border-[var(--success)]/40 bg-[var(--success)]/10 px-2 py-1 text-[11px] font-semibold text-[var(--success)]">
                    Limit 1
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                {form.description || "No description provided."}
              </p>
              <span className="text-xs font-semibold text-[var(--text-dim)]">
                slug: <span className="font-mono">{form.slug}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
