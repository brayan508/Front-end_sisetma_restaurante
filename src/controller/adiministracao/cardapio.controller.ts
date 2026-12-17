import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { API } from "../../api";
import { useAviso } from "../../components/AvisoContext";
import { excluirComDependencias } from "../../utils/adiministracao/excluirComDependencias.utils";
import {
  centavosParaTexto,
  PAGE_SIZE,
  precoParaCentavos,
  type Aba,
  type Categoria,
  type Produto,
} from "../../utils/adiministracao/produtos.utils";

export function useProdutosECategorias() {
  const { avisar, confirmar } = useAviso();

  // dados e navegação
  const [aba, setAba] = useState<Aba>("produtos");
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // produto
  const [openProduto, setOpenProduto] = useState(false);
  const [produtoEditando, setProdutoEditando] = useState<Produto | null>(null);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [imagem, setImagem] = useState<File | null>(null);

  // categoria
  const [openCategoria, setOpenCategoria] = useState(false);
  const [categoriaEditando, setCategoriaEditando] = useState<Categoria | null>(
    null,
  );
  const [nomeCategoria, setNomeCategoria] = useState("");

  // ---------- carregamento ----------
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

  // ---------- paginação ----------
  const lista = aba === "produtos" ? produtos : categorias;
  const totalPages = Math.max(1, Math.ceil(lista.length / PAGE_SIZE));
  const inicio = (page - 1) * PAGE_SIZE;
  const produtosVisiveis = produtos.slice(inicio, inicio + PAGE_SIZE);
  const categoriasVisiveis = categorias.slice(inicio, inicio + PAGE_SIZE);
  const ativos = produtos.filter((p) => p.ativo).length;

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  function trocarAba(nova: Aba) {
    setAba(nova);
    setPage(1);
  }

  // ---------- produto ----------
  function abrirNovoProduto() {
    setImagem(null);
    setOpenProduto(true);
  }

  function abrirEdicaoProduto(p: Produto) {
    setProdutoEditando(p);
    setNome(p.nome);
    setDescricao(p.descricao ?? "");
    setPreco(centavosParaTexto(p.precoCentavos));
    setCategoriaId(String(p.categoriaId));
    setImagem(null);
    setOpenProduto(true);
  }

  function fecharProduto() {
    setOpenProduto(false);
    setProdutoEditando(null);
    setNome("");
    setDescricao("");
    setPreco("");
    setCategoriaId("");
    setImagem(null);
  }

  async function salvarProduto(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const precoCentavos = precoParaCentavos(preco);

    if (!nome.trim() || !categoriaId) {
      await avisar("Preencha o nome e escolha a categoria.", "Atenção");
      return;
    }
    if (!Number.isInteger(precoCentavos) || precoCentavos <= 0) {
      await avisar("Informe um preço válido, por exemplo 12,90.", "Atenção");
      return;
    }
    if (imagem && !["image/jpeg", "image/png", "image/webp"].includes(imagem.type)) {
      await avisar("Use uma imagem JPG, PNG ou WebP.", "Atenção");
      return;
    }
    if (imagem && imagem.size > 2 * 1024 * 1024) {
      await avisar("A imagem deve ter no máximo 2 MB.", "Atenção");
      return;
    }

    const url = produtoEditando
      ? `${API}/produtos/${produtoEditando.id}`
      : `${API}/produtos`;
    const method = produtoEditando ? "PUT" : "POST";

    try {
      setLoading(true);
      const dados = new FormData();
      dados.append("nome", nome.trim());
      dados.append("descricao", descricao.trim());
      dados.append("precoCentavos", String(precoCentavos));
      dados.append("categoriaId", categoriaId);
      if (imagem) dados.append("imagem", imagem);

      const response = await fetch(url, {
        method,
        credentials: "include",
        body: dados,
      });

      if (response.status === 200 || response.status === 201) {
        fecharProduto();
        carregar();
      } else {
        const errorData = await response.json().catch(() => null);
        await avisar(errorData?.error ?? "Erro ao salvar produto.", "Erro");
      }
    } catch (error) {
      console.error(error);
      await avisar("Não foi possível conectar ao servidor.", "Erro");
    } finally {
      setLoading(false);
    }
  }

  async function excluirProduto() {
    if (!produtoEditando) return;
    const ok = await confirmar(
      `Excluir "${produtoEditando.nome}"? Se houver pedidos vinculados, você poderá revisar os pedidos e itens que também serão apagados.`,
      { perigo: true, textoConfirmar: "Excluir" },
    );
    if (!ok) return;

    try {
      setLoading(true);
      const response = await excluirComDependencias(
        `${API}/produtos/${produtoEditando.id}`,
        confirmar,
      );
      if (!response) return;

      if (response.ok) {
        fecharProduto();
        carregar();
      } else {
        const errorData = await response.json().catch(() => null);
        await avisar(errorData?.error ?? "Erro ao excluir produto.", "Erro");
      }
    } catch (error) {
      console.error(error);
      await avisar("Não foi possível conectar ao servidor.", "Erro");
    } finally {
      setLoading(false);
    }
  }

  // ---------- categoria ----------
  function abrirNovaCategoria() {
    setOpenCategoria(true);
  }

  function abrirEdicaoCategoria(c: Categoria) {
    setCategoriaEditando(c);
    setNomeCategoria(c.nome);
    setOpenCategoria(true);
  }

  function fecharCategoria() {
    setOpenCategoria(false);
    setCategoriaEditando(null);
    setNomeCategoria("");
  }

  async function salvarCategoria(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (nomeCategoria.trim().length < 2) {
      await avisar("Informe o nome da categoria.", "Atenção");
      return;
    }

    const url = categoriaEditando
      ? `${API}/categorias/${categoriaEditando.id}`
      : `${API}/categorias`;
    const method = categoriaEditando ? "PUT" : "POST";

    try {
      setLoading(true);
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nome: nomeCategoria.trim() }),
      });

      if (response.status === 200 || response.status === 201) {
        fecharCategoria();
        carregar();
      } else {
        const errorData = await response.json().catch(() => null);
        await avisar(errorData?.error ?? "Erro ao salvar categoria.", "Erro");
      }
    } catch (error) {
      console.error(error);
      await avisar("Não foi possível conectar ao servidor.", "Erro");
    } finally {
      setLoading(false);
    }
  }

  async function excluirCategoria() {
    if (!categoriaEditando) return;
    const ok = await confirmar(
      `Excluir a categoria "${categoriaEditando.nome}"? Se houver produtos, pedidos ou itens vinculados, você poderá revisar os dados que também serão apagados.`,
      { perigo: true, textoConfirmar: "Excluir" },
    );
    if (!ok) return;

    try {
      setLoading(true);
      const response = await excluirComDependencias(
        `${API}/categorias/${categoriaEditando.id}`,
        confirmar,
      );
      if (!response) return;

      if (response.ok) {
        fecharCategoria();
        carregar();
      } else {
        const errorData = await response.json().catch(() => null);
        await avisar(errorData?.error ?? "Erro ao excluir categoria.", "Erro");
      }
    } catch (error) {
      console.error(error);
      await avisar("Não foi possível conectar ao servidor.", "Erro");
    } finally {
      setLoading(false);
    }
  }

  // ---------- o que a tela recebe ----------
  return {
    aba,
    trocarAba,
    loading,
    categorias,
    ativos,
    paginacao: { page, setPage, totalPages },
    produtosVisiveis,
    categoriasVisiveis,
    produto: {
      open: openProduto,
      editando: produtoEditando,
      form: {
        nome,
        setNome,
        descricao,
        setDescricao,
        preco,
        setPreco,
        categoriaId,
        setCategoriaId,
        imagem,
        setImagem: (event: ChangeEvent<HTMLInputElement>) => setImagem(event.target.files?.[0] ?? null),
      },
      abrirNovo: abrirNovoProduto,
      abrirEdicao: abrirEdicaoProduto,
      fechar: fecharProduto,
      salvar: salvarProduto,
      excluir: excluirProduto,
    },
    categoria: {
      open: openCategoria,
      editando: categoriaEditando,
      nome: nomeCategoria,
      setNome: setNomeCategoria,
      abrirNova: abrirNovaCategoria,
      abrirEdicao: abrirEdicaoCategoria,
      fechar: fecharCategoria,
      salvar: salvarCategoria,
      excluir: excluirCategoria,
    },
  };
}
