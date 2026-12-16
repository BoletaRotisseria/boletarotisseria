import { storefrontApiRequest, type ShopifyProduct } from "@/lib/shopify";

export const PRESENTES_EMPORIO_TITULO = "Presentes e Empório";

export const gruposPresentesEmporio = [
  { categoria: "presentes", label: "Presentes", ids: [
    "gid://shopify/Product/15449550061613",
    "gid://shopify/Product/15447043538989",
    "gid://shopify/Product/15449731956781",
    "gid://shopify/Product/15449741230125",
    "gid://shopify/Product/15449747652653",
    "gid://shopify/Product/8488740880429",
    "gid://shopify/Product/8488740814893",
    "gid://shopify/Product/8488740782125",
    "gid://shopify/Product/15430199509037",
    "gid://shopify/Product/8488739340333",
    "gid://shopify/Product/15429402755117",
    "gid://shopify/Product/15429402787885",
    "gid://shopify/Product/15429403705389",
    "gid://shopify/Product/8488740651053",
    "gid://shopify/Product/15449835110445",
    "gid://shopify/Product/15449834946605",
    "gid://shopify/Product/8488739668013",
    "gid://shopify/Product/8488739995693",
    "gid://shopify/Product/15449840681005",
    "gid://shopify/Product/15430186598445",
    "gid://shopify/Product/8488739176493",
    "gid://shopify/Product/8488739209261",
    "gid://shopify/Product/8488739143725",
    "gid://shopify/Product/8488739078189",
    "gid://shopify/Product/15430194593837",
    "gid://shopify/Product/15449874595885",
    "gid://shopify/Product/8488739307565",
    "gid://shopify/Product/8488740323373",
    "gid://shopify/Product/15449879380013",
    "gid://shopify/Product/15429404983341",
  ] },
  { categoria: "embalagens", label: "Embalagens", ids: [
    "gid://shopify/Product/8489459286061",
    "gid://shopify/Product/8489457418285",
    "gid://shopify/Product/15161576620077",
    "gid://shopify/Product/15429404327981",
  ] },
  { categoria: "emporio", label: "Empório", ids: [
    "gid://shopify/Product/8404953628717",
    "gid://shopify/Product/8404953432109",
    "gid://shopify/Product/8404955267117",
    "gid://shopify/Product/8404953727021",
    "gid://shopify/Product/8404953759789",
    "gid://shopify/Product/8404953792557",
    "gid://shopify/Product/8404949991469",
    "gid://shopify/Product/8404949893165",
    "gid://shopify/Product/8404953661485",
    "gid://shopify/Product/8404953694253",
    "gid://shopify/Product/15145178431533",
    "gid://shopify/Product/15145176760365",
    "gid://shopify/Product/8404953235501",
    "gid://shopify/Product/8404953268269",
    "gid://shopify/Product/8404954644525",
    "gid://shopify/Product/8404954349613",
    "gid://shopify/Product/8404954284077",
    "gid://shopify/Product/8404955856941",
    "gid://shopify/Product/8404955234349",
    "gid://shopify/Product/8404953202733",
    "gid://shopify/Product/8404953169965",
  ] },
];

export function idsDaSelecao(categoria = "") {
  const grupos = gruposPresentesEmporio.filter((grupo) => !categoria || grupo.categoria === categoria);
  return [...new Set(grupos.flatMap((grupo) => grupo.ids))];
}

export function filtrarSelecao(products: ShopifyProduct[], categoria = "") {
  const ids = idsDaSelecao(categoria);
  return ids.flatMap((id) => products.filter((product) => product.node.id === id));
}

const SELECAO_QUERY = `
  query SelecaoPresentesEmporio($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on Product {
        id title description handle tags
        priceRange { minVariantPrice { amount currencyCode } }
        images(first: 5) { edges { node { url altText } } }
        variants(first: 100) { edges { node {
          id title price { amount currencyCode } availableForSale
          selectedOptions { name value }
        } } }
        options { name values }
      }
    }
  }
`;

export async function buscarSelecaoPresentesEmporio(): Promise<ShopifyProduct[]> {
  const data = await storefrontApiRequest(SELECAO_QUERY, { ids: idsDaSelecao() });
  if (!data?.data?.nodes) throw new Error("Não foi possível carregar os produtos.");
  return data.data.nodes
    .filter((node: (ShopifyProduct["node"] & { tags: string[] }) | null) => node && !node.tags.includes("oculto"))
    .map((node: ShopifyProduct["node"]) => ({ node }));
}
