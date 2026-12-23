import type {
  CreateTicketTypeRequest,
  TicketType,
  UpdateTicketTypeRequest,
} from '@/shared/types/domain.types';
import { parseMajorToMinorUnits } from '@/shared/utils/money';
import { toLocalDateTimeInput, zonedDateTimeToIso } from './event-form.utils';
import type { TicketTypeFormValues } from '../schemas/ticket-type.schema';

export function toTicketTypeFormValues(
  ticketType: TicketType | undefined,
  timezone: string,
): TicketTypeFormValues {
  return {
    name: ticketType?.name ?? '',
    description: ticketType?.description ?? '',
    price: ticketType ? formatAmountInput(ticketType.priceAmount, ticketType.currency) : '',
    currency: ticketType?.currency ?? '',
    totalQuantity: ticketType?.totalQuantity ?? 1,
    salesStartAt: toLocalDateTimeInput(ticketType?.salesStartAt, timezone),
    salesEndAt: toLocalDateTimeInput(ticketType?.salesEndAt, timezone),
    isActive: ticketType?.isActive ?? true,
  };
}

function formatAmountInput(amount: number, currency: string): string {
  const formatted = new Intl.NumberFormat('en', {
    style: 'decimal',
    useGrouping: false,
    minimumFractionDigits: 0,
    maximumFractionDigits: new Intl.NumberFormat('en', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).resolvedOptions().maximumFractionDigits,
  }).format(amount / 10 ** new Intl.NumberFormat('en', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).resolvedOptions().maximumFractionDigits);
  return formatted;
}

function getSalesWindow(values: TicketTypeFormValues, timezone: string) {
  return {
    ...(values.salesStartAt ? { salesStartAt: zonedDateTimeToIso(values.salesStartAt, timezone) } : {}),
    ...(values.salesEndAt ? { salesEndAt: zonedDateTimeToIso(values.salesEndAt, timezone) } : {}),
  };
}

export function toCreateTicketTypeRequest(
  values: TicketTypeFormValues,
  timezone: string,
): CreateTicketTypeRequest {
  return {
    name: values.name.trim(),
    ...(values.description.trim() ? { description: values.description.trim() } : {}),
    priceAmount: parseMajorToMinorUnits(values.price, values.currency),
    currency: values.currency.trim().toLowerCase(),
    totalQuantity: values.totalQuantity,
    ...getSalesWindow(values, timezone),
  };
}

export function toUpdateTicketTypeRequest(
  values: TicketTypeFormValues,
  timezone: string,
): UpdateTicketTypeRequest {
  return {
    name: values.name.trim(),
    description: values.description.trim() || null,
    priceAmount: parseMajorToMinorUnits(values.price, values.currency),
    currency: values.currency.trim().toLowerCase(),
    totalQuantity: values.totalQuantity,
    salesStartAt: values.salesStartAt ? zonedDateTimeToIso(values.salesStartAt, timezone) : null,
    salesEndAt: values.salesEndAt ? zonedDateTimeToIso(values.salesEndAt, timezone) : null,
    isActive: values.isActive,
  };
}
