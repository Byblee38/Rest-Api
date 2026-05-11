import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import TagInput from "../component/TagInput";
import Toggle from "../component/Toggle";
import { createFormService } from "../api/services/forms.service";

export default function CreateForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [domains, setDomains] = useState<string[]>([]);
  const [limitOne, setLimitOne] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await createFormService({
        name: form.name,
        slug: form.slug,
        description: form.description || undefined,
        allowed_domains: domains,
        limit_one_response: limitOne,
      });
      toast.success(response.message);
      navigate(`/forms/${response.form.slug}`);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Create form gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header>
        <h1 className="text-[22px] font-extrabold text-[var(--text)]">
          Create Form
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Build a new form and share it with your audience.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-6 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
          Form Name *
          <input
            value={form.name}
            onChange={(event) =>
              setForm({ ...form, name: event.target.value })
            }
            className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            placeholder="Stacks of Web Tech Members"
            required
          />
        </label>

        <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
          Slug *
          <input
            value={form.slug}
            onChange={(event) =>
              setForm({ ...form, slug: event.target.value })
            }
            className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            placeholder="member-stacks"
            required
          />
          <span className="text-[11px] font-normal text-[var(--text-dim)]">
            Use alphanumeric, dash, or dot.
          </span>
        </label>

        <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
          Description
          <textarea
            value={form.description}
            onChange={(event) =>
              setForm({ ...form, description: event.target.value })
            }
            className="min-h-[100px] rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            placeholder="To collect all of favorite stacks"
          />
        </label>

        <TagInput
          label="Allowed Domains"
          value={domains}
          onChange={setDomains}
          placeholder="webtech.id"
        />

        <Toggle
          label="Limit one response"
          checked={limitOne}
          onChange={setLimitOne}
        />

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white"
            disabled={loading}
          >
            {loading ? "Saving..." : "Create Form"}
          </button>
        </div>
      </form>
    </div>
  );
}
