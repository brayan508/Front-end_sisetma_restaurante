export type Categoria = { id: number; nome: string };

export type Produto = {
  id: number;
  nome: string;
  descricao: string | null;
  precoCentavos: number;
  imagemUrl: string | null;
  ativo: boolean;
  categoriaId: number;
  categoriaNome: string;
};

export type Aba = "produtos" | "categorias";

export const PAGE_SIZE = 5;

export const formatarPreco = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

// 1290 -> "12,90"
export const centavosParaTexto = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// "12,90" -> 1290 | "1.250,50" -> 125050
export function precoParaCentavos(texto: string): number {
  const limpo = texto.trim().replace(/\./g, "").replace(",", ".");
  const valor = Number(limpo);
  if (!Number.isFinite(valor)) return NaN;
  return Math.round(valor * 100);
}
