export type Produto = {
  id: number;
  nome: string;
  descricao: string | null;
  precoCentavos: number;
  imagemUrl: string | null;
};

export type Categoria = {
  id: number;
  nome: string;
  produtos: Produto[];
};

export type StatusCardapio = "loading" | "ok" | "erro";

export const formatarPreco = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

// Só aceita links do próprio site, no formato /cardapio/mesa/:token.
// Devolve o caminho para navegar, ou null se o QR não for de uma mesa.
export function caminhoDaMesa(texto: string): string | null {
  try {
    const url = new URL(texto);
    if (
      url.origin === window.location.origin &&
      url.pathname.startsWith("/cardapio/mesa/")
    ) {
      return url.pathname;
    }
  } catch {
    // texto que não é URL
  }
  return null;
}
