"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GridButton } from "@/app/components/ui/GridButton";

/**
 * Technical Error Toast — Flynn.dude Style
 * Per UI.md §5: Raw technical data exposed, calm error messaging
 * Per BRAND_VOICE.md §4: "The code abides" tone
 */

interface ToastMessage {
  id: string;
  type: "error" | "warning" | "success";
  title: string;
  message: string;
  isRetryable?: boolean;
  onRetry?: () => void;
}

const TYPE_STYLES = {
  error: "border-red-500/40 bg-red-500/5",
  warning: "border-amber/40 bg-amber/5",
  success: "border-code-green/40 bg-code-green/5",
};

const TYPE_TEXT = {
  error: "text-red-400",
  warning: "text-amber",
  success: "text-code-green",
};

export function ErrorToast({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    if (toast.type === "success") {
      const timer = setTimeout(() => onDismiss(toast.id), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast.id, toast.type, onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 40, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.95 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`border rounded-md p-4 mb-2 max-w-lg ${TYPE_STYLES[toast.type]}`}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <p className={`font-display text-xs uppercase tracking-wider font-bold ${TYPE_TEXT[toast.type]}`}>
            {toast.title}
          </p>
          <p className="text-body font-mono text-muted mt-1 whitespace-pre-wrap">
            {toast.message}
          </p>
        </div>
        <button
          onClick={() => onDismiss(toast.id)}
          className="ml-3 text-muted/50 hover:text-beam text-sm transition-colors"
        >
          ×
        </button>
      </div>
      {toast.isRetryable && toast.onRetry && (
        <div className="mt-3">
          <GridButton
            variant="secondary"
            onClick={toast.onRetry}
          >
            RETRY
          </GridButton>
        </div>
      )}
    </motion.div>
  );
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    (window as unknown as Record<string, unknown>).__addToast = (
      toast: Omit<ToastMessage, "id">
    ) => {
      setToasts((prev) => [
        ...prev,
        { ...toast, id: crypto.randomUUID() },
      ]);
    };

    return () => {
      delete (window as unknown as Record<string, unknown>).__addToast;
    };
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ErrorToast key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}
