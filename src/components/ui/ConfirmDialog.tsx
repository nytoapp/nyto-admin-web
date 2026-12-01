"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/Button";

export type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** When set, shows an optional reason field. */
  reasonLabel?: string;
  danger?: boolean;
};

type ConfirmResult = { confirmed: true; reason?: string } | { confirmed: false };

type ConfirmApi = {
  confirm: (options: ConfirmOptions) => Promise<ConfirmResult>;
};

const ConfirmContext = createContext<ConfirmApi | null>(null);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [reason, setReason] = useState("");
  const resolver = useRef<((result: ConfirmResult) => void) | null>(null);

  const close = useCallback((result: ConfirmResult) => {
    resolver.current?.(result);
    resolver.current = null;
    setOpen(false);
    setOptions(null);
    setReason("");
  }, []);

  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<ConfirmResult>((resolve) => {
      resolver.current = resolve;
      setOptions(opts);
      setReason("");
      setOpen(true);
    });
  }, []);

  const value = useMemo(() => ({ confirm }), [confirm]);

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      {open && options ? (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/55 p-4 sm:items-center"
          role="presentation"
          onClick={() => close({ confirmed: false })}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="nyto-confirm-title"
            className="w-full max-w-md rounded-2xl border border-border bg-bg-elevated p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="nyto-confirm-title"
              className="font-display text-[20px] font-medium tracking-[-0.02em] text-ink"
            >
              {options.title}
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-text-muted">
              {options.message}
            </p>
            {options.reasonLabel ? (
              <label className="mt-4 block">
                <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-faint">
                  {options.reasonLabel}
                </span>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  className="mt-2 w-full resize-none rounded-xl border border-border bg-bg px-3 py-2.5 text-[14px] text-ink outline-none focus:border-accent"
                  placeholder="Optional"
                />
              </label>
            ) : null}
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => close({ confirmed: false })}
              >
                {options.cancelLabel ?? "Cancel"}
              </Button>
              <Button
                type="button"
                variant={options.danger ? "danger" : "primary"}
                onClick={() =>
                  close({
                    confirmed: true,
                    reason: reason.trim() || undefined,
                  })
                }
              >
                {options.confirmLabel ?? "Confirm"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm must be used within ConfirmProvider");
  return ctx;
}
