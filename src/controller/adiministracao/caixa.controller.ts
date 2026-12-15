import { useCallback, useEffect, useState } from "react";
import { API } from "../../api";
import {
  INTERVALO_ATUALIZACAO_MS,
  pedidosDaConta,
  type Conta,
  type Pedido,
} from "../../utils/adiministracao/caixa.utils";

export function useCaixa() {
  const [contas, setContas] = useState<Conta[]>([]);
  const [contaSelecionada, setContaSelecionada] = useState<Conta | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [carregandoContas, setCarregandoContas] = useState(true);
  const [carregandoPedidos, setCarregandoPedidos] = useState(false);
  const [encerrando, setEncerrando] = useState(false);
  const [erro, setErro] = useState("");

  // ---------- contas ----------
  const carregarContas = useCallback(async () => {
    setErro("");
    try {
      const response = await fetch(`${API}/caixa`, { credentials: "include" });
      if (!response.ok) throw new Error("Não foi possível carregar as contas.");
      const contasCarregadas: Conta[] = await response.json();
      setContas(contasCarregadas);
      setContaSelecionada((atual) =>
        atual
          ? (contasCarregadas.find(
              (conta) => conta.sessaoId === atual.sessaoId,
            ) ?? null)
          : null,
      );
    } catch (error) {
      setErro(
        error instanceof Error ? error.message : "Erro ao carregar as contas.",
      );
    } finally {
      setCarregandoContas(false);
    }
  }, []);

  useEffect(() => {
    carregarContas();
    const intervalo = window.setInterval(
      carregarContas,
      INTERVALO_ATUALIZACAO_MS,
    );
    return () => window.clearInterval(intervalo);
  }, [carregarContas]);

  // ---------- conta selecionada ----------
  async function abrirConta(conta: Conta) {
    setContaSelecionada(conta);
    setPedidos([]);
    setErro("");
    setCarregandoPedidos(true);
    try {
      const response = await fetch(`${API}/pedidos`, {
        credentials: "include",
      });
      if (!response.ok)
        throw new Error("Não foi possível carregar os pedidos desta conta.");
      const todosPedidos: Pedido[] = await response.json();
      setPedidos(pedidosDaConta(todosPedidos, conta));
    } catch (error) {
      setErro(
        error instanceof Error ? error.message : "Erro ao carregar os pedidos.",
      );
    } finally {
      setCarregandoPedidos(false);
    }
  }

  function fecharConta() {
    setContaSelecionada(null);
  }

  async function encerrarConta() {
    if (!contaSelecionada) return;
    setEncerrando(true);
    setErro("");
    try {
      const response = await fetch(
        `${API}/caixa/${contaSelecionada.sessaoId}/encerrar`,
        {
          method: "POST",
          credentials: "include",
        },
      );
      if (!response.ok) {
        const resultado = await response.json().catch(() => null);
        throw new Error(
          resultado?.error ?? "Não foi possível encerrar esta conta.",
        );
      }
      setContas((atuais) =>
        atuais.filter((conta) => conta.sessaoId !== contaSelecionada.sessaoId),
      );
      setContaSelecionada(null);
    } catch (error) {
      setErro(
        error instanceof Error ? error.message : "Erro ao encerrar a conta.",
      );
    } finally {
      setEncerrando(false);
    }
  }

  // ---------- derivados ----------
  const totalEmAberto = contas.reduce(
    (soma, conta) => soma + conta.totalCentavos,
    0,
  );

  return {
    contas,
    totalEmAberto,
    carregandoContas,
    erro,
    carregarContas,
    conta: {
      selecionada: contaSelecionada,
      pedidos,
      carregandoPedidos,
      encerrando,
      abrir: abrirConta,
      fechar: fecharConta,
      encerrar: encerrarConta,
    },
  };
}
