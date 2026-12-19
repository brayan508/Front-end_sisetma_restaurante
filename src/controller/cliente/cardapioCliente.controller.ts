import { useCallback, useEffect, useState } from "react";
import { API } from "../../api";
import { useAviso } from "../../components/AvisoContext";
import { useCarrinho } from "../../contexts/CarrinhoContext";
import { caminhoDaMesa, estabelecimentoAbertoAgora, type Categoria, type StatusCardapio } from "../../utils/cliente/cardapio.utils";


export function useCardapio() {
  const { avisar } = useAviso();
  const { adicionar } = useCarrinho();

  const [nomeLoja, setNomeLoja] = useState("");
  const [fotoPerfilUrl, setFotoPerfilUrl] = useState<string | null>(null);
  const [fotoCapaUrl, setFotoCapaUrl] = useState<string | null>(null);
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [horarioAbertura, setHorarioAbertura] = useState("");
  const [horarioFechamento, setHorarioFechamento] = useState("");
  const [minutoAtual, setMinutoAtual] = useState(() => Date.now());
  const [numeroMesa, setNumeroMesa] = useState<number | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [status, setStatus] = useState<StatusCardapio>("loading");
  const [semSessao, setSemSessao] = useState(false);
  const [lendo, setLendo] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setMinutoAtual(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // ---------- carregamento ----------
  useEffect(() => {
    async function carregar() {
      try {
        const response = await fetch(`${API}/cardapio`, {
          credentials: "include",
        });

        if (response.status === 401) {
          sessionStorage.removeItem("novaComandaIniciada");
          setSemSessao(true);
          setStatus("erro");
          return;
        }
        if (!response.ok) {
          sessionStorage.removeItem("novaComandaIniciada");
          setStatus("erro");
          return;
        }

        const data = await response.json();
        if (sessionStorage.getItem("novaComandaIniciada") === "1") {
          sessionStorage.removeItem("novaComandaIniciada");
          void avisar(
            "Uma nova comanda foi iniciada para esta mesa. Você já pode fazer seus pedidos.",
            "Nova comanda",
          );
        }
        setNomeLoja(data.estabelecimento.nome);
        setFotoPerfilUrl(data.estabelecimento.fotoPerfilUrl ?? null);
        setFotoCapaUrl(data.estabelecimento.fotoCapaUrl ?? null);
        setCidade(data.estabelecimento.cidade ?? "");
        setEstado(data.estabelecimento.estado ?? "");
        setHorarioAbertura(data.estabelecimento.horarioAbertura ?? "");
        setHorarioFechamento(data.estabelecimento.horarioFechamento ?? "");
        setNumeroMesa(data.mesa.numero);
        setCategorias(data.categorias);
        setStatus("ok");
      } catch (error) {
        sessionStorage.removeItem("novaComandaIniciada");
        console.error("Erro ao carregar cardápio:", error);
        setStatus("erro");
      }
    }

    carregar();
  }, [avisar]);

  // ---------- leitura de QR ----------
  // useCallback evita que a câmera reinicie a cada render
  const aoLerQr = useCallback(
    async (texto: string) => {
      const caminho = caminhoDaMesa(texto);
      if (caminho) {
        window.location.href = caminho;
        return;
      }
      await avisar("Esse QR code não é de uma mesa deste cardápio.", "Atenção");
      setLendo(false);
    },
    [avisar],
  );

  return {
    nomeLoja,
    fotoPerfilUrl,
    fotoCapaUrl,
    cidade,
    estado,
    horarioAbertura,
    horarioFechamento,
    abertoAgora: estabelecimentoAbertoAgora(
      horarioAbertura,
      horarioFechamento,
      new Date(minutoAtual),
    ),
    numeroMesa,
    categorias,
    status,
    semSessao,
    adicionar,
    qr: {
      lendo,
      iniciar: () => setLendo(true),
      cancelar: () => setLendo(false),
      aoLer: aoLerQr,
    },
  };
}
