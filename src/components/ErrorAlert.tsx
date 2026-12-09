interface ErrorAlertProps {
  message: string | null;
  compact?: boolean;
}

export function ErrorAlert({ message, compact = false }: ErrorAlertProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={
        compact
          ? "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
          : "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      }
    >
      {message}
    </div>
  );
}
