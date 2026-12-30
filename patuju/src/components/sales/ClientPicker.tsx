import Field from '@/components/ui/Field';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { listClients } from '@/lib/clientsApi';
import { toClientOption } from '@/lib/salesApi';
import { formatNumber } from '@/lib/utils';
import type { PosClientInput, SaleClientSelection } from '@/types';
import { Check, Search, UserPlus, UserX } from 'lucide-react';
import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useQuery } from '@tanstack/react-query';

type Props = {
  selection: SaleClientSelection | null;
  canRegister: boolean;
  onSelect: (selection: SaleClientSelection) => void;
  onClear: () => void;
};

type Mode = 'existing' | 'new' | 'anonymous';

function emptyClient(): PosClientInput {
  return { fullName: '', nick: '', ci: '', email: '', phone: '', address: '' };
}

export default function ClientPicker({ selection, canRegister, onSelect, onClear }: Props) {
  const [mode, setMode] = useState<Mode>('existing');
  const [search, setSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [nameOnly, setNameOnly] = useState('');
  const [newClient, setNewClient] = useState<PosClientInput>(emptyClient);
  const debouncedSearch = useDebouncedValue(search.trim());
  const canSearch = debouncedSearch.length >= 2;

  const clientsQuery = useQuery({
    queryKey: ['clients', 'pos-search', debouncedSearch],
    queryFn: () => listClients({ q: debouncedSearch, status: 'active', page: 1, perPage: 8 }),
    enabled: mode === 'existing' && selection === null && canSearch,
    placeholderData: (previous) => previous,
  });

  const options = useMemo(() => clientsQuery.data?.data ?? [], [clientsQuery.data]);

  if (selection) {
    return (
      <div className="rounded-xl border border-[#DDDDDD] bg-[#fafcf8] p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#7a7a7a]">
              Cliente de la venta
            </p>
            <p className="mt-1 truncate font-semibold text-[#4D4D4D]">{selection.label}</p>
            <p className="mt-1 text-xs text-[#7a7a7a]">
              {selection.kind === 'existing'
                ? `${selection.pointsBalance === undefined ? '' : `${formatNumber(selection.pointsBalance)} puntos · `}Cliente registrado`
                : selection.kind === 'new'
                  ? 'Se registrará en Club Ojitos al guardar la venta.'
                  : selection.kind === 'named'
                    ? 'Venta con nombre, sin registro ni acumulación de puntos.'
                    : 'Venta anónima: sin cliente y sin puntos.'}
            </p>
          </div>
          <button type="button" className="btn-secondary" onClick={onClear}>
            Cambiar
          </button>
        </div>
      </div>
    );
  }

  const setField = (field: keyof PosClientInput, value: string): void => {
    setNewClient((current) => ({ ...current, [field]: value }));
  };

  const submitNew = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!canRegister) return;
    onSelect({ kind: 'new', client: newClient, label: newClient.fullName.trim() });
  };

  const submitNamed = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const name = nameOnly.trim();
    if (name) onSelect({ kind: 'named', name, label: name });
    else onSelect({ kind: 'anonymous', label: 'Venta anónima' });
  };

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (mode !== 'existing' || options.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((current) => Math.min(options.length - 1, current + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((current) => Math.max(0, current - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      onSelect(toClientOption(options[activeIndex]));
    } else if (event.key === 'Escape') {
      setActiveIndex(-1);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Cliente de la venta">
        <button
          type="button"
          className={`filter-toggle ${mode === 'existing' ? 'filter-toggle-active' : ''}`}
          aria-pressed={mode === 'existing'}
          onClick={() => setMode('existing')}
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          Buscar cliente
        </button>
        {canRegister && (
          <button
            type="button"
            className={`filter-toggle ${mode === 'new' ? 'filter-toggle-active' : ''}`}
            aria-pressed={mode === 'new'}
            onClick={() => setMode('new')}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Registrar nuevo
          </button>
        )}
        <button
          type="button"
          className={`filter-toggle ${mode === 'anonymous' ? 'filter-toggle-active' : ''}`}
          aria-pressed={mode === 'anonymous'}
          onClick={() => setMode('anonymous')}
        >
          <UserX className="h-4 w-4" aria-hidden="true" />
          Sin cliente / nombre
        </button>
      </div>

      {mode === 'existing' && (
        <div className="mt-4">
          <Field label="Buscar cliente" htmlFor="pos-client-search" hint="Escribe nombre, nick o CI y selecciona con clic o Enter.">
            <input
              id="pos-client-search"
              className="field-control"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setActiveIndex(-1);
              }}
              onKeyDown={onSearchKeyDown}
              placeholder="Ej. ana, mar123 o CI"
              autoComplete="off"
              role="combobox"
              aria-expanded={canSearch && options.length > 0}
              aria-controls="pos-client-options"
              aria-autocomplete="list"
            />
          </Field>

          <div className="mt-3" aria-live="polite">
            {mode === 'existing' && !canSearch && (
              <p className="text-xs text-[#7a7a7a]">Escribe al menos 2 caracteres para buscar.</p>
            )}
            {canSearch && clientsQuery.isFetching && <p className="text-xs text-[#7a7a7a]">Buscando...</p>}
            {clientsQuery.isError && (
              <p className="field-error" role="alert">
                No pudimos consultar los clientes del servidor.
              </p>
            )}
            {canSearch && !clientsQuery.isFetching && !clientsQuery.isError && options.length === 0 && (
              <p className="text-xs text-[#7a7a7a]">Sin coincidencias. Puedes vender con nombre o de forma anónima.</p>
            )}
          </div>

          {canSearch && options.length > 0 && (
            <ul id="pos-client-options" className="mt-3 max-h-64 space-y-2 overflow-auto pr-1" role="listbox">
              {options.map((client, index) => (
                <li key={client.id} role="option" aria-selected={index === activeIndex}>
                  <button
                    type="button"
                    className={`flex w-full min-h-11 items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-sm hover:border-[#7AC143] hover:bg-[#fafcf8] ${index === activeIndex ? 'border-[#7AC143] bg-[#fafcf8]' : 'border-[#DDDDDD] bg-white'}`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => onSelect(toClientOption(client))}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-[#4D4D4D]">{client.fullName}</span>
                      <span className="block truncate text-xs text-[#7a7a7a]">
                        @{client.nick}
                        {client.ci ? ` · CI ${client.ci}` : ''}
                      </span>
                    </span>
                    {client.pointsBalance !== undefined && (
                      <span className="pill pill-green shrink-0">{formatNumber(client.pointsBalance)} pts</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {mode === 'new' && (
        <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={submitNew}>
          <Field label="Nombre completo" htmlFor="pos-new-name" required>
            <input id="pos-new-name" className="field-control" value={newClient.fullName} onChange={(event) => setField('fullName', event.target.value)} maxLength={255} required />
          </Field>
          <Field label="Nick" htmlFor="pos-new-nick" required hint="Identificador único del socio">
            <input id="pos-new-nick" className="field-control" value={newClient.nick} onChange={(event) => setField('nick', event.target.value)} maxLength={100} required />
          </Field>
          <Field label="CI" htmlFor="pos-new-ci">
            <input id="pos-new-ci" className="field-control" value={newClient.ci} onChange={(event) => setField('ci', event.target.value)} maxLength={50} />
          </Field>
          <Field label="Teléfono" htmlFor="pos-new-phone">
            <input id="pos-new-phone" className="field-control" type="tel" value={newClient.phone} onChange={(event) => setField('phone', event.target.value)} maxLength={30} />
          </Field>
          <Field label="Correo electrónico" htmlFor="pos-new-email">
            <input id="pos-new-email" className="field-control" type="email" value={newClient.email} onChange={(event) => setField('email', event.target.value)} maxLength={255} />
          </Field>
          <Field label="Dirección" htmlFor="pos-new-address">
            <input id="pos-new-address" className="field-control" value={newClient.address} onChange={(event) => setField('address', event.target.value)} maxLength={500} />
          </Field>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary">
              <Check className="h-4 w-4" aria-hidden="true" />
              Usar este cliente
            </button>
          </div>
        </form>
      )}

      {mode === 'anonymous' && (
        <form className="mt-4 space-y-3" onSubmit={submitNamed}>
          <Field label="Nombre (opcional)" htmlFor="pos-customer-name" hint="Déjalo vacío para una venta anónima. No se creará cliente ni se acumularán puntos.">
            <input id="pos-customer-name" className="field-control" value={nameOnly} onChange={(event) => setNameOnly(event.target.value)} maxLength={255} placeholder="Ej. Cliente de mostrador" />
          </Field>
          <button type="submit" className="btn-primary">
            <Check className="h-4 w-4" aria-hidden="true" />
            {nameOnly.trim() ? 'Usar nombre' : 'Continuar sin cliente'}
          </button>
        </form>
      )}
    </div>
  );
}
