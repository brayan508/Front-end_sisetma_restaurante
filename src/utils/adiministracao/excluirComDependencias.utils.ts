import type { AvisoContexto } from "../../components/AvisoContext";

type Confirmar = AvisoContexto["confirmar"];

export async function excluirComDependencias(
  url: string,
  confirmar: Confirmar,
): Promise<Response | null> {
  let dadosConfirmados: Record<string, number> | undefined;

  while (true) {
    const response = await fetch(url, {
      method: "DELETE",
      credentials: "include",
      ...(dadosConfirmados && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          confirmarDependencias: true,
          dependenciasConfirmadas: dadosConfirmados,
        }),
      }),
    });

    if (response.status !== 409) return response;

    const dados = await response.clone().json().catch(() => null);
    if (dados?.code !== "CONFIRMACAO_DEPENDENCIAS") return response;

    const confirmou = await confirmar(dados.error, {
      titulo: "Confirmar exclusão de dados vinculados",
      textoConfirmar: "Excluir tudo",
      perigo: true,
    });
    if (!confirmou) return null;

    dadosConfirmados = dados.dependencias;
  }
}
