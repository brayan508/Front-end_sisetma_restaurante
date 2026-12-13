import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Layers,
  Receipt,
  Banknote,
  UserPlus,
  Settings,
  LogOut,
  Armchair,
} from "lucide-react";
import { API } from "../api";

const links = [
  { to: "/admin", label: "Painel", icon: LayoutDashboard, end: true },
  { to: "/admin/pedidos", label: "Pedidos", icon: Receipt },
  { to: "/admin/caixa", label: "Caixa", icon: Banknote },
  { to: "/admin/produtosEcategorias", label: "Produtos e Categorias", icon: UtensilsCrossed },
  { to: "/admin/mesas", label: "Mesas", icon: Armchair },
  { to: "/admin/estoque", label: "Estoque", icon: Layers },
  { to: "/admin/funcionarios", label: "FuncionÃ¡rios", icon: UserPlus },
  { to: "/admin/configuracoes", label: "ConfiguraÃ§Ãµes", icon: Settings },
];

function getUser(): { name?: string; email?: string } | null {
  try {
    return JSON.parse(localStorage.getItem("user") ?? "null");
  } catch {
    return null;
  }
}

export const AdminLayout = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const user = getUser();

  async function handleLogout() {
    try {
      await fetch(`${API}/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      localStorage.removeItem("user");
      navigate("/");
    }
  }

  return (
    <div className="min-h-dvh bg-gray-100 lg:flex">
      {/* Fundo escuro quando a gaveta estÃ¡ aberta (celular) */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Barra lateral */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-white transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-white/10 px-5 py-5">
          <p className="text-lg font-bold">Meu Cardapio</p>
          <p className="truncate text-xs text-slate-400">
            {user?.name ?? "Administrador"}
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={20} />
            Sair
          </button>
        </div>
      </aside>

      {/* Ãrea de conteÃºdo */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topo (sÃ³ aparece no celular) */}
        <header className="flex h-14 items-center gap-3 bg-white px-4 shadow-sm lg:hidden">
          <button
            onClick={() => setOpen(true)}
            aria-label="Abrir menu"
            className="rounded-lg p-2 text-xl hover:bg-gray-100"
          >
            â˜°
          </button>
          <span className="font-semibold text-gray-900">Meu CardÃ¡pio</span>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

