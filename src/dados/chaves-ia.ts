import { useSyncExternalStore } from "react";

export type ProvedorIA = "nvidia" | "google";
export type PadraoIA = "automatico" | ProvedorIA;

export type DadosChavesIA = {
  chaves: Partial<Record<ProvedorIA, string>>;
  padrao: PadraoIA;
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

const CHAVE = "rampy_chaves_ia";
const vazio: DadosChavesIA = { chaves: {}, padrao: "automatico" };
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
      cache = {
        chaves,
        padrao:
          padraoSalvo !== "automatico" && chaves[padraoSalvo]
            ? padraoSalvo
            : "automatico",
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
  gravar({
    ...atual,
    chaves: { ...atual.chaves, [provedor]: chave.trim() },
  });
}

export function removerChave(provedor: ProvedorIA) {
  const atual = ler();
  const chaves = { ...atual.chaves };
  delete chaves[provedor];
  gravar({
    ...atual,
    chaves,
    padrao: atual.padrao === provedor ? "automatico" : atual.padrao,
  });
}

export function definirPadrao(padrao: PadraoIA) {
  const atual = ler();
  if (padrao !== "automatico" && !atual.chaves[padrao]) return;
  gravar({ ...atual, padrao });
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
