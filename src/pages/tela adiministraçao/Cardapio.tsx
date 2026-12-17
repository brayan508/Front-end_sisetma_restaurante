import { UtensilsCrossed, Layers, Plus, Trash2, Pencil } from "lucide-react";
import CardsBasico from "../../components/CardsBasico";
import Modal from "../../components/ModalBasico";
import Paginacao from "../../components/Paginacao";
import { useProdutosECategorias } from "../../controller/adiministracao/cardapio.controller";
import { formatarPreco } from "../../utils/adiministracao/produtos.utils";
import { urlImagem } from "../../utils/adiministracao/configuracoes.utils";

const inputClass =
  "h-11 w-full rounded-lg border border-gray-300 px-3 text-base outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20";
const labelClass = "mb-1.5 text-sm font-semibold text-gray-700";

const ProdutosEcategorias = () => {
  const {
    aba,
    trocarAba,
    loading,
    categorias,
    ativos,
    paginacao,
    produtosVisiveis,
    categoriasVisiveis,
    produto,
    categoria,
  } = useProdutosECategorias();

  const { form } = produto;

  const abaClass = (ativa: boolean) =>
    `h-11 px-4 text-sm font-semibold border-b-2 transition ${
      ativa
        ? "border-indigo-600 text-indigo-600"
        : "border-transparent text-gray-500 hover:text-gray-700"
    }`;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Cardápio</h1>

        <button
          type="button"
          onClick={aba === "produtos" ? produto.abrirNovo : categoria.abrirNova}
          className="flex h-11 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 active:bg-indigo-800"
        >
          <Plus size={18} />
          {aba === "produtos" ? "Adicionar produto" : "Adicionar categoria"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CardsBasico
          title="Produtos ativos"
          value={ativos}
          icon={UtensilsCrossed}
        />
        <CardsBasico
          title="Categorias cadastradas"
          value={categorias.length}
          icon={Layers}
        />
      </div>

      {/* Abas */}
      <div className="mt-6 flex border-b border-gray-200" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={aba === "produtos"}
          onClick={() => trocarAba("produtos")}
          className={abaClass(aba === "produtos")}
        >
          Produtos
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={aba === "categorias"}
          onClick={() => trocarAba("categorias")}
          className={abaClass(aba === "categorias")}
        >
          Categorias
        </button>
      </div>

      {/* Lista da aba ativa */}
      <div className="rounded-b-xl bg-white shadow-sm">
        {aba === "produtos" ? (
          produtosVisiveis.length === 0 ? (
            <p className="p-6 text-center text-sm text-gray-500">
              Nenhum produto cadastrado.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {produtosVisiveis.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-3 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-gray-900">
                      {p.nome}
                    </p>
                    <p className="truncate text-sm text-gray-500">
                      {p.categoriaNome}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-gray-900">
                    {formatarPreco(p.precoCentavos)}
                  </span>
                  <button
                    type="button"
                    onClick={() => produto.abrirEdicao(p)}
                    aria-label={`Editar ${p.nome}`}
                    className="shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-indigo-600"
                  >
                    <Pencil size={18} />
                  </button>
                </li>
              ))}
            </ul>
          )
        ) : categoriasVisiveis.length === 0 ? (
          <p className="p-6 text-center text-sm text-gray-500">
            Nenhuma categoria cadastrada.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {categoriasVisiveis.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between gap-3 p-4"
              >
                <span className="min-w-0 flex-1 truncate font-semibold text-gray-900">
                  {c.nome}
                </span>
                <button
                  type="button"
                  onClick={() => categoria.abrirEdicao(c)}
                  aria-label={`Editar ${c.nome}`}
                  className="shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-indigo-600"
                >
                  <Pencil size={18} />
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

      {/* Modal: produto */}
      <Modal
        open={produto.open}
        onClose={produto.fechar}
        title={produto.editando ? "Editar produto" : "Adicionar produto"}
      >
        {categorias.length === 0 ? (
          <div className="text-center text-sm text-gray-600">
            <p>Você precisa cadastrar uma categoria antes de criar produtos.</p>
            <button
              type="button"
              onClick={() => {
                produto.fechar();
                trocarAba("categorias");
                categoria.abrirNova();
              }}
              className="mt-3 font-semibold text-indigo-600 hover:underline"
            >
              Adicionar categoria agora
            </button>
          </div>
        ) : (
          <form onSubmit={produto.salvar} className="flex flex-col gap-3">
            <div className="flex flex-col">
              <label htmlFor="prod-nome" className={labelClass}>
                Nome
              </label>
              <input
                id="prod-nome"
                type="text"
                placeholder="Ex.: X-Burger"
                maxLength={100}
                value={form.nome}
                onChange={(e) => form.setNome(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="prod-categoria" className={labelClass}>
                Categoria
              </label>
              <select
                id="prod-categoria"
                value={form.categoriaId}
                onChange={(e) => form.setCategoriaId(e.target.value)}
                className={inputClass}
              >
                <option value="" disabled>
                  Selecione a categoria
                </option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col">
              <label htmlFor="prod-preco" className={labelClass}>
                Preço (R$)
              </label>
              <input
                id="prod-preco"
                type="text"
                inputMode="decimal"
                placeholder="12,90"
                value={form.preco}
                onChange={(e) => form.setPreco(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="prod-descricao" className={labelClass}>
                Descrição (opcional)
              </label>
              <textarea
                id="prod-descricao"
                rows={3}
                maxLength={300}
                placeholder="Ingredientes, tamanho..."
                value={form.descricao}
                onChange={(e) => form.setDescricao(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base transition outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="prod-imagem" className={labelClass}>
                Foto do produto (opcional)
              </label>
              {form.imagem ? (
                <p className="text-sm text-gray-600">{form.imagem.name}</p>
              ) : produto.editando?.imagemUrl ? (
                <img
                  src={urlImagem(produto.editando.imagemUrl) ?? undefined}
                  alt={`Foto de ${produto.editando.nome}`}
                  className="h-24 w-32 rounded-lg object-cover"
                />
              ) : null}
              <input
                id="prod-imagem"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={form.setImagem}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
              />
              <p className="text-xs text-gray-500">JPG, PNG ou WebP, até 2 MB.</p>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2">
              {produto.editando ? (
                <button
                  type="button"
                  onClick={produto.excluir}
                  disabled={loading}
                  className="flex h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <Trash2 size={18} /> Excluir
                </button>
              ) : (
                <span />
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={produto.fechar}
                  className="h-11 rounded-lg px-4 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="h-11 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading
                    ? "Salvando..."
                    : produto.editando
                      ? "Salvar"
                      : "Adicionar"}
                </button>
              </div>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal: categoria */}
      <Modal
        open={categoria.open}
        onClose={categoria.fechar}
        title={categoria.editando ? "Editar categoria" : "Adicionar categoria"}
      >
        <form onSubmit={categoria.salvar} className="flex flex-col gap-3">
          <div className="flex flex-col">
            <label htmlFor="cat-nome" className={labelClass}>
              Nome da categoria
            </label>
            <input
              id="cat-nome"
              type="text"
              placeholder="Ex.: Bebidas"
              maxLength={50}
              value={categoria.nome}
              onChange={(e) => categoria.setNome(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            {categoria.editando ? (
              <button
                type="button"
                onClick={categoria.excluir}
                disabled={loading}
                className="flex h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-70"
              >
                <Trash2 size={18} /> Excluir
              </button>
            ) : (
              <span />
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={categoria.fechar}
                className="h-11 rounded-lg px-4 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-11 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading
                  ? "Salvando..."
                  : categoria.editando
                    ? "Salvar"
                    : "Adicionar"}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProdutosEcategorias;
