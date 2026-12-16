import { Banknote, Clock3, ReceiptText, Utensils } from "lucide-react";
import CardsBasico from "../../components/CardsBasico";
import Modal from "../../components/ModalBasico";
import { useCaixa } from "../../controller/adiministracao/caixa.controller";
import { formatarPreco } from "../../utils/adiministracao/caixa.utils";

const Caixa = () => {
  const {
    contas,
    totalEmAberto,
    carregandoContas,
    erro,
    carregarContas,
    conta,
  } = useCaixa();
  const { selecionada } = conta;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Caixa</h1>
          <p className="mt-1 text-sm text-gray-500">
            Comandas formadas pelos pedidos encerrados.
          </p>
        </div>
        <button
          type="button"
          onClick={carregarContas}
          className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
        >
          <Clock3 size={16} />
          Atualizar
        </button>
      </div>

      <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CardsBasico
          title="Comandas no caixa"
          value={carregandoContas ? "..." : contas.length}
          icon={ReceiptText}
        />
        <CardsBasico
          title="Total em aberto"
          value={formatarPreco(totalEmAberto)}
          icon={Banknote}
        />
        { /* <CardsBasico title="Tempo médio de espera" value="—" icon={Clock3} /> */}
      </section>

      {erro && !selecionada && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {erro}
        </div>
      )}

      <section aria-labelledby="contas-titulo">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="contas-titulo" className="text-lg font-bold text-gray-900">
            Comandas
          </h2>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
            {contas.length} aguardando
          </span>
        </div>

        {carregandoContas ? (
          <p className="rounded-xl bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
            Carregando contas...
          </p>
        ) : contas.length === 0 ? (
          <div className="rounded-xl bg-white px-6 py-12 text-center shadow-sm">
            <ReceiptText size={38} className="mx-auto text-gray-300" />
            <h3 className="mt-3 font-semibold text-gray-900">
              Nenhuma conta aguardando
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Pedidos encerrados pelos atendentes aparecerão aqui.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {contas.map((c) => (
              <button
                key={c.sessaoId}
                type="button"
                onClick={() => conta.abrir(c)}
                className="flex w-full items-center justify-between gap-4 rounded-xl bg-white p-4 text-left shadow-sm transition hover:shadow-md focus:ring-4 focus:ring-indigo-600/20 focus:outline-none sm:p-5"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Utensils size={20} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-gray-900">
                      Comanda · Mesa {c.mesa ?? "—"}
                    </span>
                    <span className="mt-1 block text-sm text-gray-500">
                      {c.clientes.length > 0
                        ? `${c.clientes.join(", ")} · `
                        : ""}
                      {c.pedidos}{" "}
                      {c.pedidos === 1
                        ? "pedido na comanda"
                        : "pedidos na comanda"}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-xs text-gray-500">
                    Total da comanda
                  </span>
                  <span className="mt-1 block text-lg font-bold text-indigo-600">
                    {formatarPreco(c.totalCentavos)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={selecionada !== null}
        onClose={conta.fechar}
        title={
          selecionada ? `Conta · Mesa ${selecionada.mesa ?? "—"}` : "Conta"
        }
      >
        {selecionada && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {selecionada.pedidos}{" "}
                {selecionada.pedidos === 1 ? "pedido" : "pedidos"}
              </p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${selecionada.statusSessao === "finalizada" ? "bg-amber-50 text-amber-700" : "bg-indigo-50 text-indigo-700"}`}
              >
                {selecionada.statusSessao === "finalizada"
                  ? "Aguardando pagamento"
                  : "Comanda em andamento"}
              </span>
            </div>

            {erro && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {erro}
              </div>
            )}

            <div className="rounded-lg border border-gray-100">
              <p className="border-b border-gray-100 px-4 py-3 text-sm font-semibold text-gray-700">
                Itens pedidos
              </p>
              {conta.carregandoPedidos ? (
                <p className="px-4 py-6 text-center text-sm text-gray-500">
                  Carregando pedidos...
                </p>
              ) : conta.pedidos.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-gray-500">
                  Nenhum pedido encontrado nesta conta.
                </p>
              ) : (
                <div className="max-h-72 divide-y divide-gray-100 overflow-y-auto px-4">
                  {conta.pedidos.map((pedido) => (
                    <div key={pedido.id} className="py-3">
                      <p className="mb-2 text-xs font-semibold text-gray-500">
                        Pedido #{pedido.id} ·{" "}
                        {pedido.nomeCliente?.trim() || "Cliente"}
                      </p>
                      <ul className="space-y-2">
                        {pedido.itens.map((item, index) => (
                          <li
                            key={`${pedido.id}-${index}`}
                            className="flex justify-between gap-3 text-sm text-gray-600"
                          >
                            <span>
                              {item.quantidade}x {item.nome}
                            </span>
                            <span className="shrink-0">
                              {formatarPreco(
                                item.precoCentavos * item.quantidade,
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
              <span className="font-semibold text-gray-700">
                Total da comanda
              </span>
              <span className="text-xl font-bold text-indigo-600">
                {formatarPreco(selecionada.totalCentavos)}
              </span>
            </div>

            <button
              type="button"
              onClick={conta.encerrar}
              disabled={conta.encerrando || conta.carregandoPedidos}
              className="mt-5 h-11 w-full rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {conta.encerrando
                ? "Encerrando sessão..."
                : "Encerrar comanda e liberar mesa"}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Caixa;
