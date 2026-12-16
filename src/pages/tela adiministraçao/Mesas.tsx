import { Armchair, Plus, Download, Printer, QrCode, Trash2  } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import CardsBasico from "../../components/CardsBasico";
import Modal from "../../components/ModalBasico";
import Paginacao from "../../components/Paginacao";
import { useMesas } from "../../controller/adiministracao/mesas.controller";
import { urlDaMesa } from "../../utils/adiministracao/mesas.utils";


const inputClass =
  "h-11 w-full rounded-lg border border-gray-300 px-3 text-base outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20";
const labelClass = "mb-1.5 text-sm font-semibold text-gray-700";

const Mesas = () => {
  const { mesas, visiveis, loading, paginacao, form, qr } = useMesas();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Mesas</h1>

        <button
          type="button"
          onClick={form.abrir}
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
      <Modal open={form.open} onClose={form.fechar} title="Adicionar mesa">
        <form onSubmit={form.salvar} className="flex flex-col gap-3">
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
              value={form.numero}
              onChange={(e) => form.setNumero(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={form.fechar}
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
        open={qr.mesa !== null}
        onClose={qr.fechar}
        title={qr.mesa ? `Mesa ${qr.mesa.numero}` : ""}
      >
        {qr.mesa && (
          <div className="flex flex-col items-center gap-4">
            <QRCodeCanvas
              ref={qr.ref}
              value={urlDaMesa(qr.mesa)}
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
                onClick={qr.baixar}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Download size={18} />
                Baixar imagem
              </button>
              <button
                type="button"
                onClick={qr.imprimir}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                <Printer size={18} />
                Imprimir
              </button>
            </div>
            <button
  type="button"
  onClick={qr.excluir}
  disabled={loading}
  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-70"
>
  <Trash2 size={18} />
  Excluir mesa
</button>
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
                  onClick={() => qr.abrir(m)}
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

      <Paginacao
        page={paginacao.page}
        totalPages={paginacao.totalPages}
        onChange={paginacao.setPage}
      />
    </div>
  );
};

export default Mesas;
