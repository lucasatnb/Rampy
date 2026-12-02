import { useSyncExternalStore } from "react";

export type ProvedorTexto = "nvidia" | "google";
export type ProvedorIA = ProvedorTexto | "groq";
export type PadraoIA = "automatico" | ProvedorTexto;
export type UsoProvedor = "texto" | "audio";

export type ModeloIA = {
  id: string;
  nome: string;
  provedor: ProvedorIA;
};

export const modelosIA: ModeloIA[] = [
  { id: "gemini-2.5-flash", nome: "Gemini 2.5 Flash", provedor: "google" },
  { id: "gemini-2.5-pro", nome: "Gemini 2.5 Pro", provedor: "google" },
  {
    id: "nvidia/llama-3.1-nemotron-70b-instruct",
    nome: "Nemotron 70B",
    provedor: "nvidia",
  },
  {
    id: "meta/llama-3.1-70b-instruct",
    nome: "Llama 3.1 70B",
    provedor: "nvidia",
  },
];

export type DadosChavesIA = {
  chaves: Partial<Record<ProvedorIA, string>>;
  padrao: PadraoIA;
  modelo: string;
  atualizadoEm?: string;
};

type Provedor = {
  id: ProvedorIA;
  nome: string;
  servico: string;
  descricao: string;
  prefixo: string;
  exemplo: string;
  formato: RegExp;
  ajuda: string;
  uso: UsoProvedor;
};

export const provedoresIA: Provedor[] = [
  {
    id: "nvidia",
    nome: "NVIDIA",
    servico: "NVIDIA NIM · build.nvidia.com",
    descricao: "Chave para os modelos abertos da NVIDIA nos recursos de IA.",
    prefixo: "nvapi-",
    exemplo: "nvapi-xxxxxxxxxxxxxxxxxxxxxxxx",
    formato: /^nvapi-[A-Za-z0-9_-]{20,}$/,
    ajuda: "https://build.nvidia.com/",
    uso: "texto",
  },
  {
    id: "google",
    nome: "Google",
    servico: "Google AI Studio · Gemini",
    descricao: "Chave do Google AI Studio para os modelos Gemini.",
    prefixo: "AIza",
    exemplo: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXX",
    formato: /^AIza[0-9A-Za-z_-]{20,}$/,
    ajuda: "https://aistudio.google.com/app/apikey",
    uso: "texto",
  },
  {
    id: "groq",
    nome: "Groq",
    servico: "Groq · transcrição de áudio",
    descricao:
      "Chave gratuita da Groq para transcrever as gravações de aula. Plano grátis: até 2 horas de áudio por hora.",
    prefixo: "gsk_",
    exemplo: "gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    formato: /^gsk_[A-Za-z0-9]{20,}$/,
    ajuda: "https://console.groq.com/keys",
    uso: "audio",
  },
];

export function verificarFormato(provedor: ProvedorIA, chave: string) {
  const item = provedoresIA.find((p) => p.id === provedor);
  return item ? item.formato.test(chave.trim()) : false;
}

export function mascararChave(chave: string) {
  const limpa = chave.trim();
  if (limpa.length <= 4) return "••••••••";
  return `••••••••${limpa.slice(-4)}`;
}

export function modelosDisponiveis(
  padrao: PadraoIA,
  chaves: Partial<Record<ProvedorIA, string>>,
) {
  return modelosIA.filter(
    (modelo) =>
      Boolean(chaves[modelo.provedor]) &&
      (padrao === "automatico" || modelo.provedor === padrao),
  );
}

const CHAVE = "rampy_chaves_ia";
const vazio: DadosChavesIA = { chaves: {}, padrao: "automatico", modelo: "" };
const ouvintes = new Set<() => void>();
let cache: DadosChavesIA | null = null;

function ler(): DadosChavesIA {
  if (cache) return cache;
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      const dados = JSON.parse(bruto) as Partial<DadosChavesIA>;
      const chaves: Partial<Record<ProvedorIA, string>> = {};
      for (const { id } of provedoresIA) {
        const valor = dados.chaves?.[id];
        if (typeof valor === "string" && valor) chaves[id] = valor;
      }
      const padraoSalvo: PadraoIA =
        dados.padrao === "nvidia" || dados.padrao === "google"
          ? dados.padrao
          : "automatico";
      const padrao: PadraoIA =
        padraoSalvo !== "automatico" && chaves[padraoSalvo]
          ? padraoSalvo
          : "automatico";
      const disponiveis = modelosDisponiveis(padrao, chaves);
      const modeloSalvo = typeof dados.modelo === "string" ? dados.modelo : "";
      cache = {
        chaves,
        padrao,
        modelo: disponiveis.some((m) => m.id === modeloSalvo)
          ? modeloSalvo
          : (disponiveis[0]?.id ?? ""),
        atualizadoEm:
          typeof dados.atualizadoEm === "string" ? dados.atualizadoEm : undefined,
      };
      return cache;
    }
  } catch {
    // armazenamento indisponível: começa vazio nesta sessão
  }
  cache = vazio;
  return cache;
}

function gravar(dados: DadosChavesIA) {
  cache = { ...dados, atualizadoEm: new Date().toISOString() };
  try {
    localStorage.setItem(CHAVE, JSON.stringify(cache));
  } catch {
    // sem persistência: a mudança ainda vale para esta sessão
  }
  ouvintes.forEach((ouvinte) => ouvinte());
}

function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function useChavesIA(): DadosChavesIA {
  return useSyncExternalStore(inscrever, ler, ler);
}

export function salvarChave(provedor: ProvedorIA, chave: string) {
  const atual = ler();
  const chaves = { ...atual.chaves, [provedor]: chave.trim() };
  const disponiveis = modelosDisponiveis(atual.padrao, chaves);
  gravar({
    ...atual,
    chaves,
    modelo: disponiveis.some((m) => m.id === atual.modelo)
      ? atual.modelo
      : (disponiveis[0]?.id ?? ""),
  });
}

export function removerChave(provedor: ProvedorIA) {
  const atual = ler();
  const chaves = { ...atual.chaves };
  delete chaves[provedor];
  const padrao: PadraoIA =
    atual.padrao === provedor ? "automatico" : atual.padrao;
  const disponiveis = modelosDisponiveis(padrao, chaves);
  gravar({
    ...atual,
    chaves,
    padrao,
    modelo: disponiveis.some((m) => m.id === atual.modelo)
      ? atual.modelo
      : (disponiveis[0]?.id ?? ""),
  });
}

export function definirPadrao(padrao: PadraoIA) {
  const atual = ler();
  if (padrao !== "automatico" && !atual.chaves[padrao]) return;
  const disponiveis = modelosDisponiveis(padrao, atual.chaves);
  gravar({
    ...atual,
    padrao,
    modelo: disponiveis.some((m) => m.id === atual.modelo)
      ? atual.modelo
      : (disponiveis[0]?.id ?? ""),
  });
}

export function definirModelo(id: string) {
  const atual = ler();
  const modelo = modelosIA.find((m) => m.id === id);
  if (!modelo || !atual.chaves[modelo.provedor]) return;
  if (atual.padrao !== "automatico" && atual.padrao !== modelo.provedor) return;
  gravar({ ...atual, modelo: id });
}

export function configuracaoIA() {
  const dados = ler();
  const modelo = modelosIA.find((m) => m.id === dados.modelo);
  if (!modelo) throw new Error("Escolha um modelo de IA em Configurações.");
  const chave = dados.chaves[modelo.provedor];
  if (!chave) throw new Error("Salve a chave do provedor em Configurações.");
  return { modelo, chave };
}

/** Chave usada só para transcrever gravações (Groq, plano gratuito). */
export function chaveDeAudio() {
  const chave = ler().chaves.groq;
  if (!chave) {
    throw new Error(
      "Salve a chave da Groq em Configurações para transcrever a gravação.",
    );
  }
  return chave;
}

export function formatarAtualizacao(iso?: string) {
  if (!iso) return "";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "";
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
