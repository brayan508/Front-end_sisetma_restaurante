import { useState, type FormEvent } from "react";
import { API } from "../../api";
import { Link, useNavigate } from "react-router";
import { useAviso } from "../../components/AvisoContext";

const inputClass =
  "h-12 w-full rounded-lg border border-gray-300 px-3 text-base outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20";
const labelClass = "mb-1.5 text-sm font-semibold text-gray-700";

export const Cadastro = () => {
  const { avisar } = useAviso();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [nomeestabelecimento, setNomeEstabelecimento] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email || !nomeestabelecimento || !password || !confirmPassword || !cnpj || !phone) {
      await avisar("Por favor, preencha todos os campos obrigatórios.", "Atenção");
      return;
    }

    if (password !== confirmPassword) {
      await avisar("As senhas não coincidem.", "Atenção");
      return;
    }

    if (!accepted) {
      await avisar(
        "Você precisa aceitar os Termos de Uso e a Política de Privacidade.",
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // confirmPassword não precisa ir para o servidor
        body: JSON.stringify({
  email,
  nomeEstabelecimento: nomeestabelecimento,
  phone: phone.replace(/\D/g, ""),
  password,
  cnpj: cnpj.replace(/\D/g, ""),
}),
      });

      switch (response.status) {
        case 201:
          await avisar("Cadastro realizado com sucesso!");
          navigate("/");
          break;
        case 400: {
          const errorData = await response.json();
          await avisar(errorData.error ?? "Dados inválidos.", "Erro");
          break;
        }
        case 409:
          await avisar("E-mail já cadastrado ou CNPJ já utilizado.");
          break;
        default:
          await avisar("Erro ao realizar cadastro. Tente novamente mais tarde.", "Erro");
          break;
      }
    } catch (error) {
      console.error("Erro ao realizar cadastro:", error);
      await avisar("Não foi possível conectar ao servidor. Tente novamente.", "Erro");
    } finally {
      setLoading(false);
    }
  }

  const maskCnpj = (value: string) => {
  const d = value.replace(/\D/g, "").slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
};

const maskPhone = (value: string) => {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.replace(/^(\d{0,2})/, "($1");
  if (d.length <= 6) return d.replace(/^(\d{2})(\d+)/, "($1) $2");
  if (d.length <= 10) return d.replace(/^(\d{2})(\d{4})(\d+)/, "($1) $2-$3");
  return d.replace(/^(\d{2})(\d{5})(\d+)/, "($1) $2-$3");
};

  return (
   <div className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-slate-900 to-blue-800 px-3 py-3">
  <form
    className="flex w-full max-w-md flex-col rounded-xl bg-white p-4 shadow-2xl sm:max-w-2xl sm:p-6"
    onSubmit={handleSubmit}
  >
    <h1 className="text-center text-xl font-bold text-gray-900 sm:text-2xl">
      Criar conta
    </h1>
    <p className="mt-1 mb-3 hidden text-center text-sm text-gray-500 sm:block">
      Preencha seus dados para começar a organizar suas finanças
    </p>

    <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2.5 sm:mt-0 sm:grid-cols-2">
      <div className="flex flex-col">
        <label htmlFor="nome" className={labelClass}>
          Nome do estabelecimento
        </label>
        <input
          id="nome"
          type="text"
          autoComplete="organization"
          placeholder="Nome do estabelecimento"
          value={nomeestabelecimento}
          onChange={(e) => setNomeEstabelecimento(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col">
        <label htmlFor="cnpj" className={labelClass}>
          CNPJ
        </label>
       <input
  id="cnpj"
  name="cnpj"
  type="text"
  inputMode="numeric"
  autoComplete="off"
  placeholder="00.000.000/0000-00"
  maxLength={18}
  value={cnpj}
  onChange={(e) => setCnpj(maskCnpj(e.target.value))}
  className={inputClass}
/>
      </div>

      <div className="flex flex-col">
        <label htmlFor="email" className={labelClass}>
          E-mail
        </label>
        <input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="voce@exemplo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col">
        <label htmlFor="celular" className={labelClass}>
          Celular
        </label>
        <input
  id="celular"
  type="tel"
  inputMode="tel"
  autoComplete="tel"
  placeholder="(00) 00000-0000"
  maxLength={15}
  value={phone}
  onChange={(e) => setPhone(maskPhone(e.target.value))}
  className={inputClass}
/>
      </div>

      <div className="flex flex-col">
        <label htmlFor="senha" className={labelClass}>
          Senha
        </label>
        <input
          id="senha"
          type="password"
          autoComplete="new-password"
          placeholder="Mín. 8 caracteres, letras e números"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col">
        <label htmlFor="confirmar" className={labelClass}>
          Confirmar senha
        </label>
        <input
          id="confirmar"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className={inputClass}
        />
      </div>
    </div>

    <label className="mt-3 mb-3 flex cursor-pointer items-start gap-2 text-sm text-gray-700">
      <input
        type="checkbox"
        checked={accepted}
        onChange={(e) => setAccepted(e.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
      />
      <span>
        Li e aceito os{" "}
        <a href="#" className="text-indigo-600 hover:underline">
          Termos de Uso
        </a>{" "}
        e a{" "}
        <a href="#" className="text-indigo-600 hover:underline">
          Política de Privacidade
        </a>
        .
      </span>
    </label>

    <button
      type="submit"
      disabled={loading}
      className="h-11 rounded-lg bg-indigo-600 text-base font-semibold text-white transition hover:bg-indigo-700 active:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {loading ? "Criando conta..." : "Criar conta"}
    </button>

    <p className="mt-3 text-center text-sm text-gray-500">
      Já tem conta?{" "}
      <Link to="/" className="text-indigo-600 hover:underline">
        Entrar
      </Link>
    </p>
  </form>
</div>
  );

  };

export default Cadastro;
