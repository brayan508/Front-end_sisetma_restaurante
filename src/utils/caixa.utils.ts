export type Conta = {
  sessaoId: number;
  statusSessao: "aberta" | "finalizada";
  mesa: number | null;
  clientes: string[];
  pedidos: number;
  totalCentavos: number;
};

export type ItemPedido = {
  nome: string;
  precoCentavos: number;
  quantidade: number;
};

export type Pedido = {
  id: number;
  nomeCliente: string | null;
  sessaoId: number;
  status: string;
  totalCentavos: number;
  mesa: number | null;
  criadoEm: string;
  itens: ItemPedido[];
};

export const INTERVALO_ATUALIZACAO_MS = 10000;

export const formatarPreco = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

// Quais pedidos entram na conta que está aberta no modal
export const pedidosDaConta = (todos: Pedido[], conta: Conta) =>
  todos.filter(
    (pedido) =>
      pedido.sessaoId === conta.sessaoId &&
      pedido.status !== "cancelado" &&
      (conta.statusSessao === "finalizada" || pedido.status === "entregue"),
  );