import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { contar } from "../../utils/adiministracao/painel.utils";

export function usePainel() {
  const navigate = useNavigate();

  const [totalFuncionarios, setTotalFuncionarios] = useState<number | null>(
    null,
  );
  const [totalMesas, setTotalMesas] = useState<number | null>(null);
  const [totalProdutos, setTotalProdutos] = useState<number | null>(null);

  useEffect(() => {
    contar("funcionarios").then(setTotalFuncionarios);
    contar("mesas").then(setTotalMesas);
    contar<{ ativo: boolean }>("produtos", (p) => p.ativo).then(
      setTotalProdutos,
    );
  }, []);

  return {
    totais: {
      funcionarios: totalFuncionarios ?? "...",
      mesas: totalMesas ?? "...",
      produtos: totalProdutos ?? "...",
    },
    ir: (rota: string) => () => navigate(rota),
  };
}
