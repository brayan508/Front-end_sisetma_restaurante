import { useCallback, useEffect, useState } from "react";
import { Banknote, Clock3, ReceiptText, Utensils } from "lucide-react";
import CardsBasico from "../../components/CardsBasico";
import Modal from "../../components/ModalBasico";

type Conta = {
  sessaoId: number;
  statusSessao: "aberta" | "finalizada";
  mesa: number | null;
  clientes: string[];
  pedidos: number;
  totalCentavos: number;
};

type ItemPedido = {
  nome: string;
  precoCentavos: number;
  quantidade: number;
};

type Pedido = {
  id: number;
  nomeCliente: string | null;
  sessaoId: number;
  status: string;
  totalCentavos: number;
  mesa: number | null;
  criadoEm: string;
  itens: ItemPedido[];
};

const API = `http://${window.location.hostname}:3000/api`;

const formatarPreco = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

const Caixa = () => {
  const [contas, setContas] = useState<Conta[]>([]);
  const [contaSelecionada, setContaSelecionada] = useState<Conta | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [carregandoContas, setCarregandoContas] = useState(true);
  const [carregandoPedidos, setCarregandoPedidos] = useState(false);
  const [encerrando, setEncerrando] = useState(false);
  const [erro, setErro] = useState("");

  const carregarContas = useCallback(async () => {
    setErro("");
    try {
      const response = await fetch(`${API}/caixa`, { credentials: "include" });
      if (!response.ok) throw new Error("Não foi possível carregar as contas.");
      const contasCarregadas: Conta[] = await response.json();
      setContas(contasCarregadas);
      setContaSelecionada((atual) =>
        atual
          ? contasCarregadas.find((conta) => conta.sessaoId === atual.sessaoId) ?? null
          : null,
      );
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao carregar as contas.");
    } finally {
      setCarregandoContas(false);
    }
  }, []);

  useEffect(() => {
    carregarContas();
    const intervalo = window.setInterval(carregarContas, 10000);
    return () => window.clearInterval(intervalo);
  }, [carregarContas]);

  async function abrirConta(conta: Conta) {
    setContaSelecionada(conta);
    setPedidos([]);
    setErro("");
    setCarregandoPedidos(true);
    try {
      const response = await fetch(`${API}/pedidos`, { credentials: "include" });
      if (!response.ok) throw new Error("Não foi possível carregar os pedidos desta conta.");
      const todosPedidos: Pedido[] = await response.json();
      setPedidos(todosPedidos.filter((pedido) =>
        pedido.sessaoId === conta.sessaoId &&
        pedido.status !== "cancelado" &&
        (conta.statusSessao === "finalizada" || pedido.status === "entregue"),
      ));
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao carregar os pedidos.");
    } finally {
      setCarregandoPedidos(false);
    }
  }

  async function encerrarConta() {
    if (!contaSelecionada) return;
    setEncerrando(true);
    setErro("");
    try {
      const response = await fetch(`${API}/caixa/${contaSelecionada.sessaoId}/encerrar`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        const resultado = await response.json().catch(() => null);
        throw new Error(resultado?.error ?? "Não foi possível encerrar esta conta.");
      }
      setContas((atuais) => atuais.filter((conta) => conta.sessaoId !== contaSelecionada.sessaoId));
      setContaSelecionada(null);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao encerrar a conta.");
    } finally {
      setEncerrando(false);
    }
  }

  const totalEmAberto = contas.reduce((soma, conta) => soma + conta.totalCentavos, 0);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Caixa</h1>
          <p className="mt-1 text-sm text-gray-500">Comandas formadas pelos pedidos encerrados.</p>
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
        <CardsBasico title="Comandas no caixa" value={carregandoContas ? "..." : contas.length} icon={ReceiptText} />
        <CardsBasico title="Total em aberto" value={formatarPreco(totalEmAberto)} icon={Banknote} />
        <CardsBasico title="Tempo médio de espera" value="—" icon={Clock3} />
      </section>

      {erro && !contaSelecionada && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{erro}</div>
      )}

      <section aria-labelledby="contas-titulo">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="contas-titulo" className="text-lg font-bold text-gray-900">Comandas</h2>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
            {contas.length} aguardando
          </span>
        </div>

        {carregandoContas ? (
          <p className="rounded-xl bg-white p-8 text-center text-sm text-gray-500 shadow-sm">Carregando contas...</p>
        ) : contas.length === 0 ? (
          <div className="rounded-xl bg-white px-6 py-12 text-center shadow-sm">
            <ReceiptText size={38} className="mx-auto text-gray-300" />
            <h3 className="mt-3 font-semibold text-gray-900">Nenhuma conta aguardando</h3>
            <p className="mt-1 text-sm text-gray-500">Pedidos encerrados pelos atendentes aparecerão aqui.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {contas.map((conta) => (
              <button
                key={conta.sessaoId}
                type="button"
                onClick={() => abrirConta(conta)}
                className="flex w-full items-center justify-between gap-4 rounded-xl bg-white p-4 text-left shadow-sm transition hover:shadow-md focus:outline-none focus:ring-4 focus:ring-indigo-600/20 sm:p-5"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Utensils size={20} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-gray-900">Comanda · Mesa {conta.mesa ?? "—"}</span>
                    <span className="mt-1 block text-sm text-gray-500">
                      {conta.clientes.length > 0 ? `${conta.clientes.join(", ")} · ` : ""}
                      {conta.pedidos} {conta.pedidos === 1 ? "pedido na comanda" : "pedidos na comanda"}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-xs text-gray-500">Total da comanda</span>
                  <span className="mt-1 block text-lg font-bold text-indigo-600">{formatarPreco(conta.totalCentavos)}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={contaSelecionada !== null}
        onClose={() => setContaSelecionada(null)}
        title={contaSelecionada ? `Conta · Mesa ${contaSelecionada.mesa ?? "—"}` : "Conta"}
      >
        {contaSelecionada && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {contaSelecionada.pedidos} {contaSelecionada.pedidos === 1 ? "pedido" : "pedidos"}
              </p>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${contaSelecionada.statusSessao === "finalizada" ? "bg-amber-50 text-amber-700" : "bg-indigo-50 text-indigo-700"}`}>
                {contaSelecionada.statusSessao === "finalizada" ? "Aguardando pagamento" : "Comanda em andamento"}
              </span>
            </div>

            {erro && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</div>}

            <div className="rounded-lg border border-gray-100">
              <p className="border-b border-gray-100 px-4 py-3 text-sm font-semibold text-gray-700">Itens pedidos</p>
              {carregandoPedidos ? (
                <p className="px-4 py-6 text-center text-sm text-gray-500">Carregando pedidos...</p>
              ) : pedidos.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-gray-500">Nenhum pedido encontrado nesta conta.</p>
              ) : (
                <div className="max-h-72 divide-y divide-gray-100 overflow-y-auto px-4">
                  {pedidos.map((pedido) => (
                    <div key={pedido.id} className="py-3">
                      <p className="mb-2 text-xs font-semibold text-gray-500">
                        Pedido #{pedido.id} · {pedido.nomeCliente?.trim() || "Cliente"}
                      </p>
                      <ul className="space-y-2">
                        {pedido.itens.map((item, index) => (
                          <li key={`${pedido.id}-${index}`} className="flex justify-between gap-3 text-sm text-gray-600">
                            <span>{item.quantidade}x {item.nome}</span>
                            <span className="shrink-0">{formatarPreco(item.precoCentavos * item.quantidade)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
              <span className="font-semibold text-gray-700">Total da comanda</span>
              <span className="text-xl font-bold text-indigo-600">{formatarPreco(contaSelecionada.totalCentavos)}</span>
            </div>

            <button
              type="button"
              onClick={encerrarConta}
              disabled={encerrando || carregandoPedidos}
              className="mt-5 h-11 w-full rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {encerrando ? "Encerrando sessão..." : "Encerrar comanda e liberar mesa"}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Caixa;
