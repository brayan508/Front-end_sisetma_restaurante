import { Users, UtensilsCrossed, Armchair } from "lucide-react";
import CardsBasico from "../../components/CardsBasico";
import { usePainel } from "../../controller/adiministracao/painel.controller";

const Painel = () => {
  const { totais, ir } = usePainel();

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Painel</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CardsBasico
          title="Funcionários cadastrados"
          value={totais.funcionarios}
          icon={Users}
          onClick={ir("/admin/funcionarios")}
        />
        <CardsBasico
          title="Mesas cadastradas"
          value={totais.mesas}
          icon={Armchair}
          onClick={ir("/admin/mesas")}
        />
        <CardsBasico
          title="Produtos ativos"
          value={totais.produtos}
          icon={UtensilsCrossed}
          onClick={ir("/admin/produtosEcategorias")}
        />
      </div>
    </div>
  );
};

export default Painel;
