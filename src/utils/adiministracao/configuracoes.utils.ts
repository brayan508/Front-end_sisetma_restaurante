import { API } from "../../api";

export type Configuracoes = {
  nome: string;
  email: string;
  telefone: string;
  cidade: string;
  estado: string;
  horarioAbertura: string;
  horarioFechamento: string;
  fotoPerfilUrl: string | null;
  fotoCapaUrl: string | null;
};

export type TipoFoto = "perfil" | "capa";

export const ESTADOS_BR = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS",
  "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC",
  "SP", "SE", "TO",
];

export const TAMANHO_MAX_FOTO = 2 * 1024 * 1024;
export const TIPOS_ACEITOS = ["image/jpeg", "image/png", "image/webp"];

// As fotos do Supabase já chegam como URL pública; mantém suporte a caminhos locais.
export const urlImagem = (caminho: string | null) => {
  if (!caminho) return null;
  if (/^https?:\/\//i.test(caminho)) return caminho;
  return `${API.replace(/\/api\/?$/, "")}${caminho}`;
};

// "11987654321" -> "(11) 98765-4321"
export function formatarTelefone(valor: string) {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
