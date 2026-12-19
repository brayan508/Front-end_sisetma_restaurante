import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import { useEffect } from "react";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Receipt,
  Banknote,
  UserPlus,
  Settings,
  LogOut,
  Armchair,
  ArrowRight,
} from "lucide-react";
import { API } from "../api";


const links = [
  { to: "/admin", label: "Painel", icon: LayoutDashboard, end: true },
  { to: "/admin/pedidos", label: "Pedidos", icon: Receipt },
  { to: "/admin/caixa", label: "Caixa", icon: Banknote },
  { to: "/admin/produtosEcategorias", label: "Produtos e Categorias", icon: UtensilsCrossed },
  { to: "/admin/mesas", label: "Mesas", icon: Armchair },
 // { to: "/admin/estoque", label: "Estoque", icon: Layers },
  { to: "/admin/funcionarios", label: "Funcionarios", icon: UserPlus },
  { to: "/admin/configuracoes", label: "Configurações", icon: Settings },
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
  const [user, setUser] = useState(getUser);

  useEffect(() => {
    const atualizarUsuario = () => setUser(getUser());
    window.addEventListener("user-profile-updated", atualizarUsuario);
    window.addEventListener("storage", atualizarUsuario);
    return () => {
      window.removeEventListener("user-profile-updated", atualizarUsuario);
      window.removeEventListener("storage", atualizarUsuario);
    };
  }, []);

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
    <div className="h-dvh overflow-hidden bg-gray-100 lg:flex">
      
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
          <p className="truncate text-xs text-slate-400">
            versão 0.1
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

      
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Topo (aparece no celular) */}
        <header className="flex h-14 items-center gap-3 bg-white px-4 shadow-sm lg:hidden">
          <button
            onClick={() => setOpen(true)}
            aria-label="Abrir menu"
            className="rounded-lg p-2 text-xl hover:bg-gray-100"
          >
            <ArrowRight size={20} />
          </button>
          <span className="font-semibold text-gray-900">Meu Cardapio</span>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

