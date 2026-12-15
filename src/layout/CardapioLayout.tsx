import { useCallback, useState } from "react";
import { Outlet } from "react-router";
import { CheckCircle2, Clock, QrCode, ReceiptText, ShoppingBag, ShoppingCart } from "lucide-react";
import { useHeaderVisible } from "../hooks/useScrollDirection";
import { useSessaoMesa } from "../hooks/useSessaoMesa";
import { CarrinhoProvider, useCarrinho } from "../contexts/CarrinhoContext";
import CarrinhoModal from "../components/CarrinhoModal";
import Modal from "../components/ModalBasico";
import LeitorQr from "../components/LeitorQr";
import { API } from "../api";
import { useAviso } from "../components/AvisoContext";

type PedidoCliente = {
  id: number;
  nomeCliente: string | null;
  status: string;
  totalCentavos: number;
  criadoEm: string;
  itens: { nome: string; precoCentavos: number; quantidade: number }[];
};

const formatarPreco = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const Conteudo = () => {
  const { avisar, confirmar } = useAviso();
  const visible = useHeaderVisible();
  const { quantidadeTotal } = useCarrinho();
  const { estado, totalCentavos, estender, finalizar, atualizar } = useSessaoMesa();
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);
  const [reabrirSessaoAberto, setReabrirSessaoAberto] = useState(false);
  const [lendoQr, setLendoQr] = useState(false);
  const [erroQr, setErroQr] = useState("");
  const [avisoContaFechado, setAvisoContaFechado] = useState(false);
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const [pedidosCliente, setPedidosCliente] = useState<PedidoCliente[]>([]);
  const [totalPedidos, setTotalPedidos] = useState(0);
  const [carregandoHistorico, setCarregandoHistorico] = useState(false);
  const [erroHistorico, setErroHistorico] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const aoLerQr = useCallback((texto: string) => {
    try {
      const url = new URL(texto);
      const rotaMesa = url.pathname.match(/^\/cardapio\/mesa\/[^/]+\/?$/);
      if (url.origin !== window.location.origin || !rotaMesa) {
        throw new Error("Este QR code não pertence a uma mesa deste cardápio.");
      }
      window.location.href = url.pathname;
    } catch (error) {
      setErroQr(error instanceof Error ? error.message : "Não foi possível ler este QR code.");
      setLendoQr(false);
    }
  }, []);

  function abrirCarrinho() {
    if (finalizada) {
      setReabrirSessaoAberto(true);
      setLendoQr(false);
      setErroQr("");
      return;
    }
    setCarrinhoAberto(true);
  }

  async function abrirHistorico() {
    setHistoricoAberto(true);
    setCarregandoHistorico(true);
    setErroHistorico("");
    try {
      const response = await fetch(`${API}/sessao`, { credentials: "include" });
      if (!response.ok) throw new Error("Não foi possível carregar seus pedidos.");
      const dados = await response.json();
      setPedidosCliente(dados.pedidos ?? []);
      setTotalPedidos(dados.totalCentavos ?? 0);
    } catch (error) {
      setErroHistorico(error instanceof Error ? error.message : "Erro ao carregar seus pedidos.");
    } finally {
      setCarregandoHistorico(false);
    }
  }

  async function acao(fn: () => Promise<void>) {
    if (ocupado) return;
    setOcupado(true);
    try {
      await fn();
    } catch {
      await avisar("Não foi possível conectar ao servidor.", "Erro");
    } finally {
      setOcupado(false);
    }
  }

  async function confirmarFinalizar() {
    if (await confirmar("Finalizar a conta? Depois disso não será possível fazer novos pedidos.")) {
      acao(finalizar);
    }
  }

  const finalizada = estado === "finalizada";

  return (
    <div className="min-h-dvh bg-gray-100">
      <div className="mx-auto min-h-dvh max-w-md bg-gray-50 shadow-sm">
        <header
          className={`fixed inset-x-0 top-0 z-40 transition-transform duration-300 ${
            visible ? "translate-y-0" : "-translate-y-full"
          }`}
        >
          <div className="mx-auto flex h-14 max-w-md items-center justify-between bg-white px-4 shadow-sm">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                M
              </div>
              <span className="truncate font-bold text-gray-900">Meu Cardápio</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={abrirHistorico}
                aria-label="Ver pedidos feitos"
                className="flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition active:bg-gray-100"
              >
                <ShoppingBag size={22} />
              </button>
              <button
                type="button"
                onClick={abrirCarrinho}
                aria-label={finalizada ? "Escanear QR code para continuar pedindo" : "Abrir carrinho"}
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition active:bg-gray-100"
              >
                <ShoppingCart size={22} />
                {quantidadeTotal > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-xs font-bold text-white">
                    {quantidadeTotal}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="pt-14">
          <Outlet />
        </main>
      </div>

      <CarrinhoModal
        open={carrinhoAberto}
        onClose={() => setCarrinhoAberto(false)}
        aoSessaoInvalida={atualizar}
      />

      <Modal
        open={reabrirSessaoAberto}
        onClose={() => {
          setReabrirSessaoAberto(false);
          setLendoQr(false);
        }}
        title="Escaneie o QR code para continuar"
      >
        {lendoQr ? (
          <div>
            <LeitorQr onLido={aoLerQr} />
            <button
              type="button"
              onClick={() => setLendoQr(false)}
              className="mt-3 w-full py-2 text-sm font-semibold text-gray-600 hover:underline"
            >
              Voltar
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 text-center text-sm text-gray-600">
            <QrCode size={44} className="mx-auto text-indigo-600" />
            <p>Sua sessão foi encerrada. Escaneie o QR code da mesa para iniciar uma nova sessão e continuar pedindo.</p>
            {erroQr && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                {erroQr}
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                setErroQr("");
                setLendoQr(true);
              }}
              className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 text-base font-semibold text-white transition hover:bg-indigo-700"
            >
              <QrCode size={19} />
              Abrir câmera
            </button>
          </div>
        )}
      </Modal>

      <Modal
        open={historicoAberto}
        onClose={() => setHistoricoAberto(false)}
        title="Seus pedidos"
      >
        {erroHistorico ? (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {erroHistorico}
          </p>
        ) : carregandoHistorico ? (
          <p className="py-8 text-center text-sm text-gray-500">Carregando seus pedidos...</p>
        ) : pedidosCliente.length === 0 ? (
          <div className="py-8 text-center">
            <ReceiptText size={38} className="mx-auto text-gray-300" />
            <p className="mt-3 text-sm text-gray-500">Você ainda não fez pedidos nesta mesa.</p>
          </div>
        ) : (
          <div>
            <div className="max-h-[55dvh] space-y-3 overflow-y-auto">
              {pedidosCliente.map((pedido) => (
                <article key={pedido.id} className="rounded-lg border border-gray-100 p-4">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900">Pedido #{pedido.id}</h3>
                      <p className="mt-1 text-xs text-gray-400">
                        {new Date(pedido.criadoEm).toLocaleString("pt-BR", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold capitalize text-indigo-700">
                      {pedido.status}
                    </span>
                  </div>
                  <ul className="space-y-2">
                    {pedido.itens.map((item, index) => (
                      <li key={`${pedido.id}-${index}`} className="flex justify-between gap-3 text-sm text-gray-600">
                        <span>{item.quantidade}x {item.nome}</span>
                        <span className="shrink-0">
                          {formatarPreco(item.precoCentavos * item.quantidade)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex justify-between border-t border-gray-100 pt-3 text-sm">
                    <span className="font-semibold text-gray-700">Subtotal</span>
                    <span className="font-bold text-gray-900">{formatarPreco(pedido.totalCentavos)}</span>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-lg bg-indigo-50 px-4 py-3">
              <span className="font-semibold text-gray-700">Total dos pedidos</span>
              <span className="text-lg font-bold text-indigo-700">{formatarPreco(totalPedidos)}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Sessão acabou: estender ou finalizar */}
      <Modal open={estado === "expirada"} onClose={() => {}} title="Sua sessão acabou">
        <div className="flex flex-col gap-3 text-center text-sm text-gray-600">
          <Clock size={44} className="mx-auto text-indigo-600" />
          <p>O tempo da sua mesa terminou. Deseja continuar pedindo ou encerrar a conta?</p>

          <button
            type="button"
            disabled={ocupado}
            onClick={() => acao(estender)}
            className="h-12 rounded-lg bg-indigo-600 text-base font-semibold text-white transition active:bg-indigo-700 disabled:opacity-70"
          >
            Adicionar mais tempo
          </button>
          <button
            type="button"
            disabled={ocupado}
            onClick={confirmarFinalizar}
            className="h-12 rounded-lg border border-gray-300 text-base font-semibold text-gray-700 transition active:bg-gray-100 disabled:opacity-70"
          >
            Finalizar e pedir a conta
          </button>
        </div>
      </Modal>

      {/* Conta enviada ao caixa: sem ações */}
      <Modal
        open={finalizada && !avisoContaFechado}
        onClose={() => setAvisoContaFechado(true)}
        title="Conta enviada ao caixa"
      >
        <div className="flex flex-col gap-2 text-center text-sm text-gray-600">
          <CheckCircle2 size={44} className="mx-auto text-green-600" />
          <p>Sua comanda foi encerrada. Dirija-se ao caixa para realizar o pagamento.</p>
          {totalCentavos !== null && (
            <p className="text-lg font-bold text-gray-900">
              Total: {formatarPreco(totalCentavos)}
            </p>
          )}
          <p>Você pode fechar este aviso e continuar consultando o cardápio.</p>
          <button
            type="button"
            onClick={() => setAvisoContaFechado(true)}
            className="mt-3 h-11 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            OK
          </button>
        </div>
      </Modal>
    </div>
  );
};

const CardapioLayout = () => (
  <CarrinhoProvider>
    <Conteudo />
  </CarrinhoProvider>
);

export default CardapioLayout;
