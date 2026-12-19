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

export function estabelecimentoAbertoAgora(
  abertura: string,
  fechamento: string,
  agora = new Date(),
): boolean | null {
  const formatoValido = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!formatoValido.test(abertura) || !formatoValido.test(fechamento)) return null;

  const minutos = (horario: string) => {
    const [hora, minuto] = horario.split(":").map(Number);
    return hora * 60 + minuto;
  };
  const inicio = minutos(abertura);
  const fim = minutos(fechamento);
  const atual = agora.getHours() * 60 + agora.getMinutes();

  if (inicio === fim) return true;
  return inicio < fim
    ? atual >= inicio && atual < fim
    : atual >= inicio || atual < fim;
}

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
