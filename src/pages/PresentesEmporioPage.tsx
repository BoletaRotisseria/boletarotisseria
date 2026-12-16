import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { ColunasToggle } from "@/components/ColunasToggle";
import { classeColunasMobile, useColunasMobile } from "@/hooks/useColunasMobile";
import { buscarSelecaoPresentesEmporio, filtrarSelecao, gruposPresentesEmporio, PRESENTES_EMPORIO_TITULO } from "@/lib/presentesEmporio";

export default function PresentesEmporioPage() {
  const [params, setParams] = useSearchParams();
  const categoria = params.get("categoria") || "";
  const [colunas] = useColunasMobile();
  const { data = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["selecao-presentes-emporio"],
    queryFn: buscarSelecaoPresentesEmporio,
  });
  const products = filtrarSelecao(data, categoria);
  const categorias = [{ categoria: "", label: "Todos" }, ...gruposPresentesEmporio];

  return (
    <div className="container py-10 md:py-16">
      <div className="text-center mb-10 md:mb-12">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-4">Seleção Boleta</p>
        <h1 className="font-serif text-3xl md:text-4xl font-bold mb-4">{PRESENTES_EMPORIO_TITULO}</h1>
        <p className="text-muted-foreground max-w-lg mx-auto">Presentes, embalagens e sabores especiais para escolher e combinar.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2 mb-10" aria-label="Categorias de Presentes e Empório">
        {categorias.map((grupo) => (
          <button
            key={grupo.categoria}
            type="button"
            aria-pressed={categoria === grupo.categoria}
            onClick={() => setParams((previous) => {
              const next = new URLSearchParams(previous);
              if (grupo.categoria) next.set("categoria", grupo.categoria);
              else next.delete("categoria");
              return next;
            })}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${categoria === grupo.categoria ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
          >{grupo.label}</button>
        ))}
      </div>
      <ColunasToggle />
      {isLoading ? (
        <div role="status" aria-label="Carregando produtos" className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : isError ? (
        <div className="text-center py-20" role="alert">
          <p className="text-muted-foreground mb-4">Não foi possível carregar os produtos agora.</p>
          <button type="button" onClick={() => void refetch()} className="underline">Tentar novamente</button>
        </div>
      ) : products.length ? (
        <div className={`grid ${classeColunasMobile(colunas)} md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-3 gap-y-6 md:gap-6`} data-testid="selecao-produtos">
          {products.map((product) => <ProductCard key={product.node.id} product={product} />)}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-20">Nenhum produto encontrado nesta seleção.</p>
      )}
    </div>
  );
}