interface ToggleProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}

export default function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-left"
      aria-pressed={checked}
    >
      <span className="text-[13px] font-semibold text-[var(--text-muted)]">
        {label}
      </span>
      <span
        className={`relative h-6 w-11 rounded-full border border-[var(--border)] transition-colors duration-200 ${
          checked ? "bg-[var(--accent)]" : "bg-[var(--border)]"
        }`}
      >
        <span
          className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white transition-all duration-200 ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </span>
    </button>
  );
}
