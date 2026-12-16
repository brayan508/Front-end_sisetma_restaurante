import { Users, UserPlus, Trash2 } from "lucide-react";
import CardsBasico from "../../components/CardsBasico";
import Modal from "../../components/ModalBasico";
import Paginacao from "../../components/Paginacao";
import { useFuncionarios } from "../../controller/adiministracao/funcionario.controller";
import { cargoLabel } from "../../utils/adiministracao/funcionarios.utils";

const inputClass =
  "h-11 w-full rounded-lg border border-gray-300 px-3 text-base outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20";
const labelClass = "mb-1.5 text-sm font-semibold text-gray-700";

const Funcionarios = () => {
  const { funcionarios, visiveis, loading, paginacao, form, excluir } = useFuncionarios();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Funcionários</h1>

        <button
          type="button"
          onClick={form.abrir}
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

      <Modal
        open={form.open}
        onClose={form.fechar}
        title="Adicionar funcionário"
      >
        <form onSubmit={form.salvar} className="flex flex-col gap-3">
          <div className="flex flex-col">
            <label htmlFor="func-nome" className={labelClass}>
              Nome completo
            </label>
            <input
              id="func-nome"
              type="text"
              placeholder="Nome completo"
              value={form.nome}
              onChange={(e) => form.setNome(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex flex-col">
            <label htmlFor="func-cargo" className={labelClass}>
              Cargo
            </label>
            <select
              id="func-cargo"
              value={form.cargo}
              onChange={(e) => form.setCargo(e.target.value)}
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
              value={form.email}
              onChange={(e) => form.setEmail(e.target.value)}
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
              value={form.password}
              onChange={(e) => form.setPassword(e.target.value)}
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

      <div className="mt-6 rounded-xl bg-white shadow-sm">
        {visiveis.length === 0 ? (
          <p className="p-6 text-center text-sm text-gray-500">
            Nenhum funcionário cadastrado.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {visiveis.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-3 p-4">
  <div className="min-w-0 flex-1">
    <p className="truncate font-semibold text-gray-900">{f.nome}</p>
    <p className="truncate text-sm text-gray-500">{f.email}</p>
  </div>
  <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
    {cargoLabel[f.cargo] ?? f.cargo}
  </span>
  <button
    type="button"
    onClick={() => excluir(f)}
    disabled={loading}
    aria-label={`Excluir ${f.nome}`}
    className="shrink-0 rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
  >
    <Trash2 size={18} />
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

export default Funcionarios;
