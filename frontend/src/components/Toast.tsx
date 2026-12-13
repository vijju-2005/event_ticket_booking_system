import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

type ToastKind = "success" | "error" | "warning";
type ToastMessage = { id: number; kind: ToastKind; message: string };

const ToastContext = createContext<((kind: ToastKind, message: string) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const notify = useCallback((kind: ToastKind, message: string) => {
    setToast({ id: Date.now(), kind, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const styles: Record<ToastKind, string> = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    error: "border-rose-200 bg-rose-50 text-rose-900",
    warning: "border-amber-200 bg-amber-50 text-amber-900"
  };
  const icons: Record<ToastKind, string> = { success: "✓", error: "!", warning: "!" };

  return (
    <ToastContext.Provider value={notify}>
      {children}
      {toast && (
        <div className={`toast-enter fixed right-4 top-20 z-50 flex w-[min(24rem,calc(100vw-2rem))] items-start gap-3 rounded-xl border p-4 shadow-xl ${styles[toast.kind]}`} role="status" key={toast.id}>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/80 font-bold" aria-hidden="true">{icons[toast.kind]}</span>
          <p className="flex-1 text-sm font-semibold">{toast.message}</p>
          <button type="button" className="rounded p-1 text-current/70 hover:bg-black/5" aria-label="Close notification" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error("useToast must be used within ToastProvider");
  return notify;
}
