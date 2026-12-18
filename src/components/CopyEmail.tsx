import { useEffect, useState } from "react";

export const EMAIL = "ranaebrahim@aucegypt.edu";

/* Copies the address and says so for a moment; without clipboard access it opens the mail app. Used in the nav
   ("Contact") and the footer ("Email"). */
export function CopyEmail({ label, copiedLabel, className }: { label: string; copiedLabel: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(t);
  }, [copied]);
  return (
    <a
      className={[className, "copy-email", copied && "is-copied"].filter(Boolean).join(" ")}
      href={`mailto:${EMAIL}`}
      onClick={(e) => {
        if (!navigator.clipboard) return;
        e.preventDefault();
        navigator.clipboard.writeText(EMAIL).then(
          () => setCopied(true),
          () => (window.location.href = `mailto:${EMAIL}`),
        );
      }}
      title={EMAIL}
      aria-label={`${label}: copy my email, ${EMAIL}`}
    >
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </a>
  );
}
