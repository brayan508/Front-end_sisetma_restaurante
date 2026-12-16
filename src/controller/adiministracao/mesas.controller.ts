import { useEffect, useRef, useState, type FormEvent } from "react";
import { API } from "../../api";
import { useAviso } from "../../components/AvisoContext";
import { excluirComDependencias } from "../../utils/adiministracao/excluirComDependencias.utils";
import {
  PAGE_SIZE,
  htmlImpressaoQr,
  type Mesa,
} from "../../utils/adiministracao/mesas.utils";

export function useMesas() {
  const { avisar, confirmar } = useAviso();

  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);


  // formulário
  const [open, setOpen] = useState(false);
  const [numero, setNumero] = useState("");

  // qr code
  const [mesaSelecionada, setMesaSelecionada] = useState<Mesa | null>(null);
  const qrRef = useRef<HTMLCanvasElement>(null);

  // ---------- carregamento ----------
  async function carregar() {
    try {
      const response = await fetch(`${API}/mesas`, { credentials: "include" });
      if (response.ok) setMesas(await response.json());
    } catch (error) {
      console.error("Erro ao carregar mesas:", error);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  // ---------- paginação ----------
  const totalPages = Math.max(1, Math.ceil(mesas.length / PAGE_SIZE));
  const visiveis = mesas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  // ---------- formulário ----------
  function abrir() {
    setOpen(true);
  }

  function fechar() {
    setOpen(false);
    setNumero("");
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const n = Number(numero);
    if (!numero || !Number.isInteger(n) || n <= 0) {
      await avisar("Informe um número de mesa válido.", "Atenção");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API}/mesas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ numero: n }),
      });

      if (response.status === 201) {
        fechar();
        carregar();
      } else {
        const errorData = await response.json().catch(() => null);
        await avisar(errorData?.error ?? "Erro ao cadastrar mesa.", "Erro");
      }
    } catch (error) {
      console.error(error);
      await avisar("Não foi possível conectar ao servidor.", "Erro");
    } finally {
      setLoading(false);
    }
  }

  async function excluir() {
  if (!mesaSelecionada) return;

  const ok = await confirmar(
    `Quer excluir a Mesa ${mesaSelecionada.numero}? O QR code impresso deixará de funcionar. Se houver sessões ou pedidos vinculados, você não poderá revisar os dados que também serão apagados.`,
    { perigo: true, textoConfirmar: "Excluir" },
  );
  if (!ok) return;

  try {
    setLoading(true);
    const response = await excluirComDependencias(
      `${API}/mesas/${mesaSelecionada.id}`,
      confirmar,
    );
    if (!response) return;

    if (response.ok) {
      fecharQr();
      carregar();
    } else {
      const errorData = await response.json().catch(() => null);
      await avisar(errorData?.error ?? "Erro ao excluir mesa.", "Erro");
    }
  } catch (error) {
    console.error(error);
    await avisar("Não foi possível conectar ao servidor.", "Erro");
  } finally {
    setLoading(false);
  }
}

  // ---------- qr code ----------



  function abrirQr(mesa: Mesa) {
    setMesaSelecionada(mesa);
  }

  function fecharQr() {
    setMesaSelecionada(null);
  }

  function baixarQr() {
    const canvas = qrRef.current;
    if (!canvas || !mesaSelecionada) return;

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `qrcode-mesa-${mesaSelecionada.numero}.png`;
    link.click();
  }

  async function imprimirQr() {
    const canvas = qrRef.current;
    if (!canvas || !mesaSelecionada) return;

    const imagem = canvas.toDataURL("image/png");
    const janela = window.open("", "_blank", "width=600,height=700");
    if (!janela) {
      await avisar("Permita pop-ups para imprimir.", "Atenção");
      return;
    }

    janela.document.write(htmlImpressaoQr(mesaSelecionada.numero, imagem));
    janela.document.close();
  }

  return {
    mesas,
    visiveis,
    loading,
    paginacao: { page, setPage, totalPages },
    form: { open, abrir, fechar, salvar, numero, setNumero },
    qr: {
  mesa: mesaSelecionada,
  ref: qrRef,
  abrir: abrirQr,
  fechar: fecharQr,
  baixar: baixarQr,
  imprimir: imprimirQr,
  excluir,
},
  };
}
