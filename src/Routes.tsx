import { createBrowserRouter, Navigate } from "react-router";
import  Login from "./pages/login e cadastro/login";
import { Cadastro } from "./pages/login e cadastro/CadastroEstabelecimento";
import { RequireAuth } from "./components/RequireAuth";
import AdminLayout from "./layout/AdiministracaoLayout";
import CardapioLayout from "./layout/CardapioLayout";
import Cardapio from "./pages/tela usuario/Cardapio";
import EntrarNaMesa from "./pages/tela usuario/EntrarNaMesa";
import Painel from "./pages/tela adiministraçao/Painel";
import Mesas from "./pages/tela adiministraçao/Mesas";
import ProdutosEcategorias from "./pages/tela adiministraçao/ProdutoEcategorias";
import Categorias from "./pages/tela adiministraçao/Categorias";
import Pedidos from "./pages/tela adiministraçao/Pedidos";
import Caixa from "./pages/tela adiministraçao/Caixa";
import Configuracoes from "./pages/tela adiministraçao/Configuracoes";
import Funcionarios from "./pages/tela adiministraçao/Funcionarios";







 const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
  },
  {
    path: "/cadastro",
    element: <Cadastro />,
  },
   {
    // Tudo dentro daqui exige login
    element: <RequireAuth />,
    children: [
      {
        path: "/admin",
        element: <AdminLayout />,
        children: [
          { index: true, element: <Painel /> },
          { path: "funcionarios", element: <Funcionarios /> },
          { path: "mesas", element: <Mesas /> },
          { path: "produtosEcategorias", element: <ProdutosEcategorias/> },
          { path: "estoque", element: <Categorias /> },
          { path: "pedidos", element: <Pedidos /> },
          { path: "caixa", element: <Caixa /> },
          { path: "configuracoes", element: <Configuracoes /> },
        ],
      },
    ],
  },
  {
  element: <CardapioLayout />,
  children: [
    { path: "/cardapio/mesa/:token", element: <EntrarNaMesa /> },
    { path: "/cardapio", element: <Cardapio /> },
  ],
},
  {
  path: "*",
  element: <Navigate to="/" replace />,
},
]);


export default router;
