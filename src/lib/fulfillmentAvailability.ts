export const ULTIMA_ENTREGA_ANTES_DO_RECESSO = "2026-12-18";
export const ULTIMA_RETIRADA_REGULAR_ANTES_DO_RECESSO = "2026-12-23";
export const RETIRADAS_EXTRAS_ANTES_DO_RECESSO = ["2026-12-26", "2026-12-27", "2026-12-28"] as const;
export const PRIMEIRA_DATA_APOS_O_RECESSO = "2027-01-11";
export const DIAS_DE_ANTECEDENCIA = 14;

const WEEKDAY_SLOTS = ["11h às 13h", "13h às 17h30"];
const SATURDAY_SLOTS = ["11h às 13h"];
const EXTRA_PICKUP_DATES = new Set<string>(RETIRADAS_EXTRAS_ANTES_DO_RECESSO);

export type FulfillmentMethod = "entrega" | "retirada";
export type FulfillmentPhase = "antes-do-recesso" | "recesso" | "normal";

export interface FulfillmentWindow {
  minDate: Date;
  maxDate: Date;
  phase: FulfillmentPhase;
}

function parseLocalDate(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function recessWindow(): FulfillmentWindow {
  const firstAfterRecess = parseLocalDate(PRIMEIRA_DATA_APOS_O_RECESSO);
  return {
    minDate: firstAfterRecess,
    maxDate: addDays(firstAfterRecess, DIAS_DE_ANTECEDENCIA - 1),
    phase: "recesso",
  };
}

export function getFulfillmentWindow(method: FulfillmentMethod, now: Date = new Date()): FulfillmentWindow {
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);
  const regularMaxDate = addDays(today, DIAS_DE_ANTECEDENCIA);
  const firstAfterRecess = parseLocalDate(PRIMEIRA_DATA_APOS_O_RECESSO);

  if (today >= firstAfterRecess) {
    return { minDate: tomorrow, maxDate: regularMaxDate, phase: "normal" };
  }

  const lastAvailableBeforeRecess = parseLocalDate(
    method === "entrega" ? ULTIMA_ENTREGA_ANTES_DO_RECESSO : RETIRADAS_EXTRAS_ANTES_DO_RECESSO[2],
  );

  if (tomorrow > lastAvailableBeforeRecess) return recessWindow();

  return {
    minDate: tomorrow,
    maxDate: lastAvailableBeforeRecess,
    phase: "antes-do-recesso",
  };
}

export function isFulfillmentDateDisabled(
  date: Date,
  method: FulfillmentMethod,
  minDate: Date,
  maxDate: Date,
): boolean {
  const day = startOfDay(date);
  if (day < startOfDay(minDate) || day > startOfDay(maxDate)) return true;

  const key = dateKey(day);
  const isExtraPickup = method === "retirada" && EXTRA_PICKUP_DATES.has(key);
  if (day.getDay() === 0 && !isExtraPickup) return true;

  const firstAfterRecess = parseLocalDate(PRIMEIRA_DATA_APOS_O_RECESSO);
  if (day >= firstAfterRecess) return false;

  if (method === "entrega") {
    return day > parseLocalDate(ULTIMA_ENTREGA_ANTES_DO_RECESSO);
  }

  return day > parseLocalDate(ULTIMA_RETIRADA_REGULAR_ANTES_DO_RECESSO) && !isExtraPickup;
}

export function getFulfillmentSlots(date: Date | null, method: FulfillmentMethod): string[] {
  if (!date) return [];
  const isExtraPickup = method === "retirada" && EXTRA_PICKUP_DATES.has(dateKey(date));
  const dayOfWeek = date.getDay();
  if (dayOfWeek === 0) return isExtraPickup ? SATURDAY_SLOTS : [];
  if (dayOfWeek === 6) return SATURDAY_SLOTS;
  return WEEKDAY_SLOTS;
}

export function fulfillmentHelpText(phase: FulfillmentPhase, method: FulfillmentMethod): string {
  const methodLabel = method === "entrega" ? "entrega" : "retirada";
  if (phase === "recesso") {
    return `Pedidos somente para ${methodLabel} a partir de 11 de janeiro. Domingo indisponível.`;
  }
  if (phase === "antes-do-recesso" && method === "entrega") {
    return "Entregas até 18 de dezembro. Domingo indisponível.";
  }
  if (phase === "antes-do-recesso") {
    return "Retiradas até 23 de dezembro e também nos dias 26, 27 e 28 de dezembro.";
  }
  return "A partir de amanhã, até 14 dias. Domingo indisponível.";
}
