import { useState, type FormEvent } from "react";
import { API } from "../../api";
import { Link, useNavigate } from "react-router";
import Modal from "../../components/ModalBasico";
import { useAviso } from "../../components/AvisoContext";

const Login = () => {
  const { avisar } = useAviso();
  const navigate = useNavigate();

  const [emailoucnpj, setEmailOuCnpj] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [avisoOpen, setAvisoOpen] = useState(true); 

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!emailoucnpj || !password) {
      await avisar("Por favor, preencha todos os campos obrigatórios.", "Atenção");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // para enviar cookies
        body: JSON.stringify({ emailoucnpj, password }),
      });

      switch (response.status) {
        case 200: {
  const data = await response.json();
  localStorage.setItem("user", JSON.stringify(data.user)); // só dados de exibição
  navigate("/admin");

  break;
}
        case 400: {
          const errorData = await response.json();
          await avisar(errorData.error ?? "Dados inválidos.", "Erro");
          break;
        }
        case 401:
          await avisar("Credenciais inválidas. Verifique seu e-mail e senha.", "Erro");
          break;
        default:
          await avisar("Ocorreu um erro inesperado. Tente novamente mais tarde.", "Erro");
      }
    } catch (error) {
      console.error("Erro ao fazer login:", error);
      await avisar("Não foi possível conectar ao servidor. Tente novamente.", "Erro");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-slate-900 to-blue-800 px-4 py-6 sm:p-6">

      <Modal
        open={avisoOpen}
        onClose={() => setAvisoOpen(false)}
        title="Sistema em desenvolvimento"
      >
        <p className="text-sm text-gray-600">
          Esta plataforma ainda está em desenvolvimento. Algumas funcionalidades
          podem estar indisponíveis ou apresentar instabilidades.
        </p>

        <button
          type="button"
          onClick={() => setAvisoOpen(false)}
          className="mt-5 h-11 w-full rounded-lg bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-700 active:bg-indigo-800"
        >
          Entendi
        </button>
      </Modal>

  <form
    onSubmit={handleSubmit}
    className="flex w-full max-w-sm flex-col rounded-xl bg-white p-5 shadow-2xl sm:p-8"
  >
    <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Entrar</h1>
    <p className="mb-5 mt-1 text-sm text-gray-500">
      Acesse sua conta para continuar
    </p>

    <label htmlFor="emailoucnpj" className="mb-1.5 text-sm font-semibold text-gray-700">
      E-mail ou CNPJ
    </label>
    <input
      id="emailoucnpj"
      type="text"
      autoComplete="username"
      placeholder="Email ou CNPJ"
      value={emailoucnpj}
      onChange={(e) => setEmailOuCnpj(e.target.value)}
      className="mb-4 h-12 w-full rounded-lg border border-gray-300 px-3 text-base outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20"
    />

    <label htmlFor="senha" className="mb-1.5 text-sm font-semibold text-gray-700">
      Senha
    </label>
    <input
      id="senha"
      type="password"
      autoComplete="current-password"
      placeholder="••••••••"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      className="mb-4 h-12 w-full rounded-lg border border-gray-300 px-3 text-base outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/20"
    />

    <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 text-sm">
      <a href="#" className="py-1 text-indigo-600 hover:underline">
        Esqueceu a senha?
      </a>
    </div>

    <button
      type="submit"
      disabled={loading}
      className="h-12 rounded-lg bg-indigo-600 text-base font-semibold text-white transition hover:bg-indigo-700 active:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {loading ? "Entrando..." : "Entrar"}
    </button>

    <p className="mt-5 text-center text-sm text-gray-500">
      Não tem conta?{" "}
      <Link to="/cadastro" className="text-indigo-600 hover:underline">
        Cadastre-se
      </Link>
    </p>
  </form>
</div>
  );
};

export default Login;
