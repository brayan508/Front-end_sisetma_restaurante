import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import Modal from "./ModalBasico";
import { useCarrinho } from "../contexts/CarrinhoContext";
import { API } from "../api";
import { useAviso } from "./AvisoContext";

const formatarPreco = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  type Props = { open: boolean; onClose: () => void; aoSessaoInvalida: () => void };

const CarrinhoModal = ({ open, onClose, aoSessaoInvalida }: Props) => {
  const { avisar } = useAviso();
  const { itens, totalCentavos, adicionar, diminuir, remover, limpar } =
    useCarrinho();
  const [enviando, setEnviando] = useState(false);
  const [nomeCliente, setNomeCliente] = useState("");

  async function finalizar() {
  if (enviando) return;
  if (!nomeCliente.trim()) {
    await avisar("Informe seu nome para enviar o pedido.", "Atenção");
    return;
  }

  try {
    setEnviando(true);

    const response = await fetch(`${API}/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        nomeCliente: nomeCliente.trim(),
        itens: itens.map((i) => ({
          produtoId: i.id,
          quantidade: i.quantidade,
        })),
      }),
    });

    if (response.status === 201) {
      limpar();
      onClose();
      await avisar("Pedido enviado! Você ainda pode adicionar mais itens e enviar outro pedido.");

    } else if (response.status === 401 || response.status === 403) {
      onClose();
      aoSessaoInvalida();

    } else {
      const erro = await response.json().catch(() => null);
      await avisar(erro?.error ?? "Não foi possível enviar o pedido.", "Erro");
    }

  } catch {
    await avisar("Não foi possível conectar ao servidor.", "Erro");
  } finally {
    setEnviando(false);
  }
}
  

  return (
    <Modal open={open} onClose={onClose} title="Seu carrinho">
      {itens.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500">
          Seu carrinho está vazio.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <ul className="divide-y divide-gray-100">
            {itens.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {item.nome}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatarPreco(item.precoCentavos * item.quantidade)}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => diminuir(item.id)}
                    aria-label={`Diminuir ${item.nome}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 text-gray-700 active:bg-gray-100"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold">
                    {item.quantidade}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      adicionar({
                        id: item.id,
                        nome: item.nome,
                        precoCentavos: item.precoCentavos,
                      })
                    }
                    aria-label={`Aumentar ${item.nome}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 text-gray-700 active:bg-gray-100"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => remover(item.id)}
                  aria-label={`Remover ${item.nome}`}
                  className="p-1.5 text-gray-400 active:text-red-500"
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-gray-200 pt-3">
            <span className="text-sm text-gray-600">Total</span>
            <span className="text-lg font-bold text-gray-900">
              {formatarPreco(totalCentavos)}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="nome-cliente" className="text-sm font-semibold text-gray-700">
              Seu nome
            </label>
            <input
              id="nome-cliente"
              type="text"
              autoComplete="name"
              maxLength={80}
              placeholder="Como podemos te chamar?"
              value={nomeCliente}
              onChange={(event) => setNomeCliente(event.target.value)}
              className="h-11 rounded-lg border border-gray-300 px-3 text-base outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20"
            />
          </div>

          <button
            type="button"
            onClick={finalizar}
            disabled={enviando || !nomeCliente.trim()}
            className="h-12 rounded-lg bg-indigo-600 text-base font-semibold text-white transition active:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {enviando ? "Enviando..." : "Finalizar pedido"}
          </button>
          <button
            type="button"
            onClick={limpar}
            disabled={enviando}
            className="text-sm font-semibold text-gray-500 hover:underline"
          >
            Esvaziar carrinho
          </button>
        </div>
      )}
    </Modal>
  );
};

export default CarrinhoModal;
