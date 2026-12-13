import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Users, Receipt, UtensilsCrossed, Armchair } from "lucide-react";
import CardsBasico from "../../components/CardsBasico";

const API = "http://localhost:3000/api";

async function contar<T = unknown>(
  rota: string,
  filtro?: (item: T) => boolean,
): Promise<number | null> {
  try {
    const response = await fetch(`${API}/${rota}`, { credentials: "include" });
    if (!response.ok) return null;
    const lista: T[] = await response.json();
    return filtro ? lista.filter(filtro).length : lista.length;
  } catch (error) {
    console.error(`Erro ao carregar ${rota}:`, error);
    return null;
  }
}

const Painel = () => {
  const navigate = useNavigate();
  const [totalFuncionarios, setTotalFuncionarios] = useState<number | null>(null);
  const [totalMesas, setTotalMesas] = useState<number | null>(null);
  const [totalProdutos, setTotalProdutos] = useState<number | null>(null);

  useEffect(() => {
    contar("funcionarios").then(setTotalFuncionarios);
    contar("mesas").then(setTotalMesas);
    contar<{ ativo: boolean }>("produtos", (p) => p.ativo).then(
      setTotalProdutos,
    );
  }, []);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Painel</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CardsBasico
          title="Funcionários cadastrados"
          value={totalFuncionarios ?? "..."}
          icon={Users}
          onClick={() => navigate("/admin/funcionarios")}
        />
        <CardsBasico
          title="Mesas cadastradas"
          value={totalMesas ?? "..."}
          icon={Armchair}
          onClick={() => navigate("/admin/mesas")}
        />
        <CardsBasico
          title="Produtos ativos"
          value={totalProdutos ?? "..."}
          icon={UtensilsCrossed}
          onClick={() => navigate("/admin/produtosEcategorias")}
        />
      </div>
    </div>
  );
};

export default Painel;