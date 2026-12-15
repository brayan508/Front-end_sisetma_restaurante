import { createContext, useContext } from "react";

export type OpcoesConfirmacao = {
  titulo?: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  perigo?: boolean;
};
export type AvisoContexto = {
  avisar: (mensagem: string, titulo?: string) => Promise<void>;
  confirmar: (mensagem: string, opcoes?: OpcoesConfirmacao) => Promise<boolean>;
};

export const ContextoAviso = createContext<AvisoContexto | null>(null);

export function useAviso() {
  const contexto = useContext(ContextoAviso);
  if (!contexto) throw new Error("useAviso deve ser usado dentro de AvisoProvider");
  return contexto;
}
