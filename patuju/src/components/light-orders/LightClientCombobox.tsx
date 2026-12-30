import { formatNumber } from '@/lib/utils';
import type { Client, SaleClientSelection } from '@/types';
import { Check, UserRound, X } from 'lucide-react';
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';

export function normalizeClientText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/^@/, '')
    .trim();
}

export function clientOptionLabel(client: Client): string {
  return `@${client.nick} · ${client.fullName}`;
}

/** Resuelve la selección del campo único: cliente registrado si coincide, si no nombre libre. */
export function resolveClientSelection(
  clients: Client[],
  query: string,
  selectedClientId: number | null,
): SaleClientSelection | null {
  if (selectedClientId !== null) {
    const client = clients.find((candidate) => candidate.id === selectedClientId);
    if (client && query.trim() === clientOptionLabel(client)) {
      return {
        kind: 'existing',
        clientId: client.id,
        label: `@${client.nick}`,
        pointsBalance: client.pointsBalance,
      };
    }
  }

  const name = query.trim();
  return name !== '' ? { kind: 'named', name, label: name } : null;
}

type Props = {
  clients: Client[];
  query: string;
  selectedClientId: number | null;
  onChange: (query: string, selectedClientId: number | null) => void;
};

/** Campo único que acepta un nombre libre o busca clientes registrados por @nick / nombre. */
export default function LightClientCombobox({ clients, query, selectedClientId, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const listId = useId();
  const hintId = useId();

  const matches = useMemo(() => {
    const normalized = normalizeClientText(query);

    if (normalized === '') return clients.slice(0, 8);

    const tokens = normalized.split(/\s+/).filter(Boolean);
    return clients
      .filter((client) => {
        const haystack = normalizeClientText(`${client.nick} ${client.fullName}`);
        return tokens.every((token) => haystack.includes(token));
      })
      .slice(0, 8);
  }, [clients, query]);

  // Ej. "alb" coincide con Alberto, Albertino, Albertina, etc.
  const visible = open && matches.length > 0;

  const select = (client: Client): void => {
    onChange(clientOptionLabel(client), client.id);
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleChange = (value: string): void => {
    const exactMatch = clients.find((client) => clientOptionLabel(client) === value.trim());
    onChange(value, exactMatch?.id ?? null);
    setOpen(true);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!visible) {
        setOpen(true);
        setActiveIndex(0);
        return;
      }
      setActiveIndex((current) => (current + 1) % matches.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!visible) {
        setOpen(true);
        setActiveIndex(matches.length - 1);
        return;
      }
      setActiveIndex((current) => (current <= 0 ? matches.length - 1 : current - 1));
      return;
    }

    if (event.key === 'Enter' && visible && activeIndex >= 0) {
      event.preventDefault();
      select(matches[activeIndex]);
      return;
    }

    if (event.key === 'Escape' && visible) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const selection = resolveClientSelection(clients, query, selectedClientId);
  const activeOptionId = visible && activeIndex >= 0 ? `${listId}-opt-${activeIndex}` : undefined;

  return (
    <div className="light-combobox">
      <label className="field-label" htmlFor={inputId}>A nombre de <span aria-hidden="true">*</span></label>
      <div className="light-combobox-field">
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          className="field-control light-combobox-input"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={visible}
          aria-controls={visible ? listId : undefined}
          aria-activedescendant={activeOptionId}
          aria-describedby={hintId}
          autoComplete="off"
          maxLength={120}
          value={query}
          onChange={(event) => handleChange(event.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Escribí un nombre o buscá un cliente (@nick, nombre)"
          required
        />
        {query !== '' && (
          <button
            type="button"
            className="btn-icon light-combobox-clear"
            aria-label="Limpiar nombre"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              onChange('', null);
              setOpen(true);
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <p id={hintId} className="light-combobox-hint">
        {selection?.kind === 'existing'
          ? 'Cliente del club seleccionado: este pedido acumula puntos al cobrarse.'
          : 'Elegí un cliente del club para acumular puntos o escribí un nombre libre.'}
      </p>

      {visible && (
        <ul id={listId} role="listbox" aria-label="Clientes del club" className="light-combobox-list">
          {matches.map((client, index) => (
            <li
              key={client.id}
              id={`${listId}-opt-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              className={`light-combobox-option ${index === activeIndex ? 'light-combobox-option-active' : ''}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => select(client)}
            >
              <span className="light-combobox-option-main">
                <span className="light-combobox-nick">@{client.nick}</span>
                <span className="light-combobox-name">{client.fullName}</span>
                {client.pointsBalance !== undefined && (
                  <span className="text-[11px] font-semibold text-[#4f8f1f]">
                    {formatNumber(client.pointsBalance)} pts acumulados
                  </span>
                )}
              </span>
              {client.id === selectedClientId ? (
                <Check className="h-4 w-4 shrink-0 text-[#3f7d17]" aria-hidden="true" />
              ) : (
                <UserRound className="h-4 w-4 shrink-0 text-[#9a9a9a]" aria-hidden="true" />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
