export type Funcionario = {
  id: number;
  nome: string;
  email: string;
  cargo: string;
};

export const PAGE_SIZE = 5;

export const cargoLabel: Record<string, string> = {
  garcom: "Garçom",
  cozinheiro: "Cozinheiro",
  outros: "Outros",
};