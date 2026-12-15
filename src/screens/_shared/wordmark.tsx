/** The respond.io name as plain text, for the pages before the app opens. Not a logo file. */
import { cn } from "@/lib/cn";

export function Wordmark({ className }: { className?: string }) {
  return (
    <p className={cn("text-large font-semibold text-text-strong", className)}>
      respond<span className="text-text-secondary">.io</span>
    </p>
  );
}
