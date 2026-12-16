import { describe, expect, it } from "vitest";
import { filtrarSelecao, idsDaSelecao } from "@/lib/presentesEmporio";
import type { ShopifyProduct } from "@/lib/shopify";

describe("Seleção da planilha Presentes e Empório", () => {
  it("keeps all selected gifts, combining size variants under their product", () => {
    expect(idsDaSelecao("presentes")).toHaveLength(29);
    expect(idsDaSelecao("presentes")).toContain("gid://shopify/Product/8488739209261");
    expect(idsDaSelecao("presentes")).toContain("gid://shopify/Product/15449550061613");
  });
  it("excludes Lata árvore de natal from all products and gifts without removing other tins", () => {
    const removedId = "gid://shopify/Product/15447043538989";
    const items = [removedId, "gid://shopify/Product/15449550061613", "gid://shopify/Product/15449731956781"].map((id) => ({ node: { id } }) as ShopifyProduct);
    for (const category of ["", "presentes"]) {
      expect(idsDaSelecao(category)).not.toContain(removedId);
      expect(filtrarSelecao(items, category).map((item) => item.node.id)).toEqual(["gid://shopify/Product/15449550061613", "gid://shopify/Product/15449731956781"]);
    }
  });
  it("deduplicates the small gift box listed twice", () => {
    expect(idsDaSelecao("embalagens")).toHaveLength(4);
    expect(idsDaSelecao("embalagens").filter((id) => id === "gid://shopify/Product/8489457418285")).toHaveLength(1);
  });
  it("includes both quindim products with their size variants and the selected emporium items", () => {
    expect(idsDaSelecao("emporio")).toHaveLength(21);
    expect(idsDaSelecao("emporio")).toContain("gid://shopify/Product/8404954284077");
    expect(idsDaSelecao("emporio")).toContain("gid://shopify/Product/8404954349613");
  });
  it("does not show unrelated products or another group's products in a selected group", () => {
    const items = ["gid://shopify/Product/8489457418285", "gid://shopify/Product/15449550061613", "unrelated"].map((id) => ({ node: { id } }) as ShopifyProduct);
    expect(filtrarSelecao(items, "embalagens").map((item) => item.node.id)).toEqual(["gid://shopify/Product/8489457418285"]);
    expect(filtrarSelecao(items).map((item) => item.node.id)).toEqual(["gid://shopify/Product/15449550061613", "gid://shopify/Product/8489457418285"]);
  });
});