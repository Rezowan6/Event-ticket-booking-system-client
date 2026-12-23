'use client';

import { useEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({ open, onClose, title, description, children, footer }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="border-border bg-surface text-foreground m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border p-0 shadow-2xl backdrop:bg-black/50"
    >
      <div className="border-border border-b px-6 py-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description ? <p className="text-muted mt-1 text-sm">{description}</p> : null}
      </div>

      <div className="px-6 py-5">{children}</div>

      {footer ? (
        <div className="border-border flex flex-wrap justify-end gap-3 border-t px-6 py-4">
          {footer}
        </div>
      ) : null}
    </dialog>
  );
}
