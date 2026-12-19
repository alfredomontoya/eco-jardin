import { useEffect, useId, useRef } from 'react';

type Props = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  danger = false,
  onConfirm,
  onCancel,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog?.returnValue === 'confirm') onConfirm();
    if (dialog) dialog.returnValue = '';
    onCancel();
  };

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={handleClose}>
      <form method="dialog" className="dialog-form p-5 sm:p-6">
        <h1 id={titleId} className="text-lg font-bold text-[#4D4D4D]">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#6f6f6f]">{description}</p>
        <div className="mt-6 flex shrink-0 flex-wrap justify-end gap-2">
          <button type="submit" value="cancel" className="btn-secondary" autoFocus>
            Cancelar
          </button>
          <button
            type="submit"
            value="confirm"
            className={danger ? 'btn-graphite' : 'btn-primary'}
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
