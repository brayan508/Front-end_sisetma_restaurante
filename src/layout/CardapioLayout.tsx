import { useState } from "react";
import { Outlet } from "react-router";
import { CheckCircle2, Clock, ShoppingCart } from "lucide-react";
import { useHeaderVisible } from "../hooks/useScrollDirection";
import { useSessaoMesa } from "../hooks/useSessaoMesa";
import { CarrinhoProvider, useCarrinho } from "../contexts/CarrinhoContext";
import CarrinhoModal from "../components/CarrinhoModal";
import Modal from "../components/ModalBasico";

const formatarPreco = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const Conteudo = () => {
  const visible = useHeaderVisible();
  const { quantidadeTotal } = useCarrinho();
  const { estado, totalCentavos, estender, finalizar, atualizar } = useSessaoMesa();
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  async function acao(fn: () => Promise<void>) {
    if (ocupado) return;
    setOcupado(true);
    try {
      await fn();
    } catch {
      alert("Não foi possível conectar ao servidor.");
    } finally {
      setOcupado(false);
    }
  }

  function confirmarFinalizar() {
    if (window.confirm("Finalizar a conta? Depois disso não será possível fazer novos pedidos.")) {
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

            <button
              type="button"
              onClick={() => setCarrinhoAberto(true)}
              disabled={finalizada}
              aria-label="Abrir carrinho"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition active:bg-gray-100 disabled:opacity-40"
            >
              <ShoppingCart size={22} />
              {quantidadeTotal > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-xs font-bold text-white">
                  {quantidadeTotal}
                </span>
              )}
            </button>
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
      <Modal open={finalizada} onClose={() => {}} title="Conta enviada ao caixa">
        <div className="flex flex-col gap-2 text-center text-sm text-gray-600">
          <CheckCircle2 size={44} className="mx-auto text-green-600" />
          <p>Seu pedido de conta foi enviado. Dirija-se ao caixa para pagar.</p>
          {totalCentavos !== null && (
            <p className="text-lg font-bold text-gray-900">
              Total: {formatarPreco(totalCentavos)}
            </p>
          )}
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