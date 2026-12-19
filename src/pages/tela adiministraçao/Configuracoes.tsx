import { Camera, Trash2, User } from "lucide-react";
import Modal from "../../components/ModalBasico";
import { useConfiguracoes } from "../../controller/adiministracao/configuracoes.controller";
import { ESTADOS_BR, urlImagem } from "../../utils/adiministracao/configuracoes.utils";

const inputClass =
  "h-11 w-full rounded-lg border border-gray-300 px-3 text-base outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20";
const labelClass = "mb-1.5 text-sm font-semibold text-gray-700";
const botaoPrimario =
  "h-11 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70";

const Configuracoes = () => {
  const { dados, carregando, salvando, perfil, emailForm, senhaForm, fotos, conta } =
    useConfiguracoes();

  if (carregando) {
    return <p className="p-6 text-center text-sm text-gray-500">Carregando...</p>;
  }
  if (!dados) {
    return <p className="p-6 text-center text-sm text-gray-500">Não foi possível carregar as configurações.</p>;
  }

  const capa = urlImagem(dados.fotoCapaUrl);
  const avatar = urlImagem(dados.fotoPerfilUrl);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Configurações</h1>

      {/* Fotos */}
      <section className="mb-6 overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="relative h-36 bg-gradient-to-br from-slate-200 to-slate-300 sm:h-44">
          {capa && <img src={capa} alt="Capa do negócio" className="h-full w-full object-cover" />}

          <div className="absolute right-3 top-3 flex gap-2">
            <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-white/90 px-3 text-xs font-semibold text-gray-700 shadow transition hover:bg-white">
              <Camera size={16} />
              {capa ? "Trocar capa" : "Adicionar capa"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                disabled={salvando === "foto-capa"} onChange={(e) => fotos.enviar("capa", e)} />
            </label>
            {capa && (
              <button type="button" onClick={() => fotos.remover("capa")} aria-label="Remover capa"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 text-red-600 shadow transition hover:bg-white">
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-end gap-4 px-5 pb-5">
          <div className="relative z-10 -mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-gray-100 text-gray-400 shadow">
            {avatar ? <img src={avatar} alt="Logo do negócio" className="h-full w-full object-cover" /> : <User size={36} />}
          </div>

          <div className="flex flex-wrap gap-2 pb-1">
            <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-gray-300 px-3 text-xs font-semibold text-gray-700 transition hover:bg-gray-50">
              <Camera size={16} />
              {avatar ? "Trocar foto" : "Adicionar foto"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                disabled={salvando === "foto-perfil"} onChange={(e) => fotos.enviar("perfil", e)} />
            </label>
            {avatar && (
              <button type="button" onClick={() => fotos.remover("perfil")}
                className="h-9 rounded-lg px-3 text-xs font-semibold text-red-600 transition hover:bg-red-50">
                Remover
              </button>
            )}
          </div>
        </div>
        <p className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
          JPG, PNG ou WebP, até 2 MB. Aparecem no cardápio que o cliente vê.
        </p>
      </section>

      {/* Perfil */}
      <form onSubmit={perfil.salvar} className="mb-6 flex flex-col gap-3 rounded-xl bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900">Dados do negócio</h2>

        <div className="flex flex-col">
          <label htmlFor="cfg-nome" className={labelClass}>Nome do negócio</label>
          <input id="cfg-nome" type="text" maxLength={100} value={perfil.nome}
            onChange={(e) => perfil.setNome(e.target.value)} className={inputClass} />
        </div>

        <div className="flex flex-col">
          <label htmlFor="cfg-tel" className={labelClass}>Telefone</label>
          <input id="cfg-tel" type="tel" inputMode="tel" placeholder="(11) 98765-4321"
            value={perfil.telefone} onChange={(e) => perfil.setTelefone(e.target.value)} className={inputClass} />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_9rem]">
          <div className="flex flex-col">
            <label htmlFor="cfg-cidade" className={labelClass}>Cidade</label>
            <input id="cfg-cidade" type="text" maxLength={100} placeholder="Ex.: São Paulo"
              value={perfil.cidade} onChange={(e) => perfil.setCidade(e.target.value)} className={inputClass} />
          </div>
          <div className="flex flex-col">
            <label htmlFor="cfg-estado" className={labelClass}>Estado (UF)</label>
            <select id="cfg-estado" value={perfil.estado} onChange={(e) => perfil.setEstado(e.target.value)} className={inputClass}>
              <option value="">Selecione</option>
              {ESTADOS_BR.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col">
            <label htmlFor="cfg-horario-abertura" className={labelClass}>Abre às</label>
            <input id="cfg-horario-abertura" type="time" value={perfil.horarioAbertura}
              onChange={(e) => perfil.setHorarioAbertura(e.target.value)} className={inputClass} />
          </div>
          <div className="flex flex-col">
            <label htmlFor="cfg-horario-fechamento" className={labelClass}>Fecha às</label>
            <input id="cfg-horario-fechamento" type="time" value={perfil.horarioFechamento}
              onChange={(e) => perfil.setHorarioFechamento(e.target.value)} className={inputClass} />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={salvando === "perfil"} className={botaoPrimario}>
            {salvando === "perfil" ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>

      {/* E-mail */}
      <form onSubmit={emailForm.salvar} className="mb-6 flex flex-col gap-3 rounded-xl bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900">E-mail de acesso</h2>

        <div className="flex flex-col">
          <label htmlFor="cfg-email" className={labelClass}>E-mail</label>
          <input id="cfg-email" type="email" autoComplete="email" value={emailForm.email}
            onChange={(e) => emailForm.setEmail(e.target.value)} className={inputClass} />
        </div>

        <div className="flex flex-col">
          <label htmlFor="cfg-email-senha" className={labelClass}>Senha atual</label>
          <input id="cfg-email-senha" type="password" autoComplete="current-password"
            placeholder="Confirme com sua senha" value={emailForm.senha}
            onChange={(e) => emailForm.setSenha(e.target.value)} className={inputClass} />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={salvando === "email"} className={botaoPrimario}>
            {salvando === "email" ? "Salvando..." : "Alterar e-mail"}
          </button>
        </div>
      </form>

      {/* Senha */}
      <form onSubmit={senhaForm.salvar} className="flex flex-col gap-3 rounded-xl bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900">Alterar senha</h2>

        <div className="flex flex-col">
          <label htmlFor="cfg-senha-atual" className={labelClass}>Senha atual</label>
          <input id="cfg-senha-atual" type="password" autoComplete="current-password"
            value={senhaForm.atual} onChange={(e) => senhaForm.setAtual(e.target.value)} className={inputClass} />
        </div>

        <div className="flex flex-col">
          <label htmlFor="cfg-senha-nova" className={labelClass}>Nova senha</label>
          <input id="cfg-senha-nova" type="password" autoComplete="new-password" placeholder="Mín. 8 caracteres"
            value={senhaForm.nova} onChange={(e) => senhaForm.setNova(e.target.value)} className={inputClass} />
        </div>

        <div className="flex flex-col">
          <label htmlFor="cfg-senha-conf" className={labelClass}>Confirmar nova senha</label>
          <input id="cfg-senha-conf" type="password" autoComplete="new-password"
            value={senhaForm.confirma} onChange={(e) => senhaForm.setConfirma(e.target.value)} className={inputClass} />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={salvando === "senha"} className={botaoPrimario}>
            {salvando === "senha" ? "Salvando..." : "Alterar senha"}
          </button>
        </div>
      </form>

      <section className="mt-6 rounded-xl border border-red-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900">Excluir conta</h2>
        <p className="mt-1 text-sm text-gray-600">
          Exclui permanentemente o estabelecimento, funcionários, mesas, produtos, categorias, pedidos e imagens.
        </p>
        <button
          type="button"
          onClick={conta.abrirExclusao}
          className="mt-4 h-11 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          Excluir conta
        </button>
      </section>

      <Modal
        open={conta.exclusaoAberta}
        onClose={conta.fecharExclusao}
        title="Excluir conta permanentemente"
      >
        <form onSubmit={conta.excluir} className="flex flex-col gap-4">
          <p className="text-sm text-gray-600">
            Essa ação apagará todos os dados do estabelecimento, incluindo o histórico de pedidos, e não pode ser desfeita. Confirme com sua senha atual.
          </p>
          <div className="flex flex-col">
            <label htmlFor="cfg-excluir-senha" className={labelClass}>Senha atual</label>
            <input
              id="cfg-excluir-senha"
              type="password"
              autoComplete="current-password"
              required
              value={conta.senha}
              onChange={(e) => conta.setSenha(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={conta.fecharExclusao}
              className="h-11 rounded-lg px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando === "conta"}
              className="h-11 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {salvando === "conta" ? "Excluindo..." : "Excluir permanentemente"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Configuracoes;
