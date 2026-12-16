import { Check, Clock3, ReceiptText, RefreshCw, Trash2, Utensils } from "lucide-react";
import CardsBasico from "../../components/CardsBasico";
import { usePedidos } from "../../controller/adiministracao/pedidos.controller";
import {
  formatarDataHora,
  formatarPreco,
  podeEncerrar,
  statusClass,
  statusLabel,
} from "../../utils/adiministracao/pedidos.utils";

const Pedidos = () => {
  const {
    pedidosAbertos,
    pendentes,
    carregando,
    erro,
    encerrandoId,
    excluindoId,
    carregarPedidos,
    encerrarPedido,
    excluirPedido,
  } = usePedidos();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
          <p className="mt-1 text-sm text-gray-500">
            Pedidos enviados pelos clientes nas mesas.
          </p>
        </div>
        <button
          type="button"
          onClick={carregarPedidos}
          className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Atualizar
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <CardsBasico
          title="Pedidos em andamento"
          value={carregando ? "..." : pedidosAbertos.length}
          icon={ReceiptText}
        />
        <CardsBasico
          title="Aguardando preparo"
          value={carregando ? "..." : pendentes}
          icon={Clock3}
        />
      </div>

      {erro && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {erro}
        </div>
      )}

      {carregando ? (
        <p className="rounded-xl bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
          Carregando pedidos...
        </p>
      ) : pedidosAbertos.length === 0 ? (
        <div className="rounded-xl bg-white px-6 py-12 text-center shadow-sm">
          <ReceiptText size={38} className="mx-auto text-gray-300" />
          <h2 className="mt-3 font-semibold text-gray-900">
            Nenhum pedido recebido
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Os pedidos enviados pelo cardápio aparecerão aqui.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pedidosAbertos.map((pedido) => (
            <article
              key={pedido.id}
              className="rounded-xl bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Utensils size={20} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-gray-900">
                      {pedido.nomeCliente?.trim() || "Cliente"}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Mesa {pedido.mesa ?? "—"} · Pedido #{pedido.id}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {formatarDataHora(pedido.criadoEm)}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass[pedido.status]}`}
                >
                  {statusLabel[pedido.status]}
                </span>
              </div>

              <ul className="mt-4 space-y-2 border-t border-gray-100 pt-3">
                {pedido.itens.map((item, index) => (
                  <li
                    key={`${pedido.id}-${index}`}
                    className="flex justify-between gap-3 text-sm text-gray-600"
                  >
                    <span>
                      {item.quantidade}x {item.nome}
                    </span>
                    <span className="shrink-0">
                      {formatarPreco(item.precoCentavos * item.quantidade)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                <span className="text-sm font-semibold text-gray-700">
                  Total
                </span>
                <span className="text-lg font-bold text-indigo-600">
                  {formatarPreco(pedido.totalCentavos)}
                </span>
              </div>

              <div className="mt-4 flex gap-2">
                {podeEncerrar(pedido.status) && (
                  <button
                    type="button"
                    onClick={() => encerrarPedido(pedido.id)}
                    disabled={encerrandoId !== null || excluindoId !== null}
                    className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Check size={17} />
                    {encerrandoId === pedido.id
                      ? "Encerrando..."
                      : "Encerrar pedido"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => excluirPedido(pedido)}
                  disabled={excluindoId !== null || encerrandoId !== null}
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-4 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Trash2 size={17} />
                  {excluindoId === pedido.id ? "Excluindo..." : "Excluir pedido"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Pedidos;
