import { useEffect, useState, type FormEvent } from "react";
import { UtensilsCrossed, Layers, Plus } from "lucide-react";
import CardsBasico from "../../components/CardsBasico";
import Modal from "../../components/ModalBasico";
import Paginacao from "../../components/Paginacao";

type Categoria = { id: number; nome: string };

type Produto = {
  id: number;
  nome: string;
  descricao: string | null;
  precoCentavos: number;
  ativo: boolean;
  categoriaId: number;
  categoriaNome: string;
};

type Aba = "produtos" | "categorias";

const PAGE_SIZE = 5;
const API = "http://localhost:3000/api";

const inputClass =
  "h-11 w-full rounded-lg border border-gray-300 px-3 text-base outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20";
const labelClass = "mb-1.5 text-sm font-semibold text-gray-700";

const formatarPreco = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

// "12,90" -> 1290 | "1.250,50" -> 125050
function precoParaCentavos(texto: string): number {
  const limpo = texto.trim().replace(/\./g, "").replace(",", ".");
  const valor = Number(limpo);
  if (!Number.isFinite(valor)) return NaN;
  return Math.round(valor * 100);
}

const ProdutosEcategorias = () => {
  const [aba, setAba] = useState<Aba>("produtos");
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [page, setPage] = useState(1);

  const [openProduto, setOpenProduto] = useState(false);
  const [openCategoria, setOpenCategoria] = useState(false);
  const [loading, setLoading] = useState(false);

  // formulário de produto
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [categoriaId, setCategoriaId] = useState("");

  // formulário de categoria
  const [nomeCategoria, setNomeCategoria] = useState("");

  async function carregar() {
    try {
      const [rProdutos, rCategorias] = await Promise.all([
        fetch(`${API}/produtos`, { credentials: "include" }),
        fetch(`${API}/categorias`, { credentials: "include" }),
      ]);
      if (rProdutos.ok) setProdutos(await rProdutos.json());
      if (rCategorias.ok) setCategorias(await rCategorias.json());
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  function trocarAba(nova: Aba) {
    setAba(nova);
    setPage(1);
  }

  const lista = aba === "produtos" ? produtos : categorias;
  const totalPages = Math.max(1, Math.ceil(lista.length / PAGE_SIZE));
  const inicio = (page - 1) * PAGE_SIZE;
  const produtosVisiveis = produtos.slice(inicio, inicio + PAGE_SIZE);
  const categoriasVisiveis = categorias.slice(inicio, inicio + PAGE_SIZE);
  const ativos = produtos.filter((p) => p.ativo).length;

  function fecharProduto() {
    setOpenProduto(false);
    setNome("");
    setDescricao("");
    setPreco("");
    setCategoriaId("");
  }

  function fecharCategoria() {
    setOpenCategoria(false);
    setNomeCategoria("");
  }

  async function adicionarProduto(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const precoCentavos = precoParaCentavos(preco);

    if (!nome.trim() || !categoriaId) {
      alert("Preencha o nome e escolha a categoria.");
      return;
    }
    if (!Number.isInteger(precoCentavos) || precoCentavos <= 0) {
      alert("Informe um preço válido, por exemplo 12,90.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API}/produtos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          nome: nome.trim(),
          descricao: descricao.trim(),
          precoCentavos,
          categoriaId: Number(categoriaId),
        }),
      });

      if (response.status === 201) {
        fecharProduto();
        carregar();
      } else {
        const errorData = await response.json().catch(() => null);
        alert(errorData?.error ?? "Erro ao cadastrar produto.");
      }
    } catch (error) {
      console.error(error);
      alert("Não foi possível conectar ao servidor.");
    } finally {
      setLoading(false);
    }
  }

  async function adicionarCategoria(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (nomeCategoria.trim().length < 2) {
      alert("Informe o nome da categoria.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API}/categorias`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nome: nomeCategoria.trim() }),
      });

      if (response.status === 201) {
        fecharCategoria();
        carregar();
      } else {
        const errorData = await response.json().catch(() => null);
        alert(errorData?.error ?? "Erro ao cadastrar categoria.");
      }
    } catch (error) {
      console.error(error);
      alert("Não foi possível conectar ao servidor.");
    } finally {
      setLoading(false);
    }
  }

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
          onClick={() =>
            aba === "produtos" ? setOpenProduto(true) : setOpenCategoria(true)
          }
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
                  <div className="min-w-0">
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
              <li key={c.id} className="p-4 font-semibold text-gray-900">
                {c.nome}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Paginacao page={page} totalPages={totalPages} onChange={setPage} />

      {/* Modal: produto */}
      <Modal
        open={openProduto}
        onClose={fecharProduto}
        title="Adicionar produto"
      >
        {categorias.length === 0 ? (
          <div className="text-center text-sm text-gray-600">
            <p>Você precisa cadastrar uma categoria antes de criar produtos.</p>
            <button
              type="button"
              onClick={() => {
                fecharProduto();
                trocarAba("categorias");
                setOpenCategoria(true);
              }}
              className="mt-3 font-semibold text-indigo-600 hover:underline"
            >
              Adicionar categoria agora
            </button>
          </div>
        ) : (
          <form onSubmit={adicionarProduto} className="flex flex-col gap-3">
            <div className="flex flex-col">
              <label htmlFor="prod-nome" className={labelClass}>
                Nome
              </label>
              <input
                id="prod-nome"
                type="text"
                placeholder="Ex.: X-Burger"
                maxLength={100}
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="prod-categoria" className={labelClass}>
                Categoria
              </label>
              <select
                id="prod-categoria"
                value={categoriaId}
                onChange={(e) => setCategoriaId(e.target.value)}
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
                value={preco}
                onChange={(e) => setPreco(e.target.value)}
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
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-base outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20"
              />
            </div>

            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={fecharProduto}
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
        )}
      </Modal>

      {/* Modal: categoria */}
      <Modal
        open={openCategoria}
        onClose={fecharCategoria}
        title="Adicionar categoria"
      >
        <form onSubmit={adicionarCategoria} className="flex flex-col gap-3">
          <div className="flex flex-col">
            <label htmlFor="cat-nome" className={labelClass}>
              Nome da categoria
            </label>
            <input
              id="cat-nome"
              type="text"
              placeholder="Ex.: Bebidas"
              maxLength={50}
              value={nomeCategoria}
              onChange={(e) => setNomeCategoria(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={fecharCategoria}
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
    </div>
  );
};

export default ProdutosEcategorias;