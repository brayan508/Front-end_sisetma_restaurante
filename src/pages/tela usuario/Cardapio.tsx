
import { Camera, Clock, MapPin, Plus, QrCode } from "lucide-react";
import Modal from "../../components/ModalBasico";
import LeitorQr from "../../components/LeitorQr";
import { useCardapio } from "../../controller/cliente/cardapioCliente.controller";
import { formatarPreco } from "../../utils/cliente/cardapio.utils";
import { urlImagem } from "../../utils/adiministracao/configuracoes.utils";

const Cardapio = () => {
  const {
    nomeLoja,
    fotoPerfilUrl,
    fotoCapaUrl,
    cidade,
    estado,
    horarioAbertura,
    horarioFechamento,
    abertoAgora,
    numeroMesa,
    categorias,
    status,
    semSessao,
    adicionar,
    qr,
  } = useCardapio();

  const capa = urlImagem(fotoCapaUrl);
  const fotoPerfil = urlImagem(fotoPerfilUrl);
  const localizacao = [cidade, estado].filter(Boolean).join(", ") || "Localização não informada";
  const horario = horarioAbertura && horarioFechamento
    ? horarioAbertura === horarioFechamento
      ? "24 horas"
      : `Das ${horarioAbertura} às ${horarioFechamento}`
    : "Horário não informado";

  return (
    <div className="px-4 pb-10">

      {/* Capa, foto de perfil e nome do estabelecimento */}
      <div className="pb-1">

        {/* Foto de capa */}
        <div className="relative -mx-4 h-36 w-[calc(100%+2rem)] overflow-hidden bg-gradient-to-br from-indigo-100 to-slate-200">
          {capa && (
            <img
              src={capa}
              alt={`Capa de ${nomeLoja}`}
              className="h-full w-full object-cover"
            />
          )}
        </div>

        {/* Foto de perfil sobreposta à capa */}
        <div className="relative z-10 -mt-11 mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-white text-3xl font-bold text-indigo-600 shadow-md">
          {fotoPerfil ? (
            <img
              src={fotoPerfil}
              alt={`Foto de ${nomeLoja}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>
              {nomeLoja.trim().charAt(0).toUpperCase() || "Logo"}
            </span>
          )}
        </div>

        {/* Nome e mesa */}
        <div className="mt-1 text-center">
          <h1 className="max-w-full truncate text-xl font-bold text-gray-900">
            {nomeLoja || "\u00A0"}
          </h1>

          {numeroMesa !== null && (
            <p className="text-sm text-gray-500">
              Mesa {numeroMesa}
            </p>
          )}
        </div>
      </div>

      {/* Informações de funcionamento e localização */}
      <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-white p-3 shadow-sm">

        {/* Horário */}
        <div className="flex items-start gap-2">
          <Clock size={20} className="mt-0.5 shrink-0 text-gray-500" />

          <div>
            <p className={`text-sm font-semibold ${abertoAgora === null ? "text-gray-700" : abertoAgora ? "text-green-600" : "text-red-600"}`}>
              {abertoAgora === null ? "Horário" : abertoAgora ? "Aberto agora" : "Fechado agora"}
            </p>
            <p className="text-xs text-gray-500">
              {horario}
            </p>
          </div>
        </div>

        {/* Localização */}
        <div className="flex items-start gap-2">
          <MapPin size={20} className="mt-0.5 shrink-0 text-gray-500" />

          <div>
            <p className="text-sm font-semibold text-gray-900">
              Localização
            </p>
            <p className="text-xs text-gray-500">
              {localizacao}
            </p>
          </div>
        </div>

      </div>

      {/* Cardápio por categoria */}
      <div className="mt-6 space-y-6">

        {status === "loading" && (
          <p className="text-center text-sm text-gray-500">
            Carregando...
          </p>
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

                  <div className="h-24 bg-gray-200">
                    {produto.imagemUrl && (
                      <img
                        src={urlImagem(produto.imagemUrl) ?? undefined}
                        alt={produto.nome}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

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
      <Modal
        open={semSessao}
        onClose={() => {}}
        title="Escaneie o QR code"
      >
        <div className="text-center text-sm text-gray-600">

          {qr.lendo ? (
            <>
              <LeitorQr onLido={qr.aoLer} />

              <button
                type="button"
                onClick={qr.cancelar}
                className="mt-3 font-semibold text-gray-600 hover:underline"
              >
                Cancelar
              </button>
            </>
          ) : (
            <>
              <QrCode
                size={48}
                className="mx-auto mb-3 text-indigo-600"
              />

              <p>
                Para ver o cardápio e fazer pedidos, escaneie o QR code da sua
                mesa.
              </p>

              <button
                type="button"
                onClick={qr.iniciar}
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
