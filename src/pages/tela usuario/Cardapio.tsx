import { useCallback, useEffect, useState } from "react";
import { Camera, Clock, MapPin, Plus, QrCode } from "lucide-react";
import Modal from "../../components/ModalBasico";
import LeitorQr from "../../components/LeitorQr";
import { useCarrinho } from "../../contexts/CarrinhoContext";
import { API } from "../../api";
import { useAviso } from "../../components/AvisoContext";

type Produto = {
  id: number;
  nome: string;
  descricao: string | null;
  precoCentavos: number;
};

type Categoria = {
  id: number;
  nome: string;
  produtos: Produto[];
};

// Usa o mesmo host de onde o front foi aberto (funciona no PC e no celular)
const formatarPreco = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

const Cardapio = () => {
  const { avisar } = useAviso();
  const { adicionar } = useCarrinho();

  const [nomeLoja, setNomeLoja] = useState("");
  const [numeroMesa, setNumeroMesa] = useState<number | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "erro">("loading");
  const [semSessao, setSemSessao] = useState(false);
  const [lendo, setLendo] = useState(false);

  // useCallback evita que a câmera reinicie a cada render
  const aoLerQr = useCallback(async (texto: string) => {
    try {
      const url = new URL(texto);
      // só aceita links do próprio site, no formato /cardapio/mesa/:token
      if (
        url.origin === window.location.origin &&
        url.pathname.startsWith("/cardapio/mesa/")
      ) {
        window.location.href = url.pathname;
        return;
      }
    } catch {
      // texto que não é URL
    }
    await avisar("Esse QR code não é de uma mesa deste cardápio.", "Atenção");
    setLendo(false);
  }, [avisar]);

  useEffect(() => {
    async function carregar() {
      try {
        const response = await fetch(`${API}/cardapio`, {
          credentials: "include",
        });

        if (response.status === 401) {
          setSemSessao(true);
          setStatus("erro");
          return;
        }
        if (!response.ok) {
          setStatus("erro");
          return;
        }

        const data = await response.json();
        setNomeLoja(data.estabelecimento.nome);
        setNumeroMesa(data.mesa.numero);
        setCategorias(data.categorias);
        setStatus("ok");
      } catch (error) {
        console.error("Erro ao carregar cardápio:", error);
        setStatus("erro");
      }
    }

    carregar();
  }, [avisar]);

  return (
    <div className="px-4 pb-10">
      {/* Logo e nome do estabelecimento */}
      <div className="flex flex-col items-center py-5">
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white text-3xl font-bold text-indigo-600 shadow-md">
          Logo
        </div>

        <h1 className="mt-3 max-w-full truncate text-center text-xl font-bold text-gray-900">
          {nomeLoja || "\u00A0"}
        </h1>
        {numeroMesa !== null && (
          <p className="text-sm text-gray-500">Mesa {numeroMesa}</p>
        )}
      </div>

      {/* Informações */}
      <div className="grid grid-cols-2 gap-3 rounded-xl bg-white p-4 shadow-sm">
        <div className="flex items-start gap-2">
          <Clock size={20} className="mt-0.5 shrink-0 text-gray-500" />
          <div>
            <p className="text-sm font-semibold text-green-600">Aberto agora</p>
            <p className="text-xs text-gray-500">Até às 23:59</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <MapPin size={20} className="mt-0.5 shrink-0 text-gray-500" />
          <div>
            <p className="text-sm font-semibold text-gray-900">Bairro</p>
            <p className="text-xs text-gray-500">Cidade, UF</p>
          </div>
        </div>
      </div>

      {/* Cardápio por categoria */}
      <div className="mt-6 space-y-6">
        {status === "loading" && (
          <p className="text-center text-sm text-gray-500">Carregando...</p>
        )}

        {status === "erro" && !semSessao && (
          <p className="text-center text-sm text-gray-500">
            Não foi possível carregar o cardápio. Tente novamente.
          </p>
        )}

        {status === "ok" && categorias.length === 0 && (
          <p className="text-center text-sm text-gray-500">
            Nenhum produto disponível no momento.
          </p>
        )}

        {categorias.map((categoria) => (
          <section key={categoria.id}>
            <h2 className="mb-2 text-lg font-bold text-gray-900">
              {categoria.nome}
            </h2>

            <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {categoria.produtos.map((produto) => (
                <article
                  key={produto.id}
                  className="w-40 shrink-0 snap-start overflow-hidden rounded-xl bg-white shadow-sm"
                >
                  {/* Espaço da foto (ainda não temos upload de imagem) */}
                  <div className="h-24 bg-gray-200" />

                  <div className="p-3">
                    <h3 className="line-clamp-2 text-sm font-semibold text-gray-900">
                      {produto.nome}
                    </h3>
                    {produto.descricao && (
                      <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">
                        {produto.descricao}
                      </p>
                    )}

                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-sm font-bold text-indigo-600">
                        {formatarPreco(produto.precoCentavos)}
                      </p>
                      <button
                        type="button"
                        aria-label={`Adicionar ${produto.nome}`}
                        onClick={() =>
                          adicionar({
                            id: produto.id,
                            nome: produto.nome,
                            precoCentavos: produto.precoCentavos,
                          })
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white active:bg-indigo-700"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Sem sessão: pede para escanear o QR code */}
      <Modal open={semSessao} onClose={() => {}} title="Escaneie o QR code">
        <div className="text-center text-sm text-gray-600">
          {lendo ? (
            <>
              <LeitorQr onLido={aoLerQr} />
              <button
                type="button"
                onClick={() => setLendo(false)}
                className="mt-3 font-semibold text-gray-600 hover:underline"
              >
                Cancelar
              </button>
            </>
          ) : (
            <>
              <QrCode size={48} className="mx-auto mb-3 text-indigo-600" />
              <p>
                Para ver o cardápio e fazer pedidos, escaneie o QR code da sua
                mesa.
              </p>
              <button
                type="button"
                onClick={() => setLendo(true)}
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 text-base font-semibold text-white transition active:bg-indigo-700"
              >
                <Camera size={20} />
                Abrir câmera
              </button>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default Cardapio;
