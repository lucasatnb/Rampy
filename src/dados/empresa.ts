import { useSyncExternalStore } from "react";

/**
 * Personalização da empresa: logo e duas cores.
 * Aplicada só no perfil do funcionário (AppShell); o gestor continua no tema Rampy.
 */
export type IdentidadeVisual = {
  logo?: string;
  corPrincipal: string;
  corSecundaria: string;
  atualizadoEm?: string;
};

export const identidadePadrao: IdentidadeVisual = {
  corPrincipal: "#00D6C5",
  corSecundaria: "#0F172A",
};

const CHAVE = "rampy_empresa";
const ouvintes = new Set<() => void>();
let cache: IdentidadeVisual | null = null;

const HEX = /^#[0-9a-f]{6}$/i;

export function corValida(cor: string) {
  return HEX.test(cor.trim());
}

function normalizar(dados: Partial<IdentidadeVisual> | null): IdentidadeVisual {
  const corPrincipal = corValida(dados?.corPrincipal ?? "")
    ? (dados?.corPrincipal as string).toLowerCase()
    : identidadePadrao.corPrincipal;
  const corSecundaria = corValida(dados?.corSecundaria ?? "")
    ? (dados?.corSecundaria as string).toLowerCase()
    : identidadePadrao.corSecundaria;
  const logo =
    typeof dados?.logo === "string" && dados.logo.startsWith("data:image/")
      ? dados.logo
      : undefined;
  return {
    corPrincipal,
    corSecundaria,
    logo,
    atualizadoEm:
      typeof dados?.atualizadoEm === "string" ? dados.atualizadoEm : undefined,
  };
}

function ler(): IdentidadeVisual {
  if (cache) return cache;
  try {
    const bruto = localStorage.getItem(CHAVE);
    cache = bruto
      ? normalizar(JSON.parse(bruto) as Partial<IdentidadeVisual>)
      : identidadePadrao;
  } catch {
    cache = identidadePadrao;
  }
  return cache;
}

function gravar(dados: Partial<IdentidadeVisual>) {
  cache = normalizar({ ...ler(), ...dados, atualizadoEm: new Date().toISOString() });
  try {
    localStorage.setItem(CHAVE, JSON.stringify(cache));
  } catch {
    // sem persistência: a mudança vale só nesta sessão
  }
  ouvintes.forEach((ouvinte) => ouvinte());
}

function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function useIdentidade(): IdentidadeVisual {
  return useSyncExternalStore(inscrever, ler, ler);
}

export function salvarIdentidade(dados: Partial<IdentidadeVisual>) {
  gravar(dados);
}

export function restaurarIdentidade() {
  gravar({ ...identidadePadrao, logo: undefined });
}

export function temPersonalizacao(identidade: IdentidadeVisual) {
  return Boolean(
    identidade.logo ||
      identidade.corPrincipal !== identidadePadrao.corPrincipal ||
      identidade.corSecundaria !== identidadePadrao.corSecundaria,
  );
}

function luminancia(cor: string) {
  const limpa = cor.replace("#", "");
  const canais = [0, 2, 4].map((indice) =>
    parseInt(limpa.slice(indice, indice + 2), 16),
  );
  const [r, g, b] = canais.map((valor) => {
    const canal = valor / 255;
    return canal <= 0.03928
      ? canal / 12.92
      : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Texto legível em cima da cor escolhida (mesma regra do tema claro/escuro). */
export function corDeTextoSobre(cor: string) {
  return luminancia(corValida(cor) ? cor : identidadePadrao.corPrincipal) > 0.45
    ? "#0b1b21"
    : "#ffffff";
}

/** Variáveis que o AppShell aplica no <html> enquanto o perfil é do funcionário. */
export function variaveisDeIdentidade(identidade: IdentidadeVisual) {
  return {
    "--empresa-principal": identidade.corPrincipal,
    "--empresa-secundaria": identidade.corSecundaria,
    "--empresa-fg": corDeTextoSobre(identidade.corPrincipal),
  };
}

const LIMITE_LOGO_PX = 256;
const LIMITE_ARQUIVO_MB = 4;

function carregarImagem(url: string) {
  return new Promise<HTMLImageElement>((resolver, rejeitar) => {
    const imagem = new Image();
    imagem.onload = () => resolver(imagem);
    imagem.onerror = () =>
      rejeitar(new Error("Não foi possível ler essa imagem. Tente PNG ou JPG."));
    imagem.src = url;
  });
}

/** Reduz o logo para no máximo 256 px e devolve um data URL pequeno. */
export async function redimensionarLogo(arquivo: File): Promise<string> {
  if (!arquivo.type.startsWith("image/")) {
    throw new Error("Escolha um arquivo de imagem (PNG, JPG ou SVG).");
  }
  if (arquivo.size > LIMITE_ARQUIVO_MB * 1024 * 1024) {
    throw new Error(`A imagem tem mais de ${LIMITE_ARQUIVO_MB} MB. Use uma menor.`);
  }

  const url = URL.createObjectURL(arquivo);
  let imagem: HTMLImageElement;
  try {
    imagem = await carregarImagem(url);
  } finally {
    URL.revokeObjectURL(url);
  }

  const largura = imagem.naturalWidth || imagem.width;
  const altura = imagem.naturalHeight || imagem.height;
  if (!largura || !altura) throw new Error("A imagem veio vazia.");

  const escala = Math.min(1, LIMITE_LOGO_PX / Math.max(largura, altura));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(largura * escala));
  canvas.height = Math.max(1, Math.round(altura * escala));
  const pincel = canvas.getContext("2d");
  if (!pincel) throw new Error("Este navegador não conseguiu preparar o logo.");
  pincel.drawImage(imagem, 0, 0, canvas.width, canvas.height);

  const png = canvas.toDataURL("image/png");
  if (png.length <= 200_000) return png;
  return canvas.toDataURL("image/webp", 0.85);
}
