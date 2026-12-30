import {
  dailyQuoteFor,
  dailyTipFor,
  defaultTipCategoryFor,
  tipCategories,
  type TipCategory,
} from '@/data/dailyContent';
import { useClients } from '@/hooks/useClients';
import { CLUB_NAME, copyToClipboard, normalizeBolivianPhone, openWhatsApp } from '@/lib/whatsapp';
import type { Client } from '@/types';
import { Check, Copy, Lightbulb, MessageCircle, PiggyBank, Sparkles, UserRound, Users } from 'lucide-react';
import { useId, useMemo, useState } from 'react';

type Props = {
  userName: string;
};

const categoryIcons: Record<TipCategory, typeof Lightbulb> = {
  negocios: Lightbulb,
  ahorros: PiggyBank,
  atencion: Users,
};

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName.trim();
}

function DailyRecipientSelect({
  selectedId,
  onSelect,
}: {
  selectedId: number | null;
  onSelect: (client: Client | null) => void;
}) {
  const selectId = useId();
  const params = useMemo(() => ({ q: '', status: 'active' as const, page: 1, perPage: 50 }), []);
  const { list } = useClients(params);
  const clients = list.data?.data ?? [];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="text-xs font-semibold text-[#6f6f6f]" htmlFor={selectId}>
        Enviar a un socio
      </label>
      <select
        id={selectId}
        className="field-control min-h-9 w-auto max-w-full text-xs"
        value={selectedId === null ? '' : String(selectedId)}
        onChange={(event) => {
          const found = clients.find((client) => client.id === Number(event.target.value)) ?? null;
          onSelect(found);
        }}
      >
        <option value="">Sin destinatario fijo</option>
        {clients.map((client) => (
          <option key={client.id} value={client.id}>
            {client.fullName} ({client.nick})
          </option>
        ))}
      </select>
    </div>
  );
}

export default function DailyMotivationCard({ userName }: Props) {
  const titleId = useId();
  const [category, setCategory] = useState<TipCategory>(() => defaultTipCategoryFor());
  const [showRecipient, setShowRecipient] = useState(false);
  const [recipient, setRecipient] = useState<Client | null>(null);
  const [copied, setCopied] = useState(false);

  const quote = dailyQuoteFor();
  const tip = dailyTipFor(category);
  const dateLabel = new Intl.DateTimeFormat('es-BO', {
    dateStyle: 'long',
    timeZone: 'America/La_Paz',
  }).format(new Date());
  const categoryLabel = tipCategories.find((item) => item.key === category)?.label ?? 'Negocios';
  const TipIcon = categoryIcons[category];

  const message = [
    recipient ? `Hola ${recipient.fullName},` : null,
    `*Frase motivacional del día · ${CLUB_NAME}*`,
    `«${quote}»`,
    '',
    `*Tip del día · ${categoryLabel}*`,
    tip,
  ].filter((line): line is string => line !== null).join('\n');

  const share = (): void => {
    openWhatsApp(recipient?.phone ?? null, message);
  };

  const copy = async (): Promise<void> => {
    const ok = await copyToClipboard(message);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <article className="patuju-card daily-motivation" aria-labelledby={titleId}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#67BC2A]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Motivación del día
          </p>
          <h2 id={titleId} className="mt-1 text-xl font-bold text-[#4D4D4D]">
            ¡Hola, {firstName(userName)}!
          </h2>
          <p className="mt-0.5 text-xs capitalize text-[#7a7a7a]">{dateLabel}</p>
        </div>
        <span className="pill pill-green">{CLUB_NAME}</span>
      </header>

      <div className="mt-4 space-y-4">
        <blockquote className="rounded-xl bg-[#7AC143]/10 px-4 py-3 text-sm font-medium leading-6 text-[#3f5a29] sm:text-base">
          «{quote}»
        </blockquote>

        <div className="rounded-xl border border-[#DDDDDD] bg-[#fafaf8] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#4D4D4D]">
              <TipIcon className="h-4 w-4 text-[#67BC2A]" aria-hidden="true" />
              Tip de {categoryLabel.toLowerCase()}
            </p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Categoría del tip">
              {tipCategories.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`pill ${category === item.key ? 'pill-green' : 'pill-neutral'} cursor-pointer border-0`}
                  aria-pressed={category === item.key}
                  onClick={() => setCategory(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-[#6f6f6f]">{tip}</p>
        </div>
      </div>

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eeeeee] pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="btn-secondary"
            aria-expanded={showRecipient}
            onClick={() => {
              if (showRecipient) setRecipient(null);
              setShowRecipient((current) => !current);
            }}
          >
            <UserRound className="h-4 w-4" aria-hidden="true" />
            {showRecipient ? 'Ocultar destinatario' : 'Elegir socio'}
          </button>
          {showRecipient && (
            <DailyRecipientSelect selectedId={recipient?.id ?? null} onSelect={setRecipient} />
          )}
          {recipient?.phone && normalizeBolivianPhone(recipient.phone) === null && (
            <span className="text-xs text-[#8c3535]">El socio no tiene un teléfono válido; se abrirá WhatsApp sin número.</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-secondary" onClick={() => void copy()}>
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? 'Copiado' : 'Copiar texto'}
          </button>
          <button type="button" className="btn-primary" onClick={share}>
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Compartir por WhatsApp
          </button>
        </div>
      </footer>
    </article>
  );
}
