export type ItemPedido = {
  nome: string;
  precoCentavos: number;
  quantidade: number;
};

export type StatusPedido =
  | "pendente"
  | "preparando"
  | "pronto"
  | "entregue"
  | "cancelado";

export type Pedido = {
  id: number;
  nomeCliente: string | null;
  sessaoId: number;
  status: StatusPedido;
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

export const formatarDataHora = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });

export const statusLabel: Record<StatusPedido, string> = {
  pendente: "Pendente",
  preparando: "Preparando",
  pronto: "Pronto",
  entregue: "Entregue",
  cancelado: "Cancelado",
};

export const statusClass: Record<StatusPedido, string> = {
  pendente: "bg-amber-50 text-amber-700",
  preparando: "bg-indigo-50 text-indigo-700",
  pronto: "bg-green-50 text-green-700",
  entregue: "bg-gray-100 text-gray-600",
  cancelado: "bg-red-50 text-red-700",
};

// Pode ser encerrado enquanto não estiver entregue nem cancelado
export const podeEncerrar = (status: StatusPedido) =>
  status !== "entregue" && status !== "cancelado";