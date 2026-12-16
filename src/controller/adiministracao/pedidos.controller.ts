import { useCallback, useEffect, useState } from "react";
import {
  INTERVALO_ATUALIZACAO_MS,
  type Pedido,
} from "../../utils/adiministracao/pedidos.utils";
import { API } from "../../api";
import { useAviso } from "../../components/AvisoContext";
import { excluirComDependencias } from "../../utils/adiministracao/excluirComDependencias.utils";

export function usePedidos() {
  const { confirmar } = useAviso();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [encerrandoId, setEncerrandoId] = useState<number | null>(null);
  const [excluindoId, setExcluindoId] = useState<number | null>(null);

  // ---------- carregamento ----------
  const carregarPedidos = useCallback(async () => {
    setErro("");
    try {
      const response = await fetch(`${API}/pedidos`, {
        credentials: "include",
      });
      if (!response.ok)
        throw new Error("Não foi possível carregar os pedidos.");
      setPedidos(await response.json());
    } catch (error) {
      setErro(
        error instanceof Error ? error.message : "Erro ao carregar os pedidos.",
      );
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarPedidos();
    const intervalo = window.setInterval(
      carregarPedidos,
      INTERVALO_ATUALIZACAO_MS,
    );
    return () => window.clearInterval(intervalo);
  }, [carregarPedidos]);

  // ---------- encerrar ----------
  async function encerrarPedido(pedidoId: number) {
    setEncerrandoId(pedidoId);
    setErro("");
    try {
      const response = await fetch(`${API}/pedidos/${pedidoId}/encerrar`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        const resultado = await response.json().catch(() => null);
        throw new Error(
          resultado?.error ?? "Não foi possível encerrar o pedido.",
        );
      }
      setPedidos((atuais) =>
        atuais.map((pedido) =>
          pedido.id === pedidoId ? { ...pedido, status: "entregue" } : pedido,
        ),
      );
    } catch (error) {
      setErro(
        error instanceof Error ? error.message : "Erro ao encerrar o pedido.",
      );
    } finally {
      setEncerrandoId(null);
    }
  }

  async function excluirPedido(pedido: Pedido) {
    const confirmou = await confirmar(
      `Excluir o pedido #${pedido.id}? Se houver itens vinculados, você poderá revisar os dados que também serão apagados.`,
      { perigo: true, textoConfirmar: "Excluir pedido" },
    );
    if (!confirmou) return;

    setExcluindoId(pedido.id);
    setErro("");
    try {
      const response = await excluirComDependencias(
        `${API}/pedidos/${pedido.id}`,
        confirmar,
      );
      if (!response) return;
      if (!response.ok) {
        const resultado = await response.json().catch(() => null);
        throw new Error(resultado?.error ?? "Não foi possível excluir o pedido.");
      }
      setPedidos((atuais) => atuais.filter((atual) => atual.id !== pedido.id));
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao excluir o pedido.");
    } finally {
      setExcluindoId(null);
    }
  }

  // ---------- derivados ----------
  const pedidosAbertos = pedidos.filter((p) => p.status !== "entregue");
  const pendentes = pedidosAbertos.filter(
    (p) => p.status === "pendente",
  ).length;

  return {
    pedidosAbertos,
    pendentes,
    carregando,
    erro,
    encerrandoId,
    excluindoId,
    carregarPedidos,
    encerrarPedido,
    excluirPedido,
  };
}
