import { useCallback, useEffect, useState } from "react";
import {
  INTERVALO_ATUALIZACAO_MS,
  type Pedido,
} from "../../utils/adiministracao/pedidos.utils";
import { API } from "../../api";

export function usePedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [encerrandoId, setEncerrandoId] = useState<number | null>(null);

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
    carregarPedidos,
    encerrarPedido,
  };
}
