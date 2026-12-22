import ClientPicker from '@/components/sales/ClientPicker';
import type { SaleClientSelection } from '@/types';
import { useEffect, useId, useRef, useState } from 'react';

type Props = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  initialSelection: SaleClientSelection | null;
  canRegister: boolean;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (selection: SaleClientSelection | null) => void;
};

export default function AssignClientDialog({
  open,
  title,
  description,
  confirmLabel,
  initialSelection,
  canRegister,
  busy = false,
  onClose,
  onConfirm,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [selection, setSelection] = useState<SaleClientSelection | null>(initialSelection);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setSelection(initialSelection);
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open, initialSelection]);

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose} className="wide">
      <div className="dialog-form p-5 sm:p-6">
        <h2 id={titleId} className="text-lg font-bold text-[#4D4D4D]">{title}</h2>
        <p className="mt-1 text-sm text-[#7a7a7a]">{description}</p>

        <div className="dialog-scroll mt-5 pr-1">
          <ClientPicker
            selection={selection}
            canRegister={canRegister}
            onSelect={setSelection}
            onClear={() => setSelection(null)}
          />
          {!selection && (
            <p className="mt-3 text-xs text-[#7a7a7a]">
              Si no asignas cliente, el pedido se guardará como venta anónima/sin cliente (sin acumulación de puntos).
            </p>
          )}
        </div>

        <div className="mt-6 flex shrink-0 flex-wrap justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => dialogRef.current?.close()} disabled={busy}>Cancelar</button>
          <button type="button" className="btn-primary" onClick={() => onConfirm(selection)} disabled={busy}>
            {busy ? 'Guardando...' : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
