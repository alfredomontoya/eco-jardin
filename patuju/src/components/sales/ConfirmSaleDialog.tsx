import Field from '@/components/ui/Field';
import Badge from '@/components/ui/Badge';
import { formatBs, formatNumber } from '@/lib/utils';
import type { SalePaymentInput, SaleQuote } from '@/types';
import { CircleAlert, LogIn } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

export type CheckoutItem = {
  key: string;
  name: string;
  detail: string;
  quantity: number;
  unitPriceBs: number;
};

type Props = {
  open: boolean;
  title?: string;
  showTakeawayToggle?: boolean;
  saleCode?: string | null;
  quote: SaleQuote | null;
  items: CheckoutItem[];
  quoteLoading: boolean;
  quoteError: string | null;
  isTakeaway: boolean;
  takeawayFeeBs: string;
  onToggleTakeaway: (value: boolean) => void;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: (payments: SalePaymentInput) => void;
  onSessionExpired?: () => void;
};

export default function ConfirmSaleDialog({
  open,
  title = 'Cobrar y confirmar venta',
  showTakeawayToggle = true,
  saleCode,
  quote,
  items,
  quoteLoading,
  quoteError,
  isTakeaway,
  takeawayFeeBs,
  onToggleTakeaway,
  busy,
  error,
  onClose,
  onConfirm,
  onSessionExpired,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [qr, setQr] = useState('0');
  const [cash, setCash] = useState('');

  const totalBs = quote?.totalBs ?? 0;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      // Por defecto se cobra por QR el total; el usuario puede ajustar a mixto/efectivo.
      setQr(totalBs.toFixed(2));
      setCash('0.00');
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open, totalBs]);

  // Si el total cambia (ej. toggle para llevar), ajustar el monto que parece "auto" (QR por defecto o efectivo exacto anterior).
  useEffect(() => {
    if (!open) return;
    setQr((currentQr) => {
      const qrValue = Number(currentQr || 0);
      const cashValue = Number(cash || 0);
      // Caso por defecto: todo por QR, efectivo en 0.
      if (cashValue <= 0.009) return totalBs.toFixed(2);
      // Caso mixto: no tocar automáticamente.
      if (qrValue > 0.009 && cashValue > 0.009) return currentQr;
      return currentQr;
    });
    setCash((current) => {
      const currentValue = Number(current || 0);
      // Mantener efectivo 0 cuando está en modo QR por defecto.
      if (current === '' || Math.abs(currentValue) < 0.001) return '0.00';
      return current;
    });
  }, [open, totalBs]);

  const qrAmount = Math.max(0, Number(qr || 0));
  const cashAmount = Math.max(0, Number(cash || 0));
  const paid = qrAmount + cashAmount;
  const change = Math.max(0, paid - totalBs);
  const missing = Math.max(0, totalBs - paid);
  const qrTooHigh = qrAmount - totalBs > 0.009;
  const changeInvalid = change - cashAmount > 0.009;
  const hasInsufficientStock = quote?.consumption.some((line) => !line.sufficient) ?? false;
  const sessionExpired = [error, quoteError].some((message) => /sesión expiró|unauthenticated/i.test(message ?? ''));
  const canSubmit =
    !busy && !quoteLoading && !!quote && !quoteError && !hasInsufficientStock && !qrTooHigh && !changeInvalid && missing <= 0.009;

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!canSubmit) return;
    onConfirm({
      qr: Number(qrAmount.toFixed(2)),
      efectivo: Number(cashAmount.toFixed(2)),
    });
  };

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose} className="wide">
      <form className="dialog-form p-5 sm:p-6" onSubmit={handleSubmit}>
        <h2 id={titleId} className="text-lg font-bold text-[#4D4D4D]">
          {title}{saleCode ? ` (${saleCode})` : ''}
        </h2>
        <p className="mt-1 text-sm text-[#7a7a7a]">
          Revisa el resumen y registra el pago real (QR, efectivo o mixto).
        </p>

        <div className="dialog-scroll mt-5 grid gap-4 pr-1 lg:grid-cols-2">
          <section className="rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-4" aria-labelledby="checkout-summary-title">
            <div className="flex items-center justify-between gap-2">
              <h3 id="checkout-summary-title" className="text-sm font-bold text-[#4D4D4D]">Resumen</h3>
              {quoteLoading && <span className="text-xs text-[#7a7a7a]" aria-live="polite">Actualizando...</span>}
            </div>

            {showTakeawayToggle && (
              <label className="mt-4 flex min-h-11 items-center justify-between gap-3 text-sm">
                <span>
                  <span className="block font-semibold text-[#4D4D4D]">Para llevar</span>
                  <span className="block text-xs text-[#7a7a7a]">Agrega {formatBs(Number(takeawayFeeBs))} por venta.</span>
                </span>
                <input
                  type="checkbox"
                  checked={isTakeaway}
                  onChange={(event) => onToggleTakeaway(event.target.checked)}
                  aria-label="La venta es para llevar"
                />
              </label>
            )}

            {quoteError && (
              <div className="mt-4 rounded-xl border border-[#DDDDDD] bg-white p-3 text-sm text-[#8c3535]" role="alert">
                <p>{quoteError}</p>
                {sessionExpired && onSessionExpired && (
                  <button type="button" className="btn-secondary mt-3" onClick={onSessionExpired}><LogIn className="h-4 w-4" aria-hidden="true" />Iniciar sesión</button>
                )}
              </div>
            )}

            {!quote && !quoteError && (
              <p className="mt-4 text-sm text-[#7a7a7a]" aria-busy="true">Calculando totales...</p>
            )}

            {quote && (
              <div className="mt-4">
                {items.length > 0 && (
                  <ul className="mb-4 space-y-2 rounded-xl border border-[#DDDDDD] bg-white p-3">
                    {items.map((item) => (
                      <li key={item.key} className="flex items-start justify-between gap-3 text-sm">
                        <div className="min-w-0">
                          <p className="font-medium text-[#4D4D4D]">{item.quantity} x {item.name}</p>
                          {item.detail && item.detail !== 'Sin sabor' && <p className="truncate text-xs text-[#7a7a7a]">{item.detail}</p>}
                        </div>
                        <span className="shrink-0 font-semibold text-[#4D4D4D]">{formatBs(item.unitPriceBs * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <dl className="grid gap-2 text-sm">
                  <div className="flex items-center justify-between gap-3"><dt className="text-[#7a7a7a]">Subtotal</dt><dd className="font-semibold">{formatBs(quote.subtotalBs)}</dd></div>
                  <div className="flex items-center justify-between gap-3"><dt className="text-[#7a7a7a]">Tarifa de llevado</dt><dd className="font-semibold">{formatBs(quote.takeawayFeeBs)}</dd></div>
                  <div className="flex items-center justify-between gap-3 border-t border-[#DDDDDD] pt-2"><dt className="font-semibold text-[#4D4D4D]">Total</dt><dd className="text-lg font-bold text-[#4D4D4D]">{formatBs(quote.totalBs)}</dd></div>
                  <div className="flex items-center justify-between gap-3"><dt className="text-[#7a7a7a]">Puntos a acumular</dt><dd className="font-semibold text-[#4f8f1f]">{formatNumber(quote.pointsEarned)} pts</dd></div>
                </dl>
                {!quote.pointsPromotionActive && (
                  <p className="mt-2 text-xs text-[#8c3535]" role="status">
                    La promoción de puntos está dada de baja: esta compra no genera puntos.
                  </p>
                )}

                <h4 className="mt-5 text-xs font-semibold uppercase tracking-wide text-[#7a7a7a]">Consumo proyectado</h4>
                {quote.consumption.length === 0 ? (
                  <p className="mt-2 text-xs text-[#7a7a7a]">Sin consumo de insumos.</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {quote.consumption.map((line) => (
                      <li key={line.supplyId} className="flex items-center justify-between gap-2 text-xs">
                        <span className="min-w-0 truncate text-[#6f6f6f]">{line.supplyName}</span>
                        <span className="flex shrink-0 items-center gap-2">
                          <span>{formatNumber(line.quantityPortions)} / {formatNumber(line.availablePortions)} porc.</span>
                          <Badge variant={line.sufficient ? 'green' : 'alert'}>{line.sufficient ? 'OK' : 'Falta stock'}</Badge>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {hasInsufficientStock && (
                  <p className="mt-3 flex items-start gap-2 text-xs font-semibold text-[#8c3535]" role="alert">
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    No hay stock suficiente. Ajusta cantidades o registra una compra antes de confirmar.
                  </p>
                )}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-[#DDDDDD] bg-white p-4" aria-labelledby="checkout-payment-title">
            <h3 id="checkout-payment-title" className="text-sm font-bold text-[#4D4D4D]">Pago</h3>

            <div className="mt-4 rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#7a7a7a]">Total a cobrar</p>
              <p className="mt-1 text-2xl font-bold text-[#4D4D4D]">{formatBs(totalBs)}</p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Pago QR (Bs)" htmlFor="payment-qr" hint="Monto pagado por QR.">
                <input id="payment-qr" className="field-control" type="number" min={0} step="0.01" inputMode="decimal" value={qr} onChange={(e) => setQr(e.target.value)} />
              </Field>
              <Field label="Pago efectivo (Bs)" htmlFor="payment-cash" hint="Monto recibido en efectivo.">
                <input id="payment-cash" className="field-control" type="number" min={0} step="0.01" inputMode="decimal" value={cash} onChange={(e) => setCash(e.target.value)} />
              </Field>
            </div>

            <dl className="mt-4 grid gap-2 rounded-xl border border-[#DDDDDD] p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#7a7a7a]">Total pagado</dt>
                <dd className="font-semibold text-[#4D4D4D]">{formatBs(paid)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#7a7a7a]">Cambio</dt>
                <dd className={`font-semibold ${change > 0.009 ? 'text-[#4f8f1f]' : 'text-[#4D4D4D]'}`}>{formatBs(change)}</dd>
              </div>
              {missing > 0.009 && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#8c3535]">Falta</dt>
                  <dd className="font-semibold text-[#8c3535]">{formatBs(missing)}</dd>
                </div>
              )}
            </dl>

            {qrTooHigh && <p className="field-error mt-3" role="alert">El QR no puede ser mayor al total.</p>}
            {changeInvalid && <p className="field-error mt-3" role="alert">El cambio solo puede salir del efectivo.</p>}
            {!qrTooHigh && !changeInvalid && missing > 0.009 && <p className="field-error mt-3" role="alert">El pago no cubre el total de la venta.</p>}
            {error && (
              <div className="mt-3" role="alert">
                <p className="field-error">{error}</p>
                {sessionExpired && onSessionExpired && (
                  <button type="button" className="btn-secondary mt-3" onClick={onSessionExpired}><LogIn className="h-4 w-4" aria-hidden="true" />Iniciar sesión</button>
                )}
              </div>
            )}
          </section>
        </div>

        <div className="mt-6 flex shrink-0 flex-wrap justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => dialogRef.current?.close()} disabled={busy}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={!canSubmit}>{busy ? 'Confirmando...' : 'Confirmar cobro'}</button>
        </div>
      </form>
    </dialog>
  );
}
