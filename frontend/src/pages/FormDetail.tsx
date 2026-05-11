import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import TagInput from "../component/TagInput";
import Toggle from "../component/Toggle";
import {
  addQuestionService,
  deleteQuestionService,
  getFormDetailService,
  getResponsesService,
} from "../api/services/forms.service";
import type { FormDetail, FormResponse, QuestionType } from "../types/forms";

const questionTypes: QuestionType[] = [
  "short answer",
  "paragraph",
  "date",
  "multiple choice",
  "dropdown",
  "checkboxes",
];

export default function FormDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"questions" | "responses">(
    "questions",
  );
  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [questionForm, setQuestionForm] = useState({
    name: "",
    choice_type: "short answer" as QuestionType,
    is_required: false,
  });
  const [choices, setChoices] = useState<string[]>([]);
  const [savingQuestion, setSavingQuestion] = useState(false);

  const showChoices = useMemo(
    () =>
      ["multiple choice", "dropdown", "checkboxes"].includes(
        questionForm.choice_type,
      ),
    [questionForm.choice_type],
  );

  const fetchForm = async () => {
    if (!slug) return;
    setLoading(true);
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

  const fetchResponses = async () => {
    if (!slug) return;
    try {
      const response = await getResponsesService(slug);
      setResponses(response.responses || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Gagal memuat responses");
    }
  };

  useEffect(() => {
    fetchForm();
  }, [slug]);

  useEffect(() => {
    if (activeTab === "responses") {
      fetchResponses();
    }
  }, [activeTab, slug]);

  const handleCopyLink = async () => {
    if (!form) return;
    const url = `${window.location.origin}/forms/${form.slug}/submit`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleAddQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!slug) return;
    setSavingQuestion(true);
    try {
      await addQuestionService(slug, {
        name: questionForm.name,
        choice_type: questionForm.choice_type,
        choices: showChoices ? choices : undefined,
        is_required: questionForm.is_required,
      });
      toast.success("Add question success");
      setQuestionForm({
        name: "",
        choice_type: "short answer",
        is_required: false,
      });
      setChoices([]);
      await fetchForm();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Gagal menambah pertanyaan");
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (questionId: number) => {
    if (!slug) return;
    try {
      await deleteQuestionService(slug, questionId);
      toast.success("Remove question success");
      await fetchForm();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Gagal hapus pertanyaan");
    }
  };

  if (loading) {
    return (
      <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-muted)]">
        Loading form detail...
      </div>
    );
  }

  if (!form) {
    return (
      <div className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-muted)]">
        Form not found.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-extrabold text-[var(--text)]">
              {form.name}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              {form.description || "No description provided."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {form.limit_one_response ? (
              <span className="rounded-md border border-[var(--success)]/40 bg-[var(--success)]/10 px-2 py-1 text-[11px] font-semibold text-[var(--success)]">
                Limit 1
              </span>
            ) : null}
            {form.allowed_domains.length ? (
              <span className="rounded-md border border-[var(--accent-dim)] bg-[var(--accent-dim)] px-2 py-1 text-[11px] font-semibold text-[var(--accent-light)]">
                Restricted
              </span>
            ) : (
              <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[11px] font-semibold text-[var(--text-muted)]">
                Public
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)]">
              slug: <span className="font-mono text-[var(--text)]">{form.slug}</span>
            </span>
            <Link
              to={`/forms/${form.slug}/submit`}
              className="text-sm font-semibold text-[var(--accent-light)] hover:text-[var(--text)]"
            >
              Open submit page
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-[var(--text-dim)]">
              Shareable link
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="rounded-[8px] border border-[var(--border)] px-3 py-1 text-xs font-semibold text-[var(--text)]"
            >
              Copy link
            </button>
          </div>
        </div>
      </header>

      <div className="flex gap-6 border-b border-[var(--border)] text-sm">
        {(["questions", "responses"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`pb-3 text-sm font-semibold transition ${
              activeTab === tab
                ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
                : "text-[var(--text-muted)]"
            }`}
          >
            {tab === "questions" ? "Questions" : "Responses"}
          </button>
        ))}
      </div>

      {activeTab === "questions" ? (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <section className="flex flex-col gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-lg font-bold text-[var(--text)]">
              Existing Questions
            </h2>
            {form.questions.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                No questions yet.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {form.questions.map((question) => (
                  <div
                    key={question.id}
                    className="flex items-start justify-between gap-4 rounded-[12px] border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--text)]">
                        {question.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {question.choice_type}
                        {question.is_required ? " • required" : ""}
                      </p>
                      {question.choices ? (
                        <p className="text-xs text-[var(--text-dim)]">
                          Choices: {question.choices}
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(question.id)}
                      className="h-8 w-8 rounded-[8px] border border-[var(--border)] text-sm text-[var(--danger)] hover:bg-[#FF5F6D1A]"
                      aria-label="Delete question"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-lg font-bold text-[var(--text)]">
              Add Question
            </h2>
            <form onSubmit={handleAddQuestion} className="flex flex-col gap-4">
              <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
                Question Name
                <input
                  value={questionForm.name}
                  onChange={(event) =>
                    setQuestionForm({
                      ...questionForm,
                      name: event.target.value,
                    })
                  }
                  className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  placeholder="Most Favorite JS Framework"
                  required
                />
              </label>

              <label className="flex flex-col gap-2 text-[13px] font-semibold text-[var(--text-muted)]">
                Question Type
                <select
                  value={questionForm.choice_type}
                  onChange={(event) =>
                    setQuestionForm({
                      ...questionForm,
                      choice_type: event.target.value as QuestionType,
                    })
                  }
                  className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                >
                  {questionTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              {showChoices ? (
                <TagInput
                  label="Choices"
                  value={choices}
                  onChange={setChoices}
                  placeholder="React JS"
                />
              ) : null}

              <Toggle
                label="Required"
                checked={questionForm.is_required}
                onChange={(value) =>
                  setQuestionForm({ ...questionForm, is_required: value })
                }
              />

              <button
                type="submit"
                className="rounded-[10px] bg-gradient-to-br from-[var(--accent)] to-[#9D6FFF] px-4 py-2 text-sm font-semibold text-white"
                disabled={savingQuestion}
              >
                {savingQuestion ? "Saving..." : "Add Question"}
              </button>
            </form>
          </section>
        </div>
      ) : (
        <section className="flex flex-col gap-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--text)]">Responses</h2>
            <span className="text-sm text-[var(--text-muted)]">
              Total: {responses.length}
            </span>
          </div>

          {responses.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              No responses yet.
            </p>
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-[13px] text-[var(--text-muted)]">
                  <tr>
                    <th className="pb-3">User</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Answers</th>
                    <th className="pb-3">Date</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--text)]">
                  {responses.map((responseItem) => (
                    <tr
                      key={responseItem.id}
                      className="border-t border-[var(--border)]"
                    >
                      <td className="py-3">
                        {responseItem.user?.name || "-"}
                      </td>
                      <td className="py-3">
                        {responseItem.user?.email || "-"}
                      </td>
                      <td className="py-3 text-[var(--text-muted)]">
                        {responseItem.answers?.length || 0}
                      </td>
                      <td className="py-3 text-[var(--text-dim)]">
                        {responseItem.date || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
