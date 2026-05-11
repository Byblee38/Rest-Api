import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { getFormDetailService, submitResponseService } from "../api/services/forms.service";
import { getAuthUser } from "../hooks/useAuth";
import type { FormDetail, Question } from "../types/forms";

export default function FormSubmit() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const user = getAuthUser();
  const [form, setForm] = useState<FormDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});

  useEffect(() => {
    const fetchForm = async () => {
      if (!slug) return;
      try {
        const response = await getFormDetailService(slug);
        setForm(response.form);
      } catch (error: any) {
        if (error?.response?.status === 403) {
          navigate("/forbidden");
          return;
        }
        toast.error(error?.response?.data?.message || "Gagal memuat form");
      } finally {
        setLoading(false);
      }
    };

    fetchForm();
  }, [navigate, slug]);

  const requiredMissing = useMemo(() => {
    if (!form) return true;
    return form.questions.some((question) => {
      if (!question.is_required) return false;
      const value = answers[question.id];
      if (Array.isArray(value)) {
        return value.length === 0;
      }
      return !value;
    });
  }, [answers, form]);

  const handleChange = (
    question: Question,
    value: string | string[],
  ) => {
    setAnswers((prev) => ({ ...prev, [question.id]: value }));
  };

  const handleCheckboxToggle = (question: Question, option: string) => {
    const current = answers[question.id];
    const list = Array.isArray(current) ? current : [];
    if (list.includes(option)) {
      handleChange(
        question,
        list.filter((item) => item !== option),
      );
    } else {
      handleChange(question, [...list, option]);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!slug || !form) return;
    setSubmitting(true);
    try {
      await submitResponseService(slug, {
        answers: form.questions.map((question) => ({
          question_id: question.id,
          value: answers[question.id] ?? "",
        })),
      });
      toast.success("Submit response success");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Submit gagal");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-muted)]">
        Loading form...
      </div>
    );
  }

  if (!form) {
    return (
      <div className="mx-auto max-w-3xl rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-muted)]">
        Form not found.
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
        <h1 className="text-[22px] font-extrabold text-[var(--text)]">
          {form.name}
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          {form.description || "No description provided."}
        </p>
        <p className="mt-3 text-xs text-[var(--text-dim)]">
          Logged in as: {user?.email || "-"}
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        {form.questions.map((question) => {
          const options = question.choices
            ? question.choices.split(",")
            : [];
          const value = answers[question.id] ?? "";

          return (
            <div key={question.id} className="flex flex-col gap-2">
              <label className="text-[13px] font-semibold text-[var(--text-muted)]">
                {question.name}
                {question.is_required ? (
                  <span className="ml-1 text-[var(--danger)]">*</span>
                ) : null}
              </label>

              {question.choice_type === "short answer" ? (
                <input
                  value={String(value)}
                  onChange={(event) =>
                    handleChange(question, event.target.value)
                  }
                  className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              ) : null}

              {question.choice_type === "paragraph" ? (
                <textarea
                  value={String(value)}
                  onChange={(event) =>
                    handleChange(question, event.target.value)
                  }
                  className="min-h-[120px] rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              ) : null}

              {question.choice_type === "date" ? (
                <input
                  type="date"
                  value={String(value)}
                  onChange={(event) =>
                    handleChange(question, event.target.value)
                  }
                  className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              ) : null}

              {question.choice_type === "multiple choice" ? (
                <div className="flex flex-col gap-2">
                  {options.map((option) => (
                    <label
                      key={option}
                      className="flex items-center gap-2 text-sm text-[var(--text)]"
                    >
                      <input
                        type="radio"
                        name={`q-${question.id}`}
                        checked={value === option}
                        onChange={() => handleChange(question, option)}
                      />
                      {option}
                    </label>
                  ))}
                </div>
              ) : null}

              {question.choice_type === "dropdown" ? (
                <select
                  value={String(value)}
                  onChange={(event) =>
                    handleChange(question, event.target.value)
                  }
                  className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                >
                  <option value="">Select</option>
                  {options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : null}

              {question.choice_type === "checkboxes" ? (
                <div className="flex flex-col gap-2">
                  {options.map((option) => (
                    <label
                      key={option}
                      className="flex items-center gap-2 text-sm text-[var(--text)]"
                    >
                      <input
                        type="checkbox"
                        checked={
                          Array.isArray(value) ? value.includes(option) : false
                        }
                        onChange={() => handleCheckboxToggle(question, option)}
                      />
                      {option}
                    </label>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}

        <button
          type="submit"
          className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          disabled={requiredMissing || submitting}
        >
          {submitting ? "Submitting..." : "Submit Response"}
        </button>
      </form>
    </div>
  );
}
