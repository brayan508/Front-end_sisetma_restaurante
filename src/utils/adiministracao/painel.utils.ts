import { API } from "../../api";

export async function contar<T = unknown>(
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
