import { useEffect, useState, type FormEvent } from "react";
import { Users, UserPlus } from "lucide-react";
import CardsBasico from "../../components/CardsBasico";
import Modal from "../../components/ModalBasico";
import Paginacao from "../../components/Paginacao";

type Funcionario = {
  id: number;
  nome: string;
  email: string;
  cargo: string;
};

const PAGE_SIZE = 5;

const cargoLabel: Record<string, string> = {
  garcom: "Garçom",
  cozinheiro: "Cozinheiro",
  outros: "Outros",
};

const inputClass =
  "h-11 w-full rounded-lg border border-gray-300 px-3 text-base outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20";
const labelClass = "mb-1.5 text-sm font-semibold text-gray-700";

const Funcionarios = () => {
  const [open, setOpen] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargo, setCargo] = useState("");
  const [loading, setLoading] = useState(false);

  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [page, setPage] = useState(1);

  async function carregarFuncionarios() {
    try {
      const response = await fetch("http://localhost:3000/api/funcionarios", {
        credentials: "include",
      });
      if (response.ok) {
        setFuncionarios(await response.json());
      }
    } catch (error) {
      console.error("Erro ao carregar funcionários:", error);
    }
  }

  useEffect(() => {
    carregarFuncionarios();
  }, []);

  const totalPages = Math.max(1, Math.ceil(funcionarios.length / PAGE_SIZE));
  const visiveis = funcionarios.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  function closeModal() {
    setOpen(false);
    setNome("");
    setEmail("");
    setPassword("");
    setCargo("");
  }

  async function AdicionarFuncionario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!nome || !email || !password || !cargo) {
      alert("Preencha todos os campos.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://localhost:3000/api/funcionarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nome, email, password, cargo }),
      });

      if (response.status === 201) {
        alert("Funcionário cadastrado!");
        closeModal();
        carregarFuncionarios(); // atualiza a lista
      } else {
        const errorData = await response.json().catch(() => null);
        alert(errorData?.error ?? "Erro ao cadastrar funcionário.");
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
        <h1 className="text-2xl font-bold text-gray-900">Funcionários</h1>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-11 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 active:bg-indigo-800"
        >
          <UserPlus size={18} />
          Adicionar funcionário
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CardsBasico
          title="Funcionários cadastrados"
          value={funcionarios.length}
          icon={Users}
        />
      </div>

      <Modal open={open} onClose={closeModal} title="Adicionar funcionário">
        <form onSubmit={AdicionarFuncionario} className="flex flex-col gap-3">
          <div className="flex flex-col">
            <label htmlFor="func-nome" className={labelClass}>
              Nome completo
            </label>
            <input
              id="func-nome"
              type="text"
              placeholder="Nome completo"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex flex-col">
            <label htmlFor="func-cargo" className={labelClass}>
              Cargo
            </label>
            <select
              id="func-cargo"
              value={cargo}
              onChange={(e) => setCargo(e.target.value)}
              className={inputClass}
            >
              <option value="" disabled>
                Selecione o cargo
              </option>
              <option value="garcom">Garçom</option>
              <option value="cozinheiro">Cozinheiro</option>
              <option value="outros">Outros</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label htmlFor="func-email" className={labelClass}>
              E-mail
            </label>
            <input
              id="func-email"
              type="email"
              autoComplete="off"
              placeholder="funcionario@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex flex-col">
            <label htmlFor="func-senha" className={labelClass}>
              Senha
            </label>
            <input
              id="func-senha"
              type="password"
              autoComplete="new-password"
              placeholder="Mín. 8 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

      <div className="mt-6 rounded-xl bg-white shadow-sm">
        {visiveis.length === 0 ? (
          <p className="p-6 text-center text-sm text-gray-500">
            Nenhum funcionário cadastrado.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {visiveis.map((f) => (
              <li
                key={f.id}
                className="flex items-center justify-between gap-3 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-gray-900">
                    {f.nome}
                  </p>
                  <p className="truncate text-sm text-gray-500">{f.email}</p>
                </div>
                <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                  {cargoLabel[f.cargo] ?? f.cargo}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Paginacao page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
};

export default Funcionarios;