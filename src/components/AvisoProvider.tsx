import {
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Modal from "./ModalBasico";
import { ContextoAviso, type OpcoesConfirmacao } from "./AvisoContext";

type Dialogo = {
  tipo: "aviso" | "confirmacao";
  mensagem: string;
  titulo: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  perigo?: boolean;
  resolver: (resultado: void | boolean) => void;
};

export default function AvisoProvider({ children }: { children: ReactNode }) {
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const fila = useRef<Dialogo[]>([]);
  const atual = useRef<Dialogo | null>(null);

  const resolverAtual = useCallback((resultado: void | boolean) => {
    const aberto = atual.current;
    if (!aberto) return;
    atual.current = null;
    setDialogo(null);
    aberto.resolver(resultado);
    queueMicrotask(() => {
      if (!atual.current) {
        const proximo = fila.current.shift() ?? null;
        atual.current = proximo;
        setDialogo(proximo);
      }
    });
  }, []);

  const enfileirar = useCallback((novo: Omit<Dialogo, "resolver">) => {
    return new Promise<void | boolean>((resolver) => {
      const item: Dialogo = { ...novo, resolver };
      if (atual.current) fila.current.push(item);
      else {
        atual.current = item;
        setDialogo(item);
      }
    });
  }, []);

  const avisar = useCallback((mensagem: string, titulo = "Aviso") =>
    enfileirar({ tipo: "aviso", mensagem, titulo }).then(() => undefined), [enfileirar]);

  const confirmar = useCallback((mensagem: string, opcoes: OpcoesConfirmacao = {}) =>
    enfileirar({
      tipo: "confirmacao",
      mensagem,
      titulo: opcoes.titulo ?? "Confirmação",
      textoConfirmar: opcoes.textoConfirmar ?? "Confirmar",
      textoCancelar: opcoes.textoCancelar ?? "Cancelar",
      perigo: opcoes.perigo ?? false,
    }).then((resultado) => resultado === true), [enfileirar]);

  return (
    <ContextoAviso.Provider value={{ avisar, confirmar }}>
      {children}
      <Modal
        open={dialogo !== null}
        onClose={() => resolverAtual(dialogo?.tipo === "aviso" ? undefined : false)}
        title={dialogo?.titulo ?? "Aviso"}
        className="z-[60]"
      >
        {dialogo && (
          <div>
            <p className="whitespace-pre-line text-sm text-gray-700">{dialogo.mensagem}</p>
            <div className="mt-5 flex justify-end gap-2">
              {dialogo.tipo === "confirmacao" && (
                <button
                  type="button"
                  onClick={() => resolverAtual(false)}
                  className="h-11 rounded-lg px-4 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                >
                  {dialogo.textoCancelar}
                </button>
              )}
              <button
                type="button"
                onClick={() => resolverAtual(dialogo.tipo === "confirmacao" ? true : undefined)}
                className={`h-11 rounded-lg px-4 text-sm font-semibold text-white ${dialogo.perigo ? "bg-red-600 hover:bg-red-700" : "bg-indigo-600 hover:bg-indigo-700"}`}
              >
                {dialogo.tipo === "aviso" ? "Entendi" : dialogo.textoConfirmar}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </ContextoAviso.Provider>
  );
}
