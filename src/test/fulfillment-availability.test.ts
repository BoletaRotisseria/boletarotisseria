import { describe, expect, it } from "vitest";
import {
  DIAS_DE_ANTECEDENCIA,
  PRIMEIRA_DATA_APOS_O_RECESSO,
  RETIRADAS_EXTRAS_ANTES_DO_RECESSO,
  ULTIMA_ENTREGA_ANTES_DO_RECESSO,
  fulfillmentHelpText,
  getFulfillmentSlots,
  getFulfillmentWindow,
  isFulfillmentDateDisabled,
  pedidosEstaoBloqueados,
} from "@/lib/fulfillmentAvailability";

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

describe("bloqueio de pedidos na virada do ano", () => {
  it("bloqueia a finalização até 31/12/2026", () => {
    expect(pedidosEstaoBloqueados(new Date("2026-12-17T17:13:00-03:00"))).toBe(true);
    expect(pedidosEstaoBloqueados(new Date("2026-12-31T23:59:59-03:00"))).toBe(true);
  });

  it("reabre os pedidos automaticamente em 01/01/2027", () => {
    expect(pedidosEstaoBloqueados(new Date("2027-01-01T00:00:00-03:00"))).toBe(false);
    expect(pedidosEstaoBloqueados(new Date("2027-01-01T00:00:01-03:00"))).toBe(false);
  });
});

describe("disponibilidade de entrega e retirada no recesso", () => {
  it("permite entregas somente até 18/12/2026 antes das férias", () => {
    const window = getFulfillmentWindow("entrega", new Date(2026, 11, 8, 12));

    expect(ULTIMA_ENTREGA_ANTES_DO_RECESSO).toBe("2026-12-18");
    expect(dateKey(window.minDate)).toBe("2026-12-09");
    expect(dateKey(window.maxDate)).toBe("2026-12-18");
    expect(isFulfillmentDateDisabled(new Date(2026, 11, 18), "entrega", window.minDate, window.maxDate)).toBe(false);
    expect(isFulfillmentDateDisabled(new Date(2026, 11, 19), "entrega", window.minDate, window.maxDate)).toBe(true);
  });

  it("permite retiradas até 23/12 e nos dias 26, 27 e 28/12, incluindo o domingo 27", () => {
    const window = getFulfillmentWindow("retirada", new Date(2026, 11, 8, 12));

    expect(RETIRADAS_EXTRAS_ANTES_DO_RECESSO).toEqual(["2026-12-26", "2026-12-27", "2026-12-28"]);
    expect(dateKey(window.maxDate)).toBe("2026-12-28");
    expect(isFulfillmentDateDisabled(new Date(2026, 11, 23), "retirada", window.minDate, window.maxDate)).toBe(false);
    expect(isFulfillmentDateDisabled(new Date(2026, 11, 24), "retirada", window.minDate, window.maxDate)).toBe(true);
    expect(isFulfillmentDateDisabled(new Date(2026, 11, 25), "retirada", window.minDate, window.maxDate)).toBe(true);
    expect(isFulfillmentDateDisabled(new Date(2026, 11, 26), "retirada", window.minDate, window.maxDate)).toBe(false);
    expect(isFulfillmentDateDisabled(new Date(2026, 11, 27), "retirada", window.minDate, window.maxDate)).toBe(false);
    expect(getFulfillmentSlots(new Date(2026, 11, 27), "retirada")).toEqual(["11h às 13h"]);
    expect(isFulfillmentDateDisabled(new Date(2026, 11, 28), "retirada", window.minDate, window.maxDate)).toBe(false);
  });

  it("aceita pedidos durante as férias somente com datas a partir de 11/01/2027", () => {
    for (const method of ["entrega", "retirada"] as const) {
      const window = getFulfillmentWindow(method, new Date(2026, 11, 29, 12));

      expect(PRIMEIRA_DATA_APOS_O_RECESSO).toBe("2027-01-11");
      expect(dateKey(window.minDate)).toBe("2027-01-11");
      expect(dateKey(window.maxDate)).toBe("2027-01-24");
      expect(window.phase).toBe("recesso");
      expect(isFulfillmentDateDisabled(new Date(2027, 0, 10), method, window.minDate, window.maxDate)).toBe(true);
      expect(isFulfillmentDateDisabled(new Date(2027, 0, 11), method, window.minDate, window.maxDate)).toBe(false);
      expect(fulfillmentHelpText(window.phase, method)).toContain("a partir de 11 de janeiro");
    }
  });

  it("mantém 14 dias de antecedência e domingos bloqueados após a reabertura", () => {
    const window = getFulfillmentWindow("entrega", new Date(2027, 0, 11, 12));

    expect(DIAS_DE_ANTECEDENCIA).toBe(14);
    expect(dateKey(window.minDate)).toBe("2027-01-12");
    expect(dateKey(window.maxDate)).toBe("2027-01-25");
    expect(window.phase).toBe("normal");
    expect(isFulfillmentDateDisabled(new Date(2027, 0, 17), "entrega", window.minDate, window.maxDate)).toBe(true);
    expect(isFulfillmentDateDisabled(new Date(2027, 0, 18), "entrega", window.minDate, window.maxDate)).toBe(false);
  });
});
