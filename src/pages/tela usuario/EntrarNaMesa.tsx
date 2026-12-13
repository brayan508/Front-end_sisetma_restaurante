import { useEffect } from "react";
import { useNavigate, useParams } from "react-router";

const API = `http://${window.location.hostname}:3000/api`;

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
        navigate(r.ok ? "/cardapio" : "/cardapio?erro=qr", { replace: true });
      } catch {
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
