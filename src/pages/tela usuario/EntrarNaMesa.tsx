import { useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { API } from "../../api";

const EntrarNaMesa = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    async function entrar() {
      try {
        const r = await fetch(`${API}/cardapio/mesa/${token}/sessao`, {
          method: "POST",
          credentials: "include",
        });
        if (r.status === 201) {
          sessionStorage.setItem("novaComandaIniciada", "1");
        } else {
          sessionStorage.removeItem("novaComandaIniciada");
        }
        navigate(r.ok ? "/cardapio" : "/cardapio?erro=qr", { replace: true });
      } catch {
        sessionStorage.removeItem("novaComandaIniciada");
        navigate("/cardapio?erro=qr", { replace: true });
      }
    }
    entrar();
  }, [token, navigate]);

  return (
    <p className="p-6 text-center text-sm text-gray-500">Abrindo mesa...</p>
  );
};

export default EntrarNaMesa;
