import { formatBs, formatNumber } from '@/lib/utils';
import type { Combo, LightOrder, PointsCampaign, Sale, SaleItem } from '@/types';

export const CLUB_NAME = 'Club Ojitos';

/** Convierte un teléfono local boliviano de 8 dígitos a formato internacional para wa.me. */
export function normalizeBolivianPhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D+/g, '');
  if (digits.length === 8) return `591${digits}`;
  if (digits.startsWith('591') && digits.length === 11) return digits;
  if (digits.length >= 9 && digits.length <= 15) return digits;
  return null;
}

export function buildWhatsAppUrl(phone: string | null | undefined, text: string): string {
  const normalized = normalizeBolivianPhone(phone);
  const target = normalized ? `/${normalized}` : '';
  return `https://wa.me${target}?text=${encodeURIComponent(text)}`;
}

export function openWhatsApp(phone: string | null | undefined, text: string): void {
  window.open(buildWhatsAppUrl(phone, text), '_blank', 'noopener,noreferrer');
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export type PromotionsInfo = {
  campaignName: string | null;
  isGeneratingPoints: boolean;
  startsOn: string | null;
  endsOn: string | null;
  promoCombos: string[];
};

function formatShortDate(value: string | null): string {
  if (!value) return '—';
  return new Intl.DateTimeFormat('es-BO', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${value.slice(0, 10)}T12:00:00Z`),
  );
}

export function buildPromotionsTextFromCatalog(
  campaign: PointsCampaign | undefined,
  combos: Combo[],
): string {
  return buildPromotionsText({
    campaignName: campaign?.hasCampaign ? campaign.name : null,
    isGeneratingPoints: campaign?.isGeneratingPoints ?? false,
    startsOn: campaign?.startsOn ?? null,
    endsOn: campaign?.endsOn ?? null,
    promoCombos: combos.filter((combo) => combo.isPromo).map((combo) => `${combo.name} (${formatBs(combo.priceBs)})`),
  });
}

export function buildPromotionsText(info: PromotionsInfo): string {
  const lines = [`*Promociones de ${CLUB_NAME}*`];
  if (info.campaignName) {
    lines.push(`*${info.campaignName}*`);
    lines.push(
      info.isGeneratingPoints
        ? 'Puntos activos: 1 Bs de compra = 1 punto (según el multiplicador del producto).'
        : 'La acumulación de puntos está dada de baja temporalmente; tu saldo se conserva.',
    );
    if (info.startsOn || info.endsOn) {
      lines.push(`Vigencia: ${formatShortDate(info.startsOn)} al ${formatShortDate(info.endsOn)}`);
    }
  } else {
    lines.push('Regla base: 1 Bs de compra = 1 punto en productos base.');
  }
  if (info.promoCombos.length > 0) {
    lines.push('');
    lines.push('Combos promocionales:');
    for (const combo of info.promoCombos) lines.push(`• ${combo}`);
  }
  return lines.join('\n');
}

function itemLines(items: SaleItem[]): string[] {
  return items.map((item) => {
    const flavors = item.flavors.map((flavor) => flavor.variantName).filter(Boolean).join(' + ');
    const options = item.options
      .map((option) => [option.productName, option.variantName].filter(Boolean).join(' · '))
      .filter(Boolean)
      .join(' / ');
    const detail = flavors || options;
    return `• ${item.quantity} x ${item.nameSnapshot}${detail ? ` (${detail})` : ''} — ${formatBs(item.lineTotalBs)}`;
  });
}

export type ConsumptionNoteInput = {
  clientName: string;
  dateFrom: string;
  dateTo: string;
  orders: LightOrder[];
  promotionsText?: string;
};

export function buildConsumptionNoteText(input: ConsumptionNoteInput): string {
  const rangeLabel = input.dateFrom === input.dateTo
    ? formatShortDate(input.dateFrom)
    : `${formatShortDate(input.dateFrom)} al ${formatShortDate(input.dateTo)}`;
  const totalBs = input.orders.reduce((sum, order) => sum + order.totalBs, 0);
  const pendingBs = input.orders
    .filter((order) => order.status === 'pendiente')
    .reduce((sum, order) => sum + order.totalBs, 0);

  const lines = [
    `Hola ${input.clientName},`,
    '',
    `*Nota de consumo · ${CLUB_NAME}*`,
    `Rango: ${rangeLabel}`,
    '',
    '*Pedidos*',
  ];
  for (const order of input.orders) {
    lines.push(
      `${order.code} · ${order.statusLabel} · ${formatShortDate(order.day)} — ${formatBs(order.totalBs)}`,
    );
    lines.push(...itemLines(order.items));
  }
  lines.push('');
  lines.push(`*Total del rango:* ${formatBs(totalBs)}`);
  lines.push(`*Pendiente por cobrar:* ${formatBs(pendingBs)}`);
  if (input.promotionsText) {
    lines.push('');
    lines.push(input.promotionsText);
  }
  lines.push('');
  lines.push('¡Gracias por ser parte de nuestra comunidad!');
  return lines.join('\n');
}

export function buildReceiptText(sale: Sale, promotionsText?: string): string {
  const clientName = sale.client?.fullName ?? sale.customerName?.trim() ?? 'cliente';
  const lines = [
    `Hola ${clientName},`,
    '',
    `*Comprobante de compra · ${CLUB_NAME}*`,
    `${sale.code} · ${formatShortDate((sale.confirmedAt ?? sale.createdAt ?? '').slice(0, 10))}`,
    '',
    ...itemLines(sale.items),
    '',
    `*Total:* ${formatBs(sale.totalBs)}`,
    `*Puntos generados:* ${formatNumber(sale.pointsEarned)} pts`,
  ];
  if (sale.client) {
    lines.push(`*Saldo acumulado:* ${formatNumber(sale.clientPointsBalance ?? sale.client.pointsBalance)} pts`);
  }
  if (promotionsText) {
    lines.push('');
    lines.push(promotionsText);
  }
  lines.push('');
  lines.push('¡Gracias por tu compra!');
  return lines.join('\n');
}
