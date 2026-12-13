import { useEffect, useRef, useState, type FormEvent } from "react";
import { Armchair, Plus, Download, Printer, QrCode } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import CardsBasico from "../../components/CardsBasico";
import Modal from "../../components/ModalBasico";
import Paginacao from "../../components/Paginacao";

type Mesa = {
  id: number;
  numero: number;
  token: string;
};

const PAGE_SIZE = 5;

const inputClass =
  "h-11 w-full rounded-lg border border-gray-300 px-3 text-base outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20";
const labelClass = "mb-1.5 text-sm font-semibold text-gray-700";

const Mesas = () => {
  const [open, setOpen] = useState(false);
  const [numero, setNumero] = useState("");
  const [loading, setLoading] = useState(false);

  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [page, setPage] = useState(1);

  const [mesaSelecionada, setMesaSelecionada] = useState<Mesa | null>(null);
  const qrRef = useRef<HTMLCanvasElement>(null);

  async function carregarMesas() {
    try {
      const response = await fetch("http://localhost:3000/api/mesas", {
        credentials: "include",
      });
      if (response.ok) {
        setMesas(await response.json());
      }
    } catch (error) {
      console.error("Erro ao carregar mesas:", error);
    }
  }

  useEffect(() => {
    carregarMesas();
  }, []);

  const totalPages = Math.max(1, Math.ceil(mesas.length / PAGE_SIZE));
  const visiveis = mesas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function closeModal() {
    setOpen(false);
    setNumero("");
  }

  // Endereço que o QR abre quando o cliente escaneia.
  // Ajuste para a rota real do cardápio público.
  function urlDaMesa(mesa: Mesa) {
    const hostLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);
    const origemPublica = hostLocal
      ? `${window.location.protocol}//192.168.1.3:5173`
      : window.location.origin;

    return `${origemPublica}/cardapio/mesa/${encodeURIComponent(mesa.token)}`;
  }
//trocar o gerador de qr
//${window.location.origin}
  function baixarQr() {
    const canvas = qrRef.current;
    if (!canvas || !mesaSelecionada) return;

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `qrcode-mesa-${mesaSelecionada.numero}.png`;
    link.click();
  }

  function imprimirQr() {
    const canvas = qrRef.current;
    if (!canvas || !mesaSelecionada) return;

    const imagem = canvas.toDataURL("image/png");
    const janela = window.open("", "_blank", "width=600,height=700");
    if (!janela) {
      alert("Permita pop-ups para imprimir.");
      return;
    }

    janela.document.write(`
  <html>
    <head>
      <title>Mesa ${mesaSelecionada.numero}</title>
      <style>
        body { font-family: sans-serif; text-align: center; margin: 40px; }
        h1 { font-size: 36px; margin-bottom: 8px; }
        p { color: #555; margin-top: 0; }
        img { width: 320px; height: 320px; }
      </style>
    </head>
    <body>
      <h1>Mesa ${mesaSelecionada.numero}</h1>
      <p>Escaneie para ver o cardápio</p>
      <img id="qr" src="${imagem}" />
      <script>
        const img = document.getElementById("qr");
        const imprimir = () => { window.print(); window.close(); };
        if (img.complete) imprimir();
        else img.onload = imprimir;
      <\/script>
    </body>
  </html>
`);
    janela.document.close();
  }

  async function adicionarMesa(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const n = Number(numero);
    if (!numero || !Number.isInteger(n) || n <= 0) {
      alert("Informe um número de mesa válido.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://localhost:3000/api/mesas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ numero: n }),
      });

      if (response.status === 201) {
        closeModal();
        carregarMesas();
      } else {
        const errorData = await response.json().catch(() => null);
        alert(errorData?.error ?? "Erro ao cadastrar mesa.");
      }
    } catch (error) {
      console.error(error);
      alert("Não foi possível conectar ao servidor.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Mesas</h1>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-11 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 active:bg-indigo-800"
        >
          <Plus size={18} />
          Adicionar mesa
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CardsBasico
          title="Mesas cadastradas"
          value={mesas.length}
          icon={Armchair}
        />
      </div>

      {/* Modal: adicionar mesa */}
      <Modal open={open} onClose={closeModal} title="Adicionar mesa">
        <form onSubmit={adicionarMesa} className="flex flex-col gap-3">
          <div className="flex flex-col">
            <label htmlFor="mesa-numero" className={labelClass}>
              Número da mesa
            </label>
            <input
              id="mesa-numero"
              type="number"
              inputMode="numeric"
              min={1}
              placeholder="Ex.: 1"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeModal}
              className="h-11 rounded-lg px-4 text-sm font-semibold text-gray-700 hover:bg-gray-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="h-11 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Adicionando..." : "Adicionar"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: QR code da mesa */}
      <Modal
        open={mesaSelecionada !== null}
        onClose={() => setMesaSelecionada(null)}
        title={mesaSelecionada ? `Mesa ${mesaSelecionada.numero}` : ""}
      >
        {mesaSelecionada && (
          <div className="flex flex-col items-center gap-4">
            <QRCodeCanvas
              ref={qrRef}
              value={urlDaMesa(mesaSelecionada)}
              size={1024}
              marginSize={2}
              style={{ width: 256, height: 256 }}
            />

            <p className="text-center text-sm text-gray-500">
              O cliente escaneia este código para abrir o cardápio da mesa.
            </p>

            <div className="flex w-full flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={baixarQr}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Download size={18} />
                Baixar imagem
              </button>
              <button
                type="button"
                onClick={imprimirQr}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                <Printer size={18} />
                Imprimir
              </button>
            </div>
          </div>
        )}
      </Modal>

      <div className="mt-6 rounded-xl bg-white shadow-sm">
        {visiveis.length === 0 ? (
          <p className="p-6 text-center text-sm text-gray-500">
            Nenhuma mesa cadastrada.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {visiveis.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => setMesaSelecionada(m)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-gray-50"
                >
                  <span className="font-semibold text-gray-900">
                    Mesa {m.numero}
                  </span>
                  <QrCode size={20} className="text-gray-400" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Paginacao page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
};

export default Mesas;
