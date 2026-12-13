import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ItemCarrinho = {
  id: number;
  nome: string;
  precoCentavos: number;
  quantidade: number;
};

type CarrinhoContextType = {
  itens: ItemCarrinho[];
  quantidadeTotal: number;
  totalCentavos: number;
  adicionar: (produto: Omit<ItemCarrinho, "quantidade">) => void;
  diminuir: (id: number) => void;
  remover: (id: number) => void;
  limpar: () => void;
};

const CarrinhoContext = createContext<CarrinhoContextType | null>(null);

export const CarrinhoProvider = ({ children }: { children: ReactNode }) => {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);

  const value = useMemo<CarrinhoContextType>(() => {
    return {
      itens,
      quantidadeTotal: itens.reduce((s, i) => s + i.quantidade, 0),
      totalCentavos: itens.reduce(
        (s, i) => s + i.precoCentavos * i.quantidade,
        0,
      ),
      adicionar: (produto) =>
        setItens((atual) => {
          const existe = atual.find((i) => i.id === produto.id);
          if (existe) {
            return atual.map((i) =>
              i.id === produto.id ? { ...i, quantidade: i.quantidade + 1 } : i,
            );
          }
          return [...atual, { ...produto, quantidade: 1 }];
        }),
      diminuir: (id) =>
        setItens((atual) =>
          atual
            .map((i) => (i.id === id ? { ...i, quantidade: i.quantidade - 1 } : i))
            .filter((i) => i.quantidade > 0),
        ),
      remover: (id) => setItens((atual) => atual.filter((i) => i.id !== id)),
      limpar: () => setItens([]),
    };
  }, [itens]);

  return (
    <CarrinhoContext.Provider value={value}>{children}</CarrinhoContext.Provider>
  );
};

export function useCarrinho() {
  const ctx = useContext(CarrinhoContext);
  if (!ctx) throw new Error("useCarrinho deve ser usado dentro do CarrinhoProvider");
  return ctx;
}