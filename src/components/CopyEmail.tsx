import { useEffect, useState } from "react";

export const EMAIL = "ranaebrahim012@gmail.com";

/* Copies the address and says so for a moment by swapping its word (copiedLabel, e.g. "Email copied");
   without clipboard access it opens the mail app. Used in the footer and in the nav's Contact menu. */
export function CopyEmail({
  label,
  copiedLabel,
  className,
}: {
  label: string;
  copiedLabel?: string;
  className?: string;
}) {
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
      <span>{copied && copiedLabel ? copiedLabel : label}</span>
      <span className="sr-only" aria-live="polite">
        {copied ? `${EMAIL} copied` : ""}
      </span>
    </a>
  );
}
