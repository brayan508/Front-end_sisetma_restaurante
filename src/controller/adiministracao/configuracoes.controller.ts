import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { API } from "../../api";
import { useAviso } from "../../components/AvisoContext";
import {
  TAMANHO_MAX_FOTO, TIPOS_ACEITOS, formatarTelefone,
  type Configuracoes, type TipoFoto,
} from "../../utils/adiministracao/configuracoes.utils";

const json = { "Content-Type": "application/json" };

export function useConfiguracoes() {
  const { avisar, confirmar } = useAviso();

  const [dados, setDados] = useState<Configuracoes | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState<string | null>(null); // qual seção está salvando

  // perfil
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  // e-mail
  const [email, setEmail] = useState("");
  const [senhaEmail, setSenhaEmail] = useState("");
  // senha
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmaSenha, setConfirmaSenha] = useState("");

  function preencher(d: Configuracoes) {
    setDados(d);
    setNome(d.nome);
    setTelefone(formatarTelefone(d.telefone));
    setEmail(d.email);
  }

  useEffect(() => {
    async function carregar() {
      try {
        const response = await fetch(`${API}/configuracoes`, { credentials: "include" });
        if (response.ok) preencher(await response.json());
      } catch (error) {
        console.error("Erro ao carregar configurações:", error);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  // Envia uma requisição e trata erro/sucesso de forma única
  async function enviar(secao: string, url: string, init: RequestInit, erroPadrao: string) {
    try {
      setSalvando(secao);
      const response = await fetch(`${API}${url}`, { credentials: "include", ...init });
      if (response.ok) return response.status === 204 ? {} : await response.json();

      const errorData = await response.json().catch(() => null);
      await avisar(errorData?.error ?? erroPadrao, "Erro");
    } catch (error) {
      console.error(error);
      await avisar("Não foi possível conectar ao servidor.", "Erro");
    } finally {
      setSalvando(null);
    }
    return null;
  }

  async function salvarPerfil(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (nome.trim().length < 2) {
      await avisar("Informe o nome do negócio.", "Atenção");
      return;
    }
    const digitos = telefone.replace(/\D/g, "");
    if (digitos && digitos.length < 10) {
      await avisar("Informe o telefone com DDD.", "Atenção");
      return;
    }

    const r = await enviar("perfil", "/configuracoes/perfil", {
      method: "PUT",
      headers: json,
      body: JSON.stringify({ nome: nome.trim(), telefone: digitos }),
    }, "Erro ao salvar perfil.");

    if (r) {
      setDados((d) => (d ? { ...d, nome: r.nome, telefone: r.telefone } : d));
      await avisar("Perfil atualizado!");
    }
  }

  async function salvarEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!senhaEmail) {
      await avisar("Informe sua senha atual para alterar o e-mail.", "Atenção");
      return;
    }

    const r = await enviar("email", "/configuracoes/email", {
      method: "PUT",
      headers: json,
      body: JSON.stringify({ email: email.trim(), senhaAtual: senhaEmail }),
    }, "Erro ao alterar e-mail.");

    if (r) {
      setSenhaEmail("");
      setDados((d) => (d ? { ...d, email: r.email } : d));
      await avisar("E-mail atualizado!");
    }
  }

  async function salvarSenha(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!senhaAtual || !novaSenha) {
      await avisar("Preencha a senha atual e a nova senha.", "Atenção");
      return;
    }
    if (novaSenha.length < 8) {
      await avisar("A nova senha deve ter pelo menos 8 caracteres.", "Atenção");
      return;
    }
    if (novaSenha !== confirmaSenha) {
      await avisar("A confirmação não confere com a nova senha.", "Atenção");
      return;
    }

    const r = await enviar("senha", "/configuracoes/senha", {
      method: "PUT",
      headers: json,
      body: JSON.stringify({ senhaAtual, novaSenha }),
    }, "Erro ao alterar senha.");

    if (r) {
      setSenhaAtual("");
      setNovaSenha("");
      setConfirmaSenha("");
      await avisar("Senha alterada com sucesso!");
    }
  }

  async function enviarFoto(tipo: TipoFoto, event: ChangeEvent<HTMLInputElement>) {
    const arquivo = event.target.files?.[0];
    event.target.value = ""; // permite escolher o mesmo arquivo de novo
    if (!arquivo) return;

    if (!TIPOS_ACEITOS.includes(arquivo.type)) {
      await avisar("Use uma imagem JPG, PNG ou WebP.", "Atenção");
      return;
    }
    if (arquivo.size > TAMANHO_MAX_FOTO) {
      await avisar("A imagem deve ter no máximo 2 MB.", "Atenção");
      return;
    }

    const formData = new FormData();
    formData.append("imagem", arquivo);

    // sem Content-Type: o navegador define o boundary do multipart
    const r = await enviar(`foto-${tipo}`, `/configuracoes/foto/${tipo}`, {
      method: "POST",
      body: formData,
    }, "Erro ao enviar a imagem.");

    if (r) setDados((d) => (d ? { ...d, ...r } : d));
  }

  async function removerFoto(tipo: TipoFoto) {
    const ok = await confirmar(
      `Remover a foto de ${tipo === "perfil" ? "perfil" : "capa"}?`,
      { perigo: true, textoConfirmar: "Remover" },
    );
    if (!ok) return;

    const r = await enviar(`foto-${tipo}`, `/configuracoes/foto/${tipo}`, {
      method: "DELETE",
    }, "Erro ao remover a imagem.");

    if (r) {
      const campo = tipo === "perfil" ? "fotoPerfilUrl" : "fotoCapaUrl";
      setDados((d) => (d ? { ...d, [campo]: null } : d));
    }
  }

  return {
    dados, carregando, salvando,
    perfil: { nome, setNome, telefone, setTelefone: (v: string) => setTelefone(formatarTelefone(v)), salvar: salvarPerfil },
    emailForm: { email, setEmail, senha: senhaEmail, setSenha: setSenhaEmail, salvar: salvarEmail },
    senhaForm: {
      atual: senhaAtual, setAtual: setSenhaAtual,
      nova: novaSenha, setNova: setNovaSenha,
      confirma: confirmaSenha, setConfirma: setConfirmaSenha,
      salvar: salvarSenha,
    },
    fotos: { enviar: enviarFoto, remover: removerFoto },
  };
}