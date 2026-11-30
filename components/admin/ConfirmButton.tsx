"use client";

export default function ConfirmButton({ children, message }: { children: React.ReactNode; message: string }) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className="inline-flex items-center gap-2 rounded-full border border-red-400/30 px-4 py-2 text-xs text-red-200 transition-colors hover:bg-red-400/10"
    >
      {children}
    </button>
  );
}
