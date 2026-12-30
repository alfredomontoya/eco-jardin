import Field from '@/components/ui/Field';
import { firstValidationError, type ValidationErrors } from '@/lib/api';
import { clientRequestFields } from '@/lib/clientsApi';
import type { Client, ClientInput } from '@/types';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

type FormState = Record<keyof ClientInput, string>;

type Props = {
  open: boolean;
  client: Client | null;
  errors: ValidationErrors;
  submitting: boolean;
  onClose: () => void;
  onSave: (input: ClientInput) => void;
};

function emptyForm(): FormState {
  return { fullName: '', nick: '', ci: '', email: '', phone: '', address: '' };
}

function formFromClient(client: Client | null): FormState {
  if (!client) return emptyForm();

  return {
    fullName: client.fullName,
    nick: client.nick,
    ci: client.ci ?? '',
    email: client.email ?? '',
    phone: client.phone ?? '',
    address: client.address ?? '',
  };
}

export default function ClientFormDialog({
  open,
  client,
  errors,
  submitting,
  onClose,
  onSave,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [form, setForm] = useState<FormState>(() => formFromClient(client));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (open) setForm(formFromClient(client));
  }, [open, client]);

  const setField = (field: keyof FormState, value: string): void => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const errorFor = (field: keyof ClientInput): string | undefined =>
    firstValidationError(errors, clientRequestFields[field]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSave({
      fullName: form.fullName,
      nick: form.nick,
      ci: form.ci,
      email: form.email,
      phone: form.phone,
      address: form.address,
    });
  };

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="dialog-form p-5 sm:p-6">
        <h2 id={titleId} className="text-lg font-bold text-[#4D4D4D]">
          {client ? 'Editar cliente' : 'Nuevo cliente'}
        </h2>
        <p className="mt-1 text-sm text-[#7a7a7a]">
          Los cambios se guardan directamente en el sistema.
        </p>

        <div className="dialog-scroll mt-5 grid gap-4 pr-1 sm:grid-cols-2">
          <Field
            label="Nombre completo"
            htmlFor="client-full-name"
            required
            error={errorFor('fullName')}
          >
            <input
              id="client-full-name"
              className="field-control"
              value={form.fullName}
              onChange={(event) => setField('fullName', event.target.value)}
              maxLength={255}
              autoFocus
              required
            />
          </Field>

          <Field label="Nick" htmlFor="client-nick" required error={errorFor('nick')}>
            <input
              id="client-nick"
              className="field-control"
              value={form.nick}
              onChange={(event) => setField('nick', event.target.value)}
              maxLength={100}
              required
            />
          </Field>

          <Field label="CI" htmlFor="client-ci" hint="Opcional y único" error={errorFor('ci')}>
            <input
              id="client-ci"
              className="field-control"
              value={form.ci}
              onChange={(event) => setField('ci', event.target.value)}
              maxLength={50}
            />
          </Field>

          <Field label="Correo electrónico" htmlFor="client-email" error={errorFor('email')}>
            <input
              id="client-email"
              className="field-control"
              type="email"
              value={form.email}
              onChange={(event) => setField('email', event.target.value)}
              maxLength={255}
            />
          </Field>

          <Field label="Teléfono" htmlFor="client-phone" error={errorFor('phone')}>
            <input
              id="client-phone"
              className="field-control"
              type="tel"
              value={form.phone}
              onChange={(event) => setField('phone', event.target.value)}
              maxLength={30}
            />
          </Field>

          <Field label="Dirección" htmlFor="client-address" error={errorFor('address')}>
            <input
              id="client-address"
              className="field-control"
              value={form.address}
              onChange={(event) => setField('address', event.target.value)}
              maxLength={500}
            />
          </Field>
        </div>

        <div className="mt-6 flex shrink-0 flex-wrap justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => dialogRef.current?.close()}
            disabled={submitting}
          >
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Guardando…' : client ? 'Guardar cambios' : 'Crear cliente'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
