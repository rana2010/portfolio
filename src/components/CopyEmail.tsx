import { useEffect, useState } from "react";

export const EMAIL = "ranaebrahim@aucegypt.edu";

/* Copies the address and says so for a moment; without clipboard access it opens the mail app. The footer swaps
   its word ("Email copied ✓"); the nav keeps "Contact" and shows a small tooltip with the address that was copied,
   so the nav never changes width. */
export function CopyEmail({
  label,
  copiedLabel,
  tip,
  className,
}: {
  label: string;
  copiedLabel?: string;
  tip?: boolean;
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
      {tip && copied ? <span className="copy-email__tip">{EMAIL} copied</span> : null}
      <span className="sr-only" aria-live="polite">
        {copied ? `${EMAIL} copied` : ""}
      </span>
    </a>
  );
}
