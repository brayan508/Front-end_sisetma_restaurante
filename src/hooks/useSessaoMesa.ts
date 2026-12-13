import { useCallback, useEffect, useRef, useState } from "react";

const API = `http://${window.location.hostname}:3000/api`;

export type EstadoSessao =
  | "carregando"
  | "ativa"
  | "expirada"
  | "finalizada"
  | "sem-sessao";

export function useSessaoMesa() {
  const [estado, setEstado] = useState<EstadoSessao>("carregando");
  const [totalCentavos, setTotalCentavos] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const agendar = useCallback((restanteSeg: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setEstado("expirada"), restanteSeg * 1000);
  }, []);

  const atualizar = useCallback(async () => {
    try {
      const r = await fetch(`${API}/sessao`, { credentials: "include" });
      if (!r.ok) {
        setEstado("sem-sessao");
        return;
      }
      const d = await r.json();
      setEstado(d.estado);
      if (d.estado === "ativa") agendar(d.restanteSeg);
      if (d.estado === "finalizada") setTotalCentavos(d.totalCentavos);
    } catch (error) {
      console.error("Erro ao ler sessão:", error);
    }
  }, [agendar]);

  const estender = useCallback(async () => {
    const r = await fetch(`${API}/sessao/estender`, {
      method: "POST",
      credentials: "include",
    });
    if (!r.ok) {
      await atualizar();
      return;
    }
    const d = await r.json();
    setEstado("ativa");
    agendar(d.restanteSeg);
  }, [agendar, atualizar]);

  const finalizar = useCallback(async () => {
    const r = await fetch(`${API}/sessao/finalizar`, {
      method: "POST",
      credentials: "include",
    });
    if (!r.ok) {
      await atualizar();
      return;
    }
    const d = await r.json();
    window.clearTimeout(timer.current);
    setTotalCentavos(d.totalCentavos);
    setEstado("finalizada");
  }, [atualizar]);

  useEffect(() => {
    atualizar();

    // Celulares pausam timers com a tela apagada: reconfere ao voltar
    const aoVoltar = () => {
      if (document.visibilityState === "visible") atualizar();
    };
    document.addEventListener("visibilitychange", aoVoltar);

    return () => {
      window.clearTimeout(timer.current);
      document.removeEventListener("visibilitychange", aoVoltar);
    };
  }, [atualizar]);

  return { estado, totalCentavos, estender, finalizar, atualizar };
}