import { useEffect, useState, type FormEvent } from "react";
import { API } from "../../api";
import { useAviso } from "../../components/AvisoContext";
import {
  PAGE_SIZE,
  type Funcionario,
} from "../../utils/adiministracao/funcionarios.utils";

export function useFuncionarios() {
  const { avisar, confirmar } = useAviso();

  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // formulário
  const [open, setOpen] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargo, setCargo] = useState("");

  // ---------- carregamento ----------
  async function carregar() {
    try {
      const response = await fetch(`${API}/funcionarios`, {
        credentials: "include",
      });
      if (response.ok) setFuncionarios(await response.json());
    } catch (error) {
      console.error("Erro ao carregar funcionários:", error);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  // ---------- paginação ----------
  const totalPages = Math.max(1, Math.ceil(funcionarios.length / PAGE_SIZE));
  const visiveis = funcionarios.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  // ---------- formulário ----------
  function abrir() {
    setOpen(true);
  }

  function fechar() {
    setOpen(false);
    setNome("");
    setEmail("");
    setPassword("");
    setCargo("");
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!nome || !email || !password || !cargo) {
      await avisar("Preencha todos os campos.", "Atenção");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API}/funcionarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nome, email, password, cargo }),
      });

      if (response.status === 201) {
        await avisar("Funcionário cadastrado!");
        fechar();
        carregar();
      } else {
        const errorData = await response.json().catch(() => null);
        await avisar(
          errorData?.error ?? "Erro ao cadastrar funcionário.",
          "Erro",
        );
      }
    } catch (error) {
      console.error(error);
      await avisar("Não foi possível conectar ao servidor.", "Erro");
    } finally {
      setLoading(false);
    }
  }

  async function excluir(f: Funcionario) {
  const ok = await confirmar(
    `Excluir o funcionário "${f.nome}"? Ele perderá o acesso ao sistema.`,
    { perigo: true, textoConfirmar: "Excluir" },
  );
  if (!ok) return;

  try {
    setLoading(true);
    const response = await fetch(`${API}/funcionarios/${f.id}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (response.ok) {
      carregar();
    } else {
      const errorData = await response.json().catch(() => null);
      await avisar(errorData?.error ?? "Erro ao excluir funcionário.", "Erro");
    }
  } catch (error) {
    console.error(error);
    await avisar("Não foi possível conectar ao servidor.", "Erro");
  } finally {
    setLoading(false);
  }
}

  return {
    funcionarios,
    visiveis,
    loading,
    excluir,
    paginacao: { page, setPage, totalPages },
    form: {
      open,
      abrir,
      fechar,
      salvar,
      nome,
      setNome,
      email,
      setEmail,
      password,
      setPassword,
      cargo,
      setCargo,
    },
  };
}
