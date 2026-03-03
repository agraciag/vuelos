"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body style={{ padding: 40, fontFamily: "monospace" }}>
        <h2>Error global</h2>
        <pre style={{ whiteSpace: "pre-wrap", color: "red" }}>
          {error.message}
        </pre>
        <pre style={{ whiteSpace: "pre-wrap", fontSize: 12, color: "#666" }}>
          {error.stack}
        </pre>
        <button onClick={reset} style={{ marginTop: 20, padding: "8px 16px" }}>
          Reintentar
        </button>
      </body>
    </html>
  );
}
